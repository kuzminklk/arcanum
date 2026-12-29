'use client';

import {useEffect, useState} from 'react';
import {triggerHaptic} from '@/lib/telegram';
import styles from './WizardStage.module.css';

export type WizardState = 'idle' | 'shuffling' | 'picking' | 'casting' | 'speaking';

interface WizardStageProps {
	state: WizardState;
	name: string;
	title: string;
	statusLabel: string;
	moodEmoji: string;
	reactions?: [string, string, string];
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
	moodEmoji,
	reactions,
	tapAria,
	whispers,
	onTapWhisper,
	compact = false,
}: WizardStageProps) {
	const [talkFrame, setTalkFrame] = useState(false);
	const [tapBurst, setTapBurst] = useState(false);
	const [whisperIdx, setWhisperIdx] = useState(0);

	// Authentic RPG frame toggle when Aurelius is casting, shuffling, or speaking
	useEffect(() => {
		if (state !== 'casting' && state !== 'speaking' && state !== 'shuffling') {
			return;
		}
		const intervalMs = state === 'speaking' ? 260 : 420;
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
			? 'status-dot status-dot--azure'
			: state === 'speaking'
				? 'status-dot status-dot--gold'
				: 'status-dot';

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
				{/* Ambient pixel sparkles & stars around the observatory frame */}
				<span className={`${styles.spark} ${styles.sparkA}`} aria-hidden="true">
					✦
				</span>
				<span className={`${styles.spark} ${styles.sparkB}`} aria-hidden="true">
					⋆
				</span>
				<span className={`${styles.spark} ${styles.sparkC}`} aria-hidden="true">
					✧
				</span>
				{state === 'casting' || state === 'shuffling' || tapBurst ? (
					<span className={`${styles.spark} ${styles.sparkCast}`} aria-hidden="true">
						{state === 'shuffling' ? '🃏' : '✨'}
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
						{moodEmoji}
					</span>
				</button>

				<div className={styles.metaBar}>
					<span className={styles.nameRow}>
						<span className={statusDotClass} aria-hidden="true" />
						<span className={styles.wizardName}>{name}</span>
					</span>
					<span className={styles.statusText}>{statusLabel}</span>
				</div>

				{reactions && reactions.length > 0 ? (
					<div className={styles.reactionRow} aria-hidden="true">
						{reactions.map((em, i) => (
							<span key={`${em}-${i}`} className={styles.reactionChip}>
								{em}
							</span>
						))}
					</div>
				) : null}
			</div>
		</div>
	);
}
