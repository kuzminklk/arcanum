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

			{/* Active spread blueprint: clarifies slot structure before shuffling */}
			<div className={styles.spreadPreview}>
				<p className={styles.spreadSubtitle}>{activeSpread.subtitle}</p>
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
