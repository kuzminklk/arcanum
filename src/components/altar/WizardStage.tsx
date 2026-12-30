'use client';

import {useEffect, useState} from 'react';
import {
	PixelCardsIcon,
	PixelMoodIcon,
	PixelSparkIcon,
	type WizardMood,
} from '@/components/brand/PixelIcons';
import {triggerHaptic} from '@/lib/telegram';
import styles from './WizardStage.module.css';

export type WizardState = 'idle' | 'shuffling' | 'picking' | 'casting' | 'speaking';

interface WizardStageProps {
	state: WizardState;
	name: string;
	title: string;
	statusLabel: string;
	mood: WizardMood;
	tapAria: string;
	whispers: string[];
	onTapWhisper?: (whisper: string) => void;
	compact?: boolean;
}

export function WizardStage({
	state,
	name,
	title,
	statusLabel,
	mood,
	tapAria,
	whispers,
	onTapWhisper,
	compact = false,
}: WizardStageProps) {
	const [talkFrame, setTalkFrame] = useState(false);
	const [tapBurst, setTapBurst] = useState(false);
	const [whisperIdx, setWhisperIdx] = useState(0);

	useEffect(() => {
		if (state !== 'casting' && state !== 'speaking' && state !== 'shuffling') {
			return;
		}
		const intervalMs = state === 'speaking' ? 280 : 420;
		const timer = window.setInterval(() => {
			setTalkFrame((prev) => !prev);
		}, intervalMs);
		return () => window.clearInterval(timer);
	}, [state]);

	const activeCastingImage =
		state === 'casting' ||
		tapBurst ||
		((state === 'speaking' || state === 'shuffling') && talkFrame);

	const handleTap = () => {
		triggerHaptic({type: 'impact', style: 'light'});
		setTapBurst(true);
		const msg = whispers[whisperIdx % whispers.length];
		setWhisperIdx((prev) => (prev + 1) % whispers.length);
		if (msg && onTapWhisper) onTapWhisper(msg);
		window.setTimeout(() => setTapBurst(false), 680);
	};

	const statusDotClass =
		state === 'casting' || state === 'shuffling'
			? 'status-dot status-dot--purple'
			: 'status-dot status-dot--gold';

	const stateClass =
		state === 'casting'
			? styles.stateCasting
			: state === 'speaking'
				? styles.stateSpeaking
				: state === 'shuffling'
					? styles.stateShuffling
					: styles.stateIdle;

	return (
		<div className={`${styles.stage} ${compact ? styles.compact : ''} ${stateClass}`}>
			<div className={styles.frameWrap}>
				<span className={`${styles.spark} ${styles.sparkA}`} aria-hidden="true">
					<PixelSparkIcon size={12} />
				</span>
				<span className={`${styles.spark} ${styles.sparkB}`} aria-hidden="true">
					<PixelSparkIcon size={10} />
				</span>
				<span className={`${styles.spark} ${styles.sparkC}`} aria-hidden="true">
					<PixelSparkIcon size={11} />
				</span>
				{state === 'casting' || state === 'shuffling' || tapBurst ? (
					<span className={`${styles.spark} ${styles.sparkCast}`} aria-hidden="true">
						{state === 'shuffling' ? (
							<PixelCardsIcon size={15} />
						) : (
							<PixelSparkIcon size={15} />
						)}
					</span>
				) : null}

				<button
					type="button"
					onClick={handleTap}
					aria-label={tapAria}
					className={`${styles.avatarBtn} ${tapBurst ? styles.wiggle : ''} plate-ticks`}
				>
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						src="/brand/aurelius-idle.webp"
						alt={`${name} — ${title}`}
						width={256}
						height={256}
						className={`${styles.portrait} pixelated ${activeCastingImage ? styles.portraitHidden : ''}`}
					/>
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						src="/brand/aurelius-casting.webp"
						alt=""
						aria-hidden="true"
						width={256}
						height={256}
						className={`${styles.portrait} ${styles.portraitOverlay} pixelated ${activeCastingImage ? '' : styles.portraitHidden}`}
					/>
					<span className={styles.moodBadge} aria-hidden="true">
						<PixelMoodIcon mood={mood} size={17} />
					</span>
				</button>

				<div className={styles.metaBar}>
					<span className={styles.nameRow}>
						<span className={statusDotClass} aria-hidden="true" />
						<span className={styles.wizardName}>{name}</span>
					</span>
					<span className={styles.statusText}>{statusLabel}</span>
				</div>
			</div>
		</div>
	);
}
