'use client';

import {useEffect, useRef, useState, type CSSProperties} from 'react';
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

// 20-frame 5-pose pixel-grid sprite sheet (3200×240 = 5 poses × 4 frames @ 160×240 exact 2:3):
//   0..3  idle      (classic upright wand, halo float, chalice flicker, blink on frame 3)
//   4..7  picking   (attentive lowered wand catching violet starlight, blink on frame 7)
//   8..11 shuffling (amethyst flame erupting in open palm, lit pillar runes)
//  12..15 casting   (swirling purple galaxy vortex above palm, blazing wand)
//  16..19 speaking  (cosmic galaxy orb & streaking golden shooting stars)
const FRAME_SEQUENCES: Record<WizardState, {frames: readonly number[]; intervalMs: number}> = {
	idle: {frames: [0, 1, 2, 1, 0, 2, 0, 1, 3], intervalMs: 460},
	picking: {frames: [4, 5, 6, 5, 4, 6, 4, 5, 7], intervalMs: 420},
	shuffling: {frames: [8, 9, 10, 11], intervalMs: 190},
	casting: {frames: [12, 13, 14, 15], intervalMs: 175},
	speaking: {frames: [16, 17, 18, 19], intervalMs: 240},
};

const TAP_POSE_CYCLE: readonly WizardState[] = ['casting', 'shuffling', 'speaking', 'picking'];
const TAP_POSE_HOLD_MS = 2600;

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
	const [tapPoseIdx, setTapPoseIdx] = useState(0);
	const [tapPoseOverride, setTapPoseOverride] = useState<WizardState | null>(null);
	const [reducedMotion, setReducedMotion] = useState(false);

	const burstTimerRef = useRef<number | null>(null);
	const poseTimerRef = useRef<number | null>(null);

	useEffect(() => {
		if (typeof window === 'undefined') return;
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		const sync = () => setReducedMotion(mq.matches);
		sync();
		mq.addEventListener('change', sync);
		return () => mq.removeEventListener('change', sync);
	}, []);

	useEffect(() => {
		return () => {
			if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
			if (poseTimerRef.current !== null) window.clearTimeout(poseTimerRef.current);
		};
	}, []);

	const effectivePose: WizardState =
		state === 'idle' && tapPoseOverride ? tapPoseOverride : state;

	useEffect(() => {
		if (reducedMotion) return;
		const {intervalMs} = FRAME_SEQUENCES[effectivePose];
		const timer = window.setInterval(() => {
			setSeqStep((prev) => prev + 1);
		}, intervalMs);
		return () => window.clearInterval(timer);
	}, [effectivePose, reducedMotion]);

	const activeSeq = FRAME_SEQUENCES[effectivePose].frames;
	const frameIndex = reducedMotion ? activeSeq[0] : activeSeq[seqStep % activeSeq.length];

	const handleTap = () => {
		triggerHaptic({type: 'impact', style: 'light'});
		setTapBurst(true);
		if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
		burstTimerRef.current = window.setTimeout(() => {
			setTapBurst(false);
			burstTimerRef.current = null;
		}, 620);

		const msg = whispers[whisperIdx % whispers.length];
		setWhisperIdx((prev) => (prev + 1) % whispers.length);
		if (msg && onTapWhisper) onTapWhisper(msg);

		// Instant 0ms locked-archway pose showcase directly from the preloaded 20-frame sprite sheet
		const nextPose = TAP_POSE_CYCLE[tapPoseIdx % TAP_POSE_CYCLE.length];
		setTapPoseIdx((prev) => (prev + 1) % TAP_POSE_CYCLE.length);
		setTapPoseOverride(nextPose);
		if (poseTimerRef.current !== null) window.clearTimeout(poseTimerRef.current);
		poseTimerRef.current = window.setTimeout(() => {
			setTapPoseOverride(null);
			poseTimerRef.current = null;
		}, TAP_POSE_HOLD_MS);
	};

	const statusDotClass =
		effectivePose === 'casting' || effectivePose === 'shuffling'
			? 'status-dot status-dot--purple'
			: 'status-dot status-dot--gold';

	const stateClass =
		effectivePose === 'casting'
			? styles.stateCasting
			: effectivePose === 'speaking'
				? styles.stateSpeaking
				: effectivePose === 'shuffling'
					? styles.stateShuffling
					: effectivePose === 'picking'
						? styles.statePicking
						: styles.stateIdle;

	const spriteStyle = {
		'--frame-idx': frameIndex,
	} as CSSProperties;

	const isEnergized = effectivePose === 'casting' || effectivePose === 'shuffling' || tapBurst;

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

					{/* 20-frame 5-pose pixel-grid sprite sheet (3200×240 -> 20 × 160×240 exact 2:3) */}
					<span
						className={`${styles.spriteViewport} pixelated`}
						style={spriteStyle}
						aria-hidden="true"
					/>

					{/* Native 160×240 pixel-grid synchronized ambient VFX overlay */}
					<svg
						viewBox="0 0 160 240"
						className={styles.vfxOverlay}
						shapeRendering="crispEdges"
						aria-hidden="true"
					>
						{/* Ambient diagonal shooting star streaking cleanly inside the upper night sky */}
						<g className={styles.shootingStar}>
							<rect x="114" y="48" width="2" height="2" fill="#faf5e8" />
							<rect x="116" y="46" width="2" height="2" fill="#ffd966" />
							<rect x="118" y="44" width="2" height="1" fill="#c4a0f7" />
							<rect x="120" y="43" width="2" height="1" fill="#9b63e8" />
						</g>

						{/* Rising chalice & arcane embers when energized or speaking */}
						{isEnergized || effectivePose === 'speaking' ? (
							<g className={styles.risingEmbers}>
								<rect
									x="59"
									y="138"
									width="2"
									height="2"
									fill="#c4a0f7"
									className={styles.emberA}
								/>
								<rect
									x="63"
									y="142"
									width="1"
									height="2"
									fill="#ffd966"
									className={styles.emberB}
								/>
								<rect
									x="56"
									y="134"
									width="1"
									height="2"
									fill="#faf5e8"
									className={styles.emberC}
								/>
								<rect
									x="79"
									y="60"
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
								<rect x="30" y="84" width="5" height="8" fill="#121017" />
								<rect x="31" y="85" width="3" height="6" fill="#f0c43e" />
								<rect x="124" y="82" width="5" height="8" fill="#121017" />
								<rect x="125" y="83" width="3" height="6" fill="#c4a0f7" />
							</g>
						) : null}

						{/* Tap starburst shockwave centered on the wand tip (57, 56) */}
						{tapBurst ? (
							<g className={styles.tapRipple}>
								<rect x="56" y="44" width="2" height="24" fill="#ffd966" />
								<rect x="45" y="55" width="24" height="2" fill="#ffd966" />
								<rect x="55" y="54" width="4" height="4" fill="#faf5e8" />
								<rect x="50" y="49" width="2" height="2" fill="#c4a0f7" />
								<rect x="62" y="49" width="2" height="2" fill="#c4a0f7" />
								<rect x="50" y="61" width="2" height="2" fill="#c4a0f7" />
								<rect x="62" y="61" width="2" height="2" fill="#c4a0f7" />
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
