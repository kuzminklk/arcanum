'use client';

import {
	createContext,
	useCallback,
	useContext,
	useMemo,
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

interface AudioEngineSnapshot {
	trackIndex: number;
	isPlaying: boolean;
	isLoading: boolean;
	currentTime: number;
	duration: number;
	volume: number;
	muted: boolean;
}

const DEFAULT_PREFS: StoredAudioPrefs = {
	trackIndex: 0,
	volume: 0.55,
	muted: false,
};

const SERVER_SNAPSHOT: AudioEngineSnapshot = {
	trackIndex: 0,
	isPlaying: false,
	isLoading: false,
	currentTime: 0,
	duration: AUDIO_TRACKS[0].durationSec,
	volume: DEFAULT_PREFS.volume,
	muted: false,
};

interface ArcanumAudioSingleton {
	audio: HTMLAudioElement;
	listeners: Set<() => void>;
	snapshot: AudioEngineSnapshot;
	durations: Record<string, number>;
	wantPlaying: boolean;
}

declare global {
	interface Window {
		__arcanumAudioEngine?: ArcanumAudioSingleton;
	}
}

function readStoredPrefs(): StoredAudioPrefs {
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

function writeStoredPrefs(prefs: StoredAudioPrefs): void {
	if (typeof window === 'undefined') return;
	try {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
	} catch {
		// Ignore quota or private-mode localStorage errors
	}
}

function updateMediaSession(track: AudioTrack): void {
	if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
	try {
		navigator.mediaSession.metadata = new MediaMetadata({
			title: track.title,
			artist: 'Arcanum · Lo-Fi Observatory',
			album: 'Nocturnal Pixel Arcana',
			artwork: [{src: '/icon-512.png', sizes: '512x512', type: 'image/png'}],
		});
	} catch {
		// Optional Media Session API
	}
}

function emitEngine(engine: ArcanumAudioSingleton, patch: Partial<AudioEngineSnapshot>): void {
	const next: AudioEngineSnapshot = {...engine.snapshot, ...patch};
	if (
		next.trackIndex === engine.snapshot.trackIndex &&
		next.isPlaying === engine.snapshot.isPlaying &&
		next.isLoading === engine.snapshot.isLoading &&
		next.currentTime === engine.snapshot.currentTime &&
		next.duration === engine.snapshot.duration &&
		next.volume === engine.snapshot.volume &&
		next.muted === engine.snapshot.muted
	) {
		return;
	}
	engine.snapshot = next;
	for (const listener of engine.listeners) {
		listener();
	}
}

function loadTrackOnEngine(engine: ArcanumAudioSingleton, index: number, autoplay: boolean): void {
	const normalized = ((index % AUDIO_TRACKS.length) + AUDIO_TRACKS.length) % AUDIO_TRACKS.length;
	const track = AUDIO_TRACKS[normalized] ?? AUDIO_TRACKS[0];
	const currentAttr = engine.audio.getAttribute('src');

	writeStoredPrefs({
		trackIndex: normalized,
		volume: engine.snapshot.volume,
		muted: engine.snapshot.muted,
	});
	updateMediaSession(track);

	if (currentAttr !== track.src) {
		engine.audio.setAttribute('src', track.src);
		engine.audio.load();
	} else {
		engine.audio.currentTime = 0;
	}

	engine.wantPlaying = autoplay;
	emitEngine(engine, {
		trackIndex: normalized,
		currentTime: 0,
		duration: engine.durations[track.id] ?? track.durationSec,
		isLoading: autoplay,
	});

	if (autoplay) {
		engine.audio
			.play()
			.then(() => {
				emitEngine(engine, {isPlaying: true, isLoading: false});
			})
			.catch(() => {
				engine.wantPlaying = false;
				emitEngine(engine, {isPlaying: false, isLoading: false});
			});
	}
}

/**
 * Browser-level singleton HTMLAudioElement persisted on `window.__arcanumAudioEngine`.
 * Survives Next.js `[locale]` layout remounts (language switch), theme toggles,
 * Telegram chrome updates, and cross-route navigation without ever interrupting playback.
 */
function getAudioEngine(): ArcanumAudioSingleton | null {
	if (typeof window === 'undefined') return null;
	if (window.__arcanumAudioEngine) return window.__arcanumAudioEngine;

	const prefs = readStoredPrefs();
	const initialTrack = AUDIO_TRACKS[prefs.trackIndex] ?? AUDIO_TRACKS[0];
	const audio = new Audio();
	audio.preload = 'none';
	audio.setAttribute('src', initialTrack.src);
	audio.volume = prefs.volume;
	audio.muted = prefs.muted;

	const engine: ArcanumAudioSingleton = {
		audio,
		listeners: new Set(),
		durations: {},
		wantPlaying: false,
		snapshot: {
			trackIndex: prefs.trackIndex,
			isPlaying: false,
			isLoading: false,
			currentTime: 0,
			duration: initialTrack.durationSec,
			volume: prefs.volume,
			muted: prefs.muted,
		},
	};

	audio.addEventListener('timeupdate', () => {
		emitEngine(engine, {currentTime: audio.currentTime});
	});

	audio.addEventListener('loadedmetadata', () => {
		const track = AUDIO_TRACKS[engine.snapshot.trackIndex] ?? AUDIO_TRACKS[0];
		if (Number.isFinite(audio.duration) && audio.duration > 0) {
			engine.durations[track.id] = audio.duration;
			emitEngine(engine, {duration: audio.duration});
		}
	});

	audio.addEventListener('play', () => {
		engine.wantPlaying = true;
		emitEngine(engine, {isPlaying: true, isLoading: false});
	});

	audio.addEventListener('pause', () => {
		// Ignore pause events fired right before 'ended' advances the track
		if (audio.ended) return;
		emitEngine(engine, {isPlaying: false, isLoading: false});
	});

	audio.addEventListener('waiting', () => {
		if (engine.wantPlaying) {
			emitEngine(engine, {isLoading: true});
		}
	});

	audio.addEventListener('canplay', () => {
		emitEngine(engine, {isLoading: false});
	});

	audio.addEventListener('ended', () => {
		loadTrackOnEngine(engine, engine.snapshot.trackIndex + 1, true);
	});

	// Keep playback uninterrupted if Telegram WebView or theme chrome sync momentarily pauses media
	window.addEventListener('arcanum-theme-change', () => {
		if (engine.wantPlaying && audio.paused && !audio.ended) {
			audio.play().catch(() => {
				// Ignore autoplay rejections
			});
		}
	});

	updateMediaSession(initialTrack);
	window.__arcanumAudioEngine = engine;
	return engine;
}

function subscribeEngine(listener: () => void): () => void {
	const engine = getAudioEngine();
	if (!engine) return () => {};
	engine.listeners.add(listener);
	return () => {
		engine.listeners.delete(listener);
	};
}

function getEngineSnapshot(): AudioEngineSnapshot {
	const engine = getAudioEngine();
	return engine ? engine.snapshot : SERVER_SNAPSHOT;
}

function getServerEngineSnapshot(): AudioEngineSnapshot {
	return SERVER_SNAPSHOT;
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
	const snap = useSyncExternalStore(subscribeEngine, getEngineSnapshot, getServerEngineSnapshot);
	const currentTrack = AUDIO_TRACKS[snap.trackIndex] ?? AUDIO_TRACKS[0];

	const togglePlay = useCallback(() => {
		const engine = getAudioEngine();
		if (!engine) return;
		triggerHaptic({type: 'selection'});

		if (!engine.audio.paused) {
			engine.wantPlaying = false;
			engine.audio.pause();
			emitEngine(engine, {isPlaying: false, isLoading: false});
			return;
		}

		const activeTrack = AUDIO_TRACKS[engine.snapshot.trackIndex] ?? AUDIO_TRACKS[0];
		if (!engine.audio.getAttribute('src')) {
			engine.audio.setAttribute('src', activeTrack.src);
		}
		engine.wantPlaying = true;
		emitEngine(engine, {isLoading: true});
		engine.audio
			.play()
			.then(() => {
				emitEngine(engine, {isPlaying: true, isLoading: false});
			})
			.catch(() => {
				engine.wantPlaying = false;
				emitEngine(engine, {isPlaying: false, isLoading: false});
			});
	}, []);

	const selectTrack = useCallback((index: number, autoplay = true) => {
		const engine = getAudioEngine();
		if (!engine) return;
		triggerHaptic({type: 'selection'});
		loadTrackOnEngine(engine, index, autoplay);
	}, []);

	const nextTrack = useCallback(() => {
		const engine = getAudioEngine();
		if (!engine) return;
		triggerHaptic({type: 'selection'});
		loadTrackOnEngine(engine, engine.snapshot.trackIndex + 1, true);
	}, []);

	const prevTrack = useCallback(() => {
		const engine = getAudioEngine();
		if (!engine) return;
		triggerHaptic({type: 'selection'});
		if (engine.audio.currentTime > 4) {
			engine.audio.currentTime = 0;
			emitEngine(engine, {currentTime: 0});
			return;
		}
		loadTrackOnEngine(engine, engine.snapshot.trackIndex - 1, true);
	}, []);

	const seekTo = useCallback((seconds: number) => {
		const engine = getAudioEngine();
		if (!engine || !Number.isFinite(seconds)) return;
		const maxDur =
			Number.isFinite(engine.audio.duration) && engine.audio.duration > 0
				? engine.audio.duration
				: engine.snapshot.duration;
		const clamped = Math.max(0, Math.min(seconds, maxDur));
		engine.audio.currentTime = clamped;
		emitEngine(engine, {currentTime: clamped});
	}, []);

	const setVolume = useCallback((next: number) => {
		const engine = getAudioEngine();
		if (!engine) return;
		const clamped = Math.max(0, Math.min(1, next));
		const nextMuted = clamped > 0 ? false : engine.snapshot.muted;
		engine.audio.volume = clamped;
		engine.audio.muted = nextMuted;
		writeStoredPrefs({
			trackIndex: engine.snapshot.trackIndex,
			volume: clamped,
			muted: nextMuted,
		});
		emitEngine(engine, {volume: clamped, muted: nextMuted});
	}, []);

	const toggleMute = useCallback(() => {
		const engine = getAudioEngine();
		if (!engine) return;
		triggerHaptic({type: 'selection'});
		const nextMuted = !engine.snapshot.muted;
		engine.audio.muted = nextMuted;
		writeStoredPrefs({
			trackIndex: engine.snapshot.trackIndex,
			volume: engine.snapshot.volume,
			muted: nextMuted,
		});
		emitEngine(engine, {muted: nextMuted});
	}, []);

	const value = useMemo<AudioPlayerContextValue>(
		() => ({
			tracks: AUDIO_TRACKS,
			trackIndex: snap.trackIndex,
			currentTrack,
			isPlaying: snap.isPlaying,
			isLoading: snap.isLoading,
			currentTime: snap.currentTime,
			duration: snap.duration,
			volume: snap.volume,
			muted: snap.muted,
			togglePlay,
			selectTrack,
			nextTrack,
			prevTrack,
			seekTo,
			setVolume,
			toggleMute,
		}),
		[
			snap.trackIndex,
			currentTrack,
			snap.isPlaying,
			snap.isLoading,
			snap.currentTime,
			snap.duration,
			snap.volume,
			snap.muted,
			togglePlay,
			selectTrack,
			nextTrack,
			prevTrack,
			seekTo,
			setVolume,
			toggleMute,
		],
	);

	return <AudioPlayerContext.Provider value={value}>{children}</AudioPlayerContext.Provider>;
}

export function useAudioPlayer(): AudioPlayerContextValue {
	const ctx = useContext(AudioPlayerContext);
	if (!ctx) {
		throw new Error('useAudioPlayer must be used within AudioPlayerProvider');
	}
	return ctx;
}
