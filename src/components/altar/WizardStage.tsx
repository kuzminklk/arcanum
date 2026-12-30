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

const BRAND_ASSET_VERSION = '7';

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

const ANIM_CLIPS = {
	fire: `/brand/aurelius-anim-fire.webp?v=${BRAND_ASSET_VERSION}`,
	galaxy: `/brand/aurelius-anim-galaxy.webp?v=${BRAND_ASSET_VERSION}`,
	cosmos: `/brand/aurelius-anim-cosmos.webp?v=${BRAND_ASSET_VERSION}`,
	orb: `/brand/aurelius-anim-orb.webp?v=${BRAND_ASSET_VERSION}`,
} as const;

type AnimClipId = keyof typeof ANIM_CLIPS;

const TAP_SPELL_ORDER: readonly AnimClipId[] = ['orb', 'cosmos', 'fire', 'galaxy'];
const CLIP_DURATION_MS = 4000;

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
	const [tapSpellIdx, setTapSpellIdx] = useState(0);
	const [reducedMotion, setReducedMotion] = useState(false);
	const [oneShotClip, setOneShotClip] = useState<{clip: AnimClipId; runId: number} | null>(null);

	const clipTimerRef = useRef<number | null>(null);
	const burstTimerRef = useRef<number | null>(null);
	const prevStateRef = useRef<WizardState>(state);
	const runIdRef = useRef(0);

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
			if (clipTimerRef.current !== null) window.clearTimeout(clipTimerRef.current);
			if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
		};
	}, []);

	useEffect(() => {
		if (reducedMotion) return;
		const {intervalMs} = FRAME_SEQUENCES[state];
		const timer = window.setInterval(() => {
			setSeqStep((prev) => prev + 1);
		}, intervalMs);
		return () => window.clearInterval(timer);
	}, [state, reducedMotion]);

	// Play a 4-second cosmic revelation animation whenever Aurelius begins speaking a new answer
	useEffect(() => {
		const prev = prevStateRef.current;
		prevStateRef.current = state;
		if (reducedMotion) return;

		if (state === 'speaking' && prev !== 'speaking') {
			if (clipTimerRef.current !== null) window.clearTimeout(clipTimerRef.current);
			runIdRef.current += 1;
			const runId = runIdRef.current;
			setOneShotClip({clip: 'cosmos', runId});
			clipTimerRef.current = window.setTimeout(() => {
				setOneShotClip((cur) => (cur?.runId === runId ? null : cur));
				clipTimerRef.current = null;
			}, CLIP_DURATION_MS);
		} else if (state === 'idle' && prev !== 'idle' && prev !== 'speaking') {
			setOneShotClip(null);
		}
	}, [state, reducedMotion]);

	const activeSeq = FRAME_SEQUENCES[state].frames;
	const frameIndex = reducedMotion
		? activeSeq[0]
		: tapBurst
			? 14
			: activeSeq[seqStep % activeSeq.length];

	// Determine whether a full-motion pixel-aligned WebP animation should layer over the pose frame
	let activeAnim: {clip: AnimClipId; key: string} | null = null;
	if (!reducedMotion) {
		if (oneShotClip) {
			activeAnim = {clip: oneShotClip.clip, key: `oneshot-${oneShotClip.runId}`};
		} else if (state === 'shuffling') {
			activeAnim = {clip: 'fire', key: 'state-shuffling'};
		} else if (state === 'casting') {
			activeAnim = {clip: 'galaxy', key: 'state-casting'};
		}
	}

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

		if (!reducedMotion) {
			const clip = TAP_SPELL_ORDER[tapSpellIdx % TAP_SPELL_ORDER.length];
			setTapSpellIdx((prev) => (prev + 1) % TAP_SPELL_ORDER.length);
			if (clipTimerRef.current !== null) window.clearTimeout(clipTimerRef.current);
			runIdRef.current += 1;
			const runId = runIdRef.current;
			setOneShotClip({clip, runId});
			clipTimerRef.current = window.setTimeout(() => {
				setOneShotClip((cur) => (cur?.runId === runId ? null : cur));
				clipTimerRef.current = null;
			}, CLIP_DURATION_MS);
		}
	};

	const statusDotClass =
		state === 'casting' || state === 'shuffling' || activeAnim !== null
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
					className={`${styles.avatarBtn} ${tapBurst ? styles.tapPulse : ''} ${activeAnim ? styles.animActive : ''} plate-ticks`}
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

					{/* Seamless pixel-aligned full-motion spell animation during active rituals & taps */}
					{activeAnim ? (
						// eslint-disable-next-line @next/next/no-img-element
						<img
							key={activeAnim.key}
							src={ANIM_CLIPS[activeAnim.clip]}
							alt=""
							width={160}
							height={240}
							decoding="async"
							className={`${styles.animLayer} pixelated`}
							aria-hidden="true"
						/>
					) : null}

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
						{isEnergized || state === 'speaking' ? (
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
