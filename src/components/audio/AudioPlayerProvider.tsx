'use client';

import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
	useSyncExternalStore,
	type ReactNode,
} from 'react';
import {AUDIO_TRACKS, type AudioTrack} from '@/lib/audio-tracks';
import {triggerHaptic} from '@/lib/telegram';

const STORAGE_KEY = 'arcanum-audio-v1';

interface StoredAudioPrefs {
	trackIndex: number;
	volume: number;
	muted: boolean;
}

const DEFAULT_PREFS: StoredAudioPrefs = {
	trackIndex: 0,
	volume: 0.55,
	muted: false,
};

const prefListeners = new Set<() => void>();
let cachedPrefs: StoredAudioPrefs | null = null;

function parseStoredPrefs(): StoredAudioPrefs {
	if (typeof window === 'undefined') return DEFAULT_PREFS;
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return DEFAULT_PREFS;
		const parsed = JSON.parse(raw) as Partial<StoredAudioPrefs>;
		const trackIndex =
			typeof parsed.trackIndex === 'number' &&
			parsed.trackIndex >= 0 &&
			parsed.trackIndex < AUDIO_TRACKS.length
				? Math.floor(parsed.trackIndex)
				: 0;
		const volume =
			typeof parsed.volume === 'number' && parsed.volume >= 0 && parsed.volume <= 1
				? parsed.volume
				: DEFAULT_PREFS.volume;
		const muted = Boolean(parsed.muted);
		return {trackIndex, volume, muted};
	} catch {
		return DEFAULT_PREFS;
	}
}

function getPrefsSnapshot(): StoredAudioPrefs {
	if (cachedPrefs === null) {
		cachedPrefs = parseStoredPrefs();
	}
	return cachedPrefs;
}

function getServerPrefsSnapshot(): StoredAudioPrefs {
	return DEFAULT_PREFS;
}

function subscribePrefs(listener: () => void): () => void {
	prefListeners.add(listener);
	const handleStorage = (e: StorageEvent) => {
		if (e.key === STORAGE_KEY) {
			cachedPrefs = parseStoredPrefs();
			listener();
		}
	};
	if (typeof window !== 'undefined') {
		window.addEventListener('storage', handleStorage);
	}
	return () => {
		prefListeners.delete(listener);
		if (typeof window !== 'undefined') {
			window.removeEventListener('storage', handleStorage);
		}
	};
}

function updateStoredPrefs(
	updater: (prev: StoredAudioPrefs) => StoredAudioPrefs,
): StoredAudioPrefs {
	const next = updater(getPrefsSnapshot());
	cachedPrefs = next;
	if (typeof window !== 'undefined') {
		try {
			window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
		} catch {
			// Ignore quota or private-mode localStorage errors
		}
	}
	for (const listener of prefListeners) {
		listener();
	}
	return next;
}

interface AudioPlayerContextValue {
	tracks: readonly AudioTrack[];
	trackIndex: number;
	currentTrack: AudioTrack;
	isPlaying: boolean;
	isLoading: boolean;
	currentTime: number;
	duration: number;
	volume: number;
	muted: boolean;
	togglePlay: () => void;
	selectTrack: (index: number, autoplay?: boolean) => void;
	nextTrack: () => void;
	prevTrack: () => void;
	seekTo: (seconds: number) => void;
	setVolume: (next: number) => void;
	toggleMute: () => void;
}

const AudioPlayerContext = createContext<AudioPlayerContextValue | null>(null);

