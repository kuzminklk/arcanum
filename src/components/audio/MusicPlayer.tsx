'use client';

import {useEffect, useId, useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import {
	PixelArrowIcon,
	PixelMusicIcon,
	PixelMuteIcon,
	PixelNextTrackIcon,
	PixelPauseIcon,
	PixelPlayIcon,
	PixelPrevTrackIcon,
	PixelSparkIcon,
	PixelVolumeIcon,
} from '@/components/brand/PixelIcons';
import {useAudioPlayer} from '@/components/audio/AudioPlayerProvider';
import {formatAudioTime} from '@/lib/audio-tracks';
import {triggerHaptic} from '@/lib/telegram';
import styles from './MusicPlayer.module.css';

interface MusicPlayerProps {
	variant?: 'header' | 'compact';
}

function PixelEqualizer({active}: {active: boolean}) {
	return (
		<span
			className={`${styles.equalizer} ${active ? styles.equalizerActive : ''}`}
			aria-hidden="true"
		>
			<span className={styles.eqBar} />
			<span className={styles.eqBar} />
			<span className={styles.eqBar} />
		</span>
	);
}

export function MusicPlayer({variant = 'header'}: MusicPlayerProps) {
	const t = useTranslations('audio');
	const {
		tracks,
		trackIndex,
		currentTrack,
		isPlaying,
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
	} = useAudioPlayer();

	const [open, setOpen] = useState(false);
	const panelId = useId();
	const containerRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		if (!open) return;

		const handlePointerDown = (event: PointerEvent) => {
			if (!containerRef.current?.contains(event.target as Node)) {
				setOpen(false);
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				setOpen(false);
				triggerRef.current?.focus();
			}
		};

		document.addEventListener('pointerdown', handlePointerDown);
		document.addEventListener('keydown', handleKeyDown);
		return () => {
			document.removeEventListener('pointerdown', handlePointerDown);
			document.removeEventListener('keydown', handleKeyDown);
		};
	}, [open]);

	const isCompact = variant === 'compact';
	const effectiveVolume = muted ? 0 : volume;
	const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

	return (
		<div
			ref={containerRef}
			className={`${styles.wrap} ${isCompact ? styles.compact : styles.header}`}
		>
			{isCompact ? (
				<button
					ref={triggerRef}
					type="button"
					className={`${styles.compactTrigger} ${isPlaying ? styles.triggerPlaying : ''}`}
					aria-expanded={open}
					aria-controls={panelId}
					aria-label={
						isPlaying
							? `${t('playerLabel')} — ${currentTrack.title}`
							: `${t('playerLabel')} (${t('pausedState')})`
					}
					title={`${t('playerLabel')}: ${currentTrack.title}`}
					onClick={() => {
						triggerHaptic({type: 'selection'});
						setOpen((prev) => !prev);
					}}
				>
					{isPlaying ? (
						<PixelEqualizer active />
					) : (
						<span className={styles.noteGlyph} aria-hidden="true">
							<PixelMusicIcon size={14} />
						</span>
					)}
				</button>
			) : (
				<div className={`${styles.splitTrigger} ${isPlaying ? styles.triggerPlaying : ''}`}>
					<button
						type="button"
						className={styles.quickPlayBtn}
						onClick={togglePlay}
						aria-label={
							isPlaying
								? `${t('pauseLabel')}: ${currentTrack.title}`
								: `${t('playLabel')}: ${currentTrack.title}`
						}
						title={isPlaying ? t('pauseLabel') : t('playLabel')}
					>
						{isPlaying ? (
							<PixelEqualizer active />
						) : (
							<span className={styles.noteGlyph} aria-hidden="true">
								<PixelPlayIcon size={12} />
							</span>
						)}
					</button>
					<button
						ref={triggerRef}
						type="button"
						className={styles.deckToggleBtn}
						aria-expanded={open}
						aria-controls={panelId}
						aria-label={`${t('playerLabel')}: ${currentTrack.title}`}
						onClick={() => {
							triggerHaptic({type: 'selection'});
							setOpen((prev) => !prev);
						}}
					>
						<span className={styles.triggerText}>
							{isPlaying ? currentTrack.title : t('shortLabel')}
						</span>
						<span
							className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`}
							aria-hidden="true"
						>
							<PixelArrowIcon direction="down" size={10} />
						</span>
					</button>
				</div>
			)}

			{open && (
				<div
					id={panelId}
					role="region"
					aria-label={t('playerLabel')}
					className={styles.popover}
				>
					<div className={styles.popoverHead}>
						<span className={styles.eyebrow}>
							<PixelMusicIcon size={12} />
							<span>{t('deckTitle')}</span>
						</span>
						<span className={styles.timeReadout}>
							{formatAudioTime(currentTime)} / {formatAudioTime(duration)}
						</span>
					</div>

					<ul className={styles.trackList} aria-label={t('trackListLabel')}>
						{tracks.map((track, idx) => {
							const active = idx === trackIndex;
							return (
								<li key={track.id}>
									<button
										type="button"
										onClick={() => selectTrack(idx, true)}
										className={`${styles.trackBtn} ${active ? styles.trackBtnActive : ''}`}
										aria-current={active ? 'true' : undefined}
									>
										<span className={styles.trackMeta}>
											<span className={styles.trackNum}>0{idx + 1}</span>
											<span className={styles.trackTitle}>{track.title}</span>
										</span>
										<span className={styles.trackRight}>
											{active && isPlaying ? (
												<PixelEqualizer active />
											) : active ? (
												<PixelSparkIcon size={11} />
											) : (
												<span className={styles.trackDur}>
													{formatAudioTime(track.durationSec)}
												</span>
											)}
										</span>
									</button>
								</li>
							);
						})}
					</ul>

					<div className={styles.progressWrap}>
						<input
							type="range"
							min={0}
							max={Math.max(1, Math.floor(duration))}
							step={1}
							value={Math.min(Math.floor(currentTime), Math.floor(duration))}
							onChange={(e) => seekTo(Number(e.target.value))}
							aria-label={t('seekLabel')}
							className={styles.rangeInput}
							style={{
								background: `linear-gradient(90deg, var(--accent) ${progressPct}%, var(--bg-inset) ${progressPct}%)`,
							}}
						/>
					</div>

					<div className={styles.controlsRow}>
						<div className={styles.transport}>
							<button
								type="button"
								className={styles.iconBtn}
								onClick={prevTrack}
								aria-label={t('prevTrackLabel')}
								title={t('prevTrackLabel')}
							>
								<PixelPrevTrackIcon size={13} />
							</button>
							<button
								type="button"
								className={`${styles.iconBtn} ${styles.playPrimaryBtn}`}
								onClick={togglePlay}
								aria-label={isPlaying ? t('pauseLabel') : t('playLabel')}
								title={isPlaying ? t('pauseLabel') : t('playLabel')}
							>
								{isPlaying ? (
									<PixelPauseIcon size={13} />
								) : (
									<PixelPlayIcon size={13} />
								)}
							</button>
							<button
								type="button"
								className={styles.iconBtn}
								onClick={nextTrack}
								aria-label={t('nextTrackLabel')}
								title={t('nextTrackLabel')}
							>
								<PixelNextTrackIcon size={13} />
							</button>
						</div>

						<div className={styles.volumeWrap}>
							<button
								type="button"
								className={styles.muteBtn}
								onClick={toggleMute}
								aria-label={muted ? t('unmuteLabel') : t('muteLabel')}
								aria-pressed={muted}
								title={muted ? t('unmuteLabel') : t('muteLabel')}
							>
								{muted || volume === 0 ? (
									<PixelMuteIcon size={14} />
								) : (
									<PixelVolumeIcon size={14} />
								)}
							</button>
							<input
								type="range"
								min={0}
								max={100}
								step={5}
								value={Math.round(effectiveVolume * 100)}
								onChange={(e) => setVolume(Number(e.target.value) / 100)}
								aria-label={t('volumeLabel')}
								className={`${styles.rangeInput} ${styles.volumeSlider}`}
								style={{
									background: `linear-gradient(90deg, var(--purple) ${Math.round(effectiveVolume * 100)}%, var(--bg-inset) ${Math.round(effectiveVolume * 100)}%)`,
								}}
							/>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
