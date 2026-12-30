'use client';

import {useTranslations} from 'next-intl';
import type {SpreadDefinition, SpreadId} from '@/content/tarot';
import {SpreadPixelIcon} from '@/components/brand/Sigils';
import {PixelCardsIcon} from '@/components/brand/PixelIcons';
import {triggerHaptic} from '@/lib/telegram';
import styles from './RitualAltar.module.css';

interface SpreadSetupPanelProps {
	spreads: SpreadDefinition[];
	activeSpread: SpreadDefinition;
	spreadId: SpreadId;
	question: string;
	sampleQuestions: string[];
	onSelectSpread: (id: SpreadId) => void;
	onChangeQuestion: (next: string) => void;
	onBeginShuffle: () => void;
}

function SpreadBlueprintDiagram({spreadId}: {spreadId: SpreadId}) {
	if (spreadId === 'daily') {
		return (
			<svg
				width="38"
				height="28"
				viewBox="0 0 38 28"
				fill="none"
				shapeRendering="crispEdges"
				aria-hidden="true"
				className={styles.blueprintSvg}
			>
				<rect
					x="13"
					y="3"
					width="12"
					height="22"
					fill="var(--accent-soft)"
					stroke="var(--accent)"
					strokeWidth="1"
				/>
				<rect x="18" y="13" width="2" height="2" fill="var(--accent-text)" />
			</svg>
		);
	}
	if (spreadId === 'triad') {
		return (
			<svg
				width="48"
				height="28"
				viewBox="0 0 48 28"
				fill="none"
				shapeRendering="crispEdges"
				aria-hidden="true"
				className={styles.blueprintSvg}
			>
				{[3, 18, 33].map((x, idx) => (
					<rect
						key={x}
						x={x}
						y={idx === 1 ? 2 : 5}
						width="11"
						height="19"
						fill={idx === 1 ? 'var(--accent-soft)' : 'var(--bg-raised)'}
						stroke={idx === 1 ? 'var(--accent)' : 'var(--line-strong)'}
						strokeWidth="1"
					/>
				))}
			</svg>
		);
	}
	if (spreadId === 'crossroads') {
		return (
			<svg
				width="46"
				height="34"
				viewBox="0 0 46 34"
				fill="none"
				shapeRendering="crispEdges"
				aria-hidden="true"
				className={styles.blueprintSvg}
			>
				{/* 5-card observatory cross */}
				<rect
					x="19"
					y="1"
					width="8"
					height="11"
					fill="var(--bg-raised)"
					stroke="var(--line-strong)"
					strokeWidth="1"
				/>
				<rect
					x="7"
					y="11"
					width="8"
					height="11"
					fill="var(--bg-raised)"
					stroke="var(--line-strong)"
					strokeWidth="1"
				/>
				<rect
					x="19"
					y="11"
					width="8"
					height="11"
					fill="var(--accent-soft)"
					stroke="var(--accent)"
					strokeWidth="1"
				/>
				<rect
					x="31"
					y="11"
					width="8"
					height="11"
					fill="var(--bg-raised)"
					stroke="var(--line-strong)"
					strokeWidth="1"
				/>
				<rect
					x="19"
					y="22"
					width="8"
					height="11"
					fill="var(--purple-soft)"
					stroke="var(--purple-line)"
					strokeWidth="1"
				/>
			</svg>
		);
	}
	// verdict (±): 3-card polarity balance (support / obstacle / verdict)
	return (
		<svg
			width="48"
			height="28"
			viewBox="0 0 48 28"
			fill="none"
			shapeRendering="crispEdges"
			aria-hidden="true"
			className={styles.blueprintSvg}
		>
			<rect
				x="3"
				y="5"
				width="11"
				height="19"
				fill="var(--accent-soft)"
				stroke="var(--accent)"
				strokeWidth="1"
			/>
			<rect
				x="18"
				y="5"
				width="11"
				height="19"
				fill="var(--purple-soft)"
				stroke="var(--purple-line)"
				strokeWidth="1"
			/>
			<rect
				x="33"
				y="3"
				width="11"
				height="21"
				fill="var(--bg-raised)"
				stroke="var(--fg-strong)"
				strokeWidth="1"
			/>
		</svg>
	);
}

export function SpreadSetupPanel({
	spreads,
	activeSpread,
	spreadId,
	question,
	sampleQuestions,
	onSelectSpread,
	onChangeQuestion,
	onBeginShuffle,
}: SpreadSetupPanelProps) {
	const t = useTranslations('altar');

	return (
		<div className={styles.promptDeck}>
			<div className={styles.spreadTabs} role="radiogroup" aria-label={t('spreadLabel')}>
				{spreads.map((sp) => {
					const active = sp.id === spreadId;
					return (
						<button
							key={sp.id}
							type="button"
							role="radio"
							aria-checked={active}
							onClick={() => onSelectSpread(sp.id)}
							className={`${styles.spreadTab} ${active ? styles.spreadTabActive : ''}`}
						>
							<SpreadPixelIcon spreadId={sp.id} size={18} />
							<span className={styles.spreadTabLabel}>
								<span>{sp.title}</span>
								<span className={styles.spreadCount}>
									[{sp.numeral} · {sp.cardCount}]
								</span>
							</span>
						</button>
					);
				})}
			</div>

			{/* Active spread blueprint: visual pixel schematic + numbered slot hints */}
			<div className={styles.spreadPreview}>
				<div className={styles.spreadPreviewTop}>
					<SpreadBlueprintDiagram spreadId={activeSpread.id} />
					<p className={styles.spreadSubtitle}>{activeSpread.subtitle}</p>
				</div>
				<div className={styles.spreadSlotHints}>
					{activeSpread.positions.map((pos, idx) => (
						<span key={pos.id} className={styles.slotHintPill}>
							<span className={styles.slotHintIdx}>0{idx + 1}</span>
							<span>{pos.label}</span>
						</span>
					))}
				</div>
			</div>

			<div className={styles.questionRow}>
				<label htmlFor="seeker-question" className="sr-only">
					{t('questionLabel')}
				</label>
				<input
					id="seeker-question"
					type="text"
					maxLength={360}
					value={question}
					onChange={(e) => onChangeQuestion(e.target.value)}
					onKeyDown={(e) => {
						if (e.key === 'Enter' && !e.shiftKey) {
							e.preventDefault();
							onBeginShuffle();
						}
					}}
					placeholder={t('questionPlaceholder')}
					className="field"
				/>
			</div>

			<div className={styles.chipsRow} aria-label={t('sampleQuestionsLabel')}>
				{sampleQuestions.map((sample) => (
					<button
						key={sample}
						type="button"
						className={styles.chipBtn}
						onClick={() => {
							onChangeQuestion(sample);
							triggerHaptic({type: 'selection'});
						}}
					>
						{sample}
					</button>
				))}
			</div>

			<div className={styles.actionRow}>
				<button type="button" onClick={onBeginShuffle} className="btn btn-gold">
					<PixelCardsIcon size={16} />
					<span>{t('beginShuffleBtn')}</span>
				</button>
				{question ? (
					<button
						type="button"
						onClick={() => onChangeQuestion('')}
						className={styles.clearLink}
					>
						{t('clearQuestion')}
					</button>
				) : null}
			</div>
		</div>
	);
}
