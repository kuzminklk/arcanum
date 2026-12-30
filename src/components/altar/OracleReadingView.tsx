'use client';

import {useTranslations} from 'next-intl';
import type {Locale} from '@/i18n/routing';
import {
	ELEMENT_LABELS,
	type DrawnCardState,
	type TarotCard,
	type TarotElement,
} from '@/content/tarot';
import {
	PixelArrowIcon,
	PixelElementIcon,
	PixelFlipIcon,
	PixelMoonIcon,
	PixelScalesIcon,
	PixelSparkIcon,
} from '@/components/brand/PixelIcons';
import type {OracleReadingResponse} from '@/lib/oracle-engine';
import styles from './RitualAltar.module.css';

interface OracleReadingViewProps {
	locale: Locale;
	reading: OracleReadingResponse;
	visibleText: string;
	typingDone: boolean;
	onSkipTyping: () => void;
	drawn: DrawnCardState[];
	cardMap: Map<string, TarotCard>;
	positionLabels: string[];
	onInspectCard: (card: TarotCard, reversed: boolean, positionLabel: string) => void;
}

const ELEMENT_ORDER: TarotElement[] = ['fire', 'water', 'air', 'earth', 'spirit'];

export function OracleReadingView({
	locale,
	reading,
	visibleText,
	typingDone,
	onSkipTyping,
	drawn,
	cardMap,
	positionLabels,
	onInspectCard,
}: OracleReadingViewProps) {
	const t = useTranslations('altar');
	const totalElements = ELEMENT_ORDER.reduce(
		(acc, el) => acc + (reading.elemental.counts[el] ?? 0),
		0,
	);

	return (
		<div className={styles.unifiedReading}>
			<div className={styles.readingMetaRow}>
				<span className="tag tag-purple">
					<PixelMoonIcon size={12} />
					<span>{reading.lunarLabel}</span>
				</span>
				<span className="tag tag-gold">
					<PixelElementIcon element={reading.elemental.dominant} size={13} />
					<span>{ELEMENT_LABELS[locale][reading.elemental.dominant]}</span>
				</span>
				{reading.verdict ? (
					<span
						className={`tag ${reading.verdict === 'yes' ? 'tag-gold' : 'tag-purple'}`}
					>
						{reading.verdict === 'yes' ? (
							<PixelSparkIcon size={12} />
						) : reading.verdict === 'no' ? (
							<PixelMoonIcon size={12} />
						) : (
							<PixelScalesIcon size={12} />
						)}
						<span>
							{reading.verdict === 'yes'
								? t('verdictYes')
								: reading.verdict === 'no'
									? t('verdictNo')
									: t('verdictConditional')}
						</span>
					</span>
				) : null}
			</div>

			<div className={styles.speechText}>
				{visibleText.split(/\n{2,}/).map((para, idx, arr) => (
					<p key={idx} className="oracle-voice">
						{para}
						{!typingDone && idx === arr.length - 1 ? (
							<span className={styles.cursorBlock} aria-hidden="true" />
						) : null}
					</p>
				))}
			</div>

			{!typingDone ? (
				<button type="button" onClick={onSkipTyping} className={styles.skipBtn}>
					<span>{t('skipAnimationBtn')}</span>
					<PixelArrowIcon direction="right" size={12} />
				</button>
			) : null}

			{/* Visual Pixel Elemental Balance Meter */}
			{totalElements > 0 ? (
				<div className={styles.elementalBox} aria-label={t('elementalHeading')}>
					<span className={styles.elementalHeading}>{t('elementalHeading')}</span>
					<div className={styles.elementalBars}>
						{ELEMENT_ORDER.filter((el) => (reading.elemental.counts[el] ?? 0) > 0).map(
							(el) => {
								const count = reading.elemental.counts[el];
								const pct = Math.round((count / totalElements) * 100);
								const isWarm = el === 'fire' || el === 'earth' || el === 'spirit';
								return (
									<div key={el} className={styles.elementRow}>
										<span className={styles.elementLabel}>
											<PixelElementIcon element={el} size={13} />
											<span>{ELEMENT_LABELS[locale][el]}</span>
										</span>
										<span className={styles.elementTrack} aria-hidden="true">
											<span
												className={`${styles.elementFill} ${isWarm ? styles.elementFillGold : styles.elementFillPurple}`}
												style={{width: `${pct}%`}}
											/>
										</span>
										<span className={styles.elementCount}>{count}</span>
									</div>
								);
							},
						)}
					</div>
				</div>
			) : null}

			{/* In-place clickable Arcana tags opening CardPeekModal */}
			<div className={styles.inlineCardRefs}>
				{drawn.map((item) => {
					const card = cardMap.get(item.slug);
					if (!card) return null;
					const posLabel = positionLabels[item.positionIndex] ?? '';
					return (
						<button
							key={card.slug}
							type="button"
							onClick={() => onInspectCard(card, item.reversed, posLabel)}
							className={`tag ${item.reversed ? 'tag-purple' : 'tag-gold'} ${styles.refBtn}`}
						>
							<span>
								{card.roman} · {card.copy.name}
							</span>
							{item.reversed ? <PixelFlipIcon size={11} /> : null}
						</button>
					);
				})}
			</div>

			{reading.positions.length > 1 ? (
				<details className={styles.notesToggle}>
					<summary className={styles.notesSummary}>{t('showBreakdownLabel')}</summary>
					<ul className={styles.notesList}>
						{reading.positions.map((pos, idx) => (
							<li key={`${pos.positionLabel}-${idx}`}>
								<strong>
									{pos.positionLabel} · {pos.cardTitle}:
								</strong>{' '}
								{pos.reading}
							</li>
						))}
					</ul>
				</details>
			) : null}
		</div>
	);
}
