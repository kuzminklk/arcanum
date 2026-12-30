'use client';

import {useEffect, useState, type CSSProperties} from 'react';
import {PixelMoodIcon, type WizardMood} from '@/components/brand/PixelIcons';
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

const FRAME_SEQUENCES: Record<WizardState, {frames: readonly number[]; intervalMs: number}> = {
	// Gentle living loop: halo float + chalice fire + constellation twinkles + natural eye blink (frame 3)
	idle: {frames: [0, 1, 2, 1, 0, 2, 0, 1, 3], intervalMs: 460},
	// Attentive observatory presence while seeker picks cards from the deck
	picking: {frames: [1, 2, 4, 2, 1, 0, 3], intervalMs: 390},
	// Energetic arcane cadence during cryptographic deck shuffle
	shuffling: {frames: [4, 5, 6, 7], intervalMs: 200},
	// High-energy spellcasting surge while consulting the Oracle
	casting: {frames: [4, 5, 6, 7], intervalMs: 170},
	// Expressive speaking rhythm synced to typewriter delivery
	speaking: {frames: [4, 1, 5, 2, 6, 1, 7, 2], intervalMs: 220},
};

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
	const [seqStep, setSeqStep] = useState(0);
	const [tapBurst, setTapBurst] = useState(false);
	const [whisperIdx, setWhisperIdx] = useState(0);

	useEffect(() => {
		if (
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
		) {
			return;
		}
		const {intervalMs} = FRAME_SEQUENCES[state];
		const timer = window.setInterval(() => {
			setSeqStep((prev) => prev + 1);
		}, intervalMs);
		return () => window.clearInterval(timer);
	}, [state]);

	const activeSeq = FRAME_SEQUENCES[state].frames;
	const frameIndex = tapBurst ? 6 : activeSeq[seqStep % activeSeq.length];

	const handleTap = () => {
		triggerHaptic({type: 'impact', style: 'light'});
		setTapBurst(true);
		const msg = whispers[whisperIdx % whispers.length];
		setWhisperIdx((prev) => (prev + 1) % whispers.length);
		if (msg && onTapWhisper) onTapWhisper(msg);
		window.setTimeout(() => setTapBurst(false), 640);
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
					: state === 'picking'
						? styles.statePicking
						: styles.stateIdle;

	const spriteStyle = {
		'--frame-idx': frameIndex,
	} as CSSProperties;

	const isEnergized = state === 'casting' || state === 'shuffling' || tapBurst;

	return (
		<div className={`${styles.stage} ${compact ? styles.compact : ''} ${stateClass}`}>
			<div className={styles.frameWrap}>
				<button
					type="button"
					onClick={handleTap}
					aria-label={tapAria}
					className={`${styles.avatarBtn} ${tapBurst ? styles.tapPulse : ''} plate-ticks`}
				>
					<span className="sr-only">
						{name} — {title}
					</span>

					{/* 8-frame pixel-grid sprite sheet (1280×200 -> 8 × 160×200 native pixel grid) */}
					<span
						className={`${styles.spriteViewport} pixelated`}
						style={spriteStyle}
						aria-hidden="true"
					/>

					{/* Native 160×200 pixel-grid synchronized VFX overlay (rock-steady archway!) */}
					<svg
						viewBox="0 0 160 200"
						className={styles.vfxOverlay}
						shapeRendering="crispEdges"
						aria-hidden="true"
					>
						{/* Ambient diagonal shooting star streaking cleanly inside the upper night sky */}
						<g className={styles.shootingStar}>
							<rect x="118" y="34" width="2" height="2" fill="#faf5e8" />
							<rect x="120" y="32" width="2" height="2" fill="#ffd966" />
							<rect x="122" y="30" width="2" height="1" fill="#c4a0f7" />
							<rect x="124" y="29" width="2" height="1" fill="#9b63e8" />
						</g>

						{/* Rising chalice & arcane embers when casting, speaking, or shuffling */}
						{isEnergized || state === 'speaking' ? (
							<g className={styles.risingEmbers}>
								<rect
									x="57"
									y="112"
									width="2"
									height="2"
									fill="#c4a0f7"
									className={styles.emberA}
								/>
								<rect
									x="61"
									y="116"
									width="1"
									height="2"
									fill="#ffd966"
									className={styles.emberB}
								/>
								<rect
									x="54"
									y="108"
									width="1"
									height="2"
									fill="#faf5e8"
									className={styles.emberC}
								/>
								<rect
									x="80"
									y="34"
									width="2"
									height="2"
									fill="#ffd966"
									className={styles.emberD}
								/>
							</g>
						) : null}

						{/* Shuffling card motes orbiting gently inside the observatory arch */}
						{state === 'shuffling' ? (
							<g className={styles.shuffleMotes}>
								<rect x="34" y="62" width="5" height="8" fill="#121017" />
								<rect x="35" y="63" width="3" height="6" fill="#f0c43e" />
								<rect x="122" y="60" width="5" height="8" fill="#121017" />
								<rect x="123" y="61" width="3" height="6" fill="#c4a0f7" />
							</g>
						) : null}

						{/* Tap starburst shockwave centered on the wand tip (56, 25) */}
						{tapBurst ? (
							<g className={styles.tapRipple}>
								<rect x="55" y="13" width="2" height="24" fill="#ffd966" />
								<rect x="44" y="24" width="24" height="2" fill="#ffd966" />
								<rect x="54" y="23" width="4" height="4" fill="#faf5e8" />
								<rect x="49" y="18" width="2" height="2" fill="#c4a0f7" />
								<rect x="61" y="18" width="2" height="2" fill="#c4a0f7" />
								<rect x="49" y="30" width="2" height="2" fill="#c4a0f7" />
								<rect x="61" y="30" width="2" height="2" fill="#c4a0f7" />
							</g>
						) : null}
					</svg>

					<span className={styles.moodBadge} aria-hidden="true">
						<PixelMoodIcon mood={mood} size={16} />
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