export function AudioPlayerProvider({children}: {children: ReactNode}) {
	const audioRef = useRef<HTMLAudioElement | null>(null);
	const shouldPlayOnLoadRef = useRef(false);

	const prefs = useSyncExternalStore(subscribePrefs, getPrefsSnapshot, getServerPrefsSnapshot);
	const {trackIndex, volume, muted} = prefs;
	const currentTrack = AUDIO_TRACKS[trackIndex] ?? AUDIO_TRACKS[0];

	const [isPlaying, setIsPlaying] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [currentTime, setCurrentTime] = useState(0);
	const [loadedDurations, setLoadedDurations] = useState<Record<string, number>>({});

	const duration = loadedDurations[currentTrack.id] ?? currentTrack.durationSec;

	// Sync HTMLAudioElement volume & mute properties
	useEffect(() => {
		const audio = audioRef.current;
		if (!audio) return;
		audio.volume = volume;
		audio.muted = muted;
	}, [volume, muted]);

	// Load & optionally autoplay when track source changes
	useEffect(() => {
		const audio = audioRef.current;
		if (!audio) return;
		if (shouldPlayOnLoadRef.current) {
			shouldPlayOnLoadRef.current = false;
			audio.load();
			audio.play().catch(() => {
				setIsPlaying(false);
				setIsLoading(false);
			});
		}
	}, [currentTrack.src]);

	// Update OS / browser Media Session metadata
	useEffect(() => {
		if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
		try {
			navigator.mediaSession.metadata = new MediaMetadata({
				title: currentTrack.title,
				artist: 'Arcanum · Lo-Fi Observatory',
				album: 'Nocturnal Pixel Arcana',
				artwork: [{src: '/icon-512.png', sizes: '512x512', type: 'image/png'}],
			});
		} catch {
			// MediaSession optional
		}
	}, [currentTrack]);

	const togglePlay = useCallback(() => {
		const audio = audioRef.current;
		if (!audio) return;
		triggerHaptic({type: 'selection'});

		if (!audio.paused) {
			audio.pause();
			setIsPlaying(false);
			return;
		}

		setIsLoading(true);
		audio
			.play()
			.then(() => {
				setIsPlaying(true);
				setIsLoading(false);
			})
			.catch(() => {
				setIsPlaying(false);
				setIsLoading(false);
			});
	}, []);

	const selectTrack = useCallback((index: number, autoplay = true) => {
		const normalized =
			((index % AUDIO_TRACKS.length) + AUDIO_TRACKS.length) % AUDIO_TRACKS.length;
		triggerHaptic({type: 'selection'});
		const prevIndex = getPrefsSnapshot().trackIndex;
		setCurrentTime(0);

		if (prevIndex === normalized) {
			const audio = audioRef.current;
			if (audio) {
				audio.currentTime = 0;
				if (autoplay) {
					setIsLoading(true);
					audio
						.play()
						.then(() => {
							setIsPlaying(true);
							setIsLoading(false);
						})
						.catch(() => {
							setIsPlaying(false);
							setIsLoading(false);
						});
				}
			}
			return;
		}

		shouldPlayOnLoadRef.current = autoplay;
		if (autoplay) setIsLoading(true);
		updateStoredPrefs((prev) => ({...prev, trackIndex: normalized}));
	}, []);

	const nextTrack = useCallback(() => {
		selectTrack(trackIndex + 1, true);
	}, [trackIndex, selectTrack]);

	const prevTrack = useCallback(() => {
		const audio = audioRef.current;
		if (audio && audio.currentTime > 4) {
			audio.currentTime = 0;
			setCurrentTime(0);
			return;
		}
		selectTrack(trackIndex - 1, true);
	}, [trackIndex, selectTrack]);

	const seekTo = useCallback(
		(seconds: number) => {
			const audio = audioRef.current;
			if (!audio || !Number.isFinite(seconds)) return;
			const maxDur =
				Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : duration;
			const clamped = Math.max(0, Math.min(seconds, maxDur));
			audio.currentTime = clamped;
			setCurrentTime(clamped);
		},
		[duration],
	);

	const setVolume = useCallback((next: number) => {
		const clamped = Math.max(0, Math.min(1, next));
		updateStoredPrefs((prev) => ({
			...prev,
			volume: clamped,
			muted: clamped > 0 ? false : prev.muted,
		}));
	}, []);

	const toggleMute = useCallback(() => {
		triggerHaptic({type: 'selection'});
		updateStoredPrefs((prev) => ({...prev, muted: !prev.muted}));
	}, []);

	const value = useMemo<AudioPlayerContextValue>(
		() => ({
			tracks: AUDIO_TRACKS,
			trackIndex,
			currentTrack,
			isPlaying,
			isLoading,
			currentTime,
			duration,
			volume,
			muted,
			togglePlay,
			selectTrack,
			nextTrack,
			prevTrack,
			seekTo,
			setVolume,
			toggleMute,
		}),
		[
			trackIndex,
			currentTrack,
			isPlaying,
			isLoading,
			currentTime,
			duration,
			volume,
			muted,
			togglePlay,
			selectTrack,
			nextTrack,
			prevTrack,
			seekTo,
			setVolume,
			toggleMute,
		],
	);

	return (
		<AudioPlayerContext.Provider value={value}>
			<audio
				ref={audioRef}
				src={currentTrack.src}
				preload="none"
				onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
				onLoadedMetadata={(e) => {
					const dur = e.currentTarget.duration;
					if (Number.isFinite(dur) && dur > 0) {
						setLoadedDurations((prev) =>
							prev[currentTrack.id] === dur
								? prev
								: {...prev, [currentTrack.id]: dur},
						);
					}
				}}
				onPlay={() => {
					setIsPlaying(true);
					setIsLoading(false);
				}}
				onPause={() => setIsPlaying(false)}
				onWaiting={() => setIsLoading(true)}
				onCanPlay={() => setIsLoading(false)}
				onEnded={() => {
					shouldPlayOnLoadRef.current = true;
					setCurrentTime(0);
					updateStoredPrefs((prev) => ({
						...prev,
						trackIndex: (prev.trackIndex + 1) % AUDIO_TRACKS.length,
					}));
				}}
			/>
			{children}
		</AudioPlayerContext.Provider>
	);
}

export function useAudioPlayer(): AudioPlayerContextValue {
	const ctx = useContext(AudioPlayerContext);
	if (!ctx) {
		throw new Error('useAudioPlayer must be used within AudioPlayerProvider');
	}
	return ctx;
}
