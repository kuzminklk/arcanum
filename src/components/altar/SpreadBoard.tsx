'use client';

import {useTranslations} from 'next-intl';
import type {DrawnCardState, SpreadDefinition, TarotCard} from '@/content/tarot';
import {PixelEyeIcon, PixelFlipIcon, PixelSparkIcon} from '@/components/brand/PixelIcons';
import styles from './RitualAltar.module.css';

interface SpreadBoardProps {
	spread: SpreadDefinition;
	drawn: DrawnCardState[];
	cardMap: Map<string, TarotCard>;
	onRevealCard: (positionIndex: number) => void;
	onInspectCard: (card: TarotCard, reversed: boolean, positionLabel: string) => void;
}

export function SpreadBoard({
	spread,
	drawn,
	cardMap,
	onRevealCard,
	onInspectCard,
}: SpreadBoardProps) {
	const t = useTranslations('altar');

	return (
		<div className={styles.slotsGrid}>
			{spread.positions.map((pos, posIdx) => {
				const item = drawn.find((d) => d.positionIndex === posIdx);
				const card = item ? cardMap.get(item.slug) : undefined;

				return (
					<div key={pos.id} className={styles.slotColumn}>
						<div className={styles.slotPositionHeader}>
							<span className={styles.slotNumber}>
								[{String(posIdx + 1).padStart(2, '0')}]
							</span>
							<span className={styles.slotTitle}>{pos.label}</span>
						</div>

						<div className={`${styles.cardStage} plate-ticks`}>
							{!item || !card ? (
								<div className={styles.emptySlot}>
									<PixelSparkIcon size={16} />
									<span>{pos.prompt}</span>
								</div>
							) : item.revealed ? (
								<button
									type="button"
									onClick={() => onInspectCard(card, item.reversed, pos.label)}
									className={styles.revealedCardBtn}
									aria-label={`${card.roman} ${card.copy.name} — ${t('inspectCardBtn')}`}
								>
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img
										src={card.image}
										alt={`${card.copy.name} — ${item.reversed ? t('reversedTag') : t('uprightTag')}`}
										width={360}
										height={620}
										className={`${styles.cardArt} pixelated ${item.reversed ? styles.cardArtReversed : ''}`}
									/>
								</button>
							) : (
								<button
									type="button"
									onClick={() => onRevealCard(posIdx)}
									className={styles.unrevealedCardBtn}
									aria-label={`${pos.label} — ${t('tapCardToReveal')}`}
								>
									<span className={styles.tapHint}>
										<PixelEyeIcon size={13} />
										<span>{t('tapCardToReveal')}</span>
									</span>
								</button>
							)}
						</div>

						{item?.revealed && card ? (
							<div className={styles.cardCaption}>
								<span
									className={`tag ${item.reversed ? 'tag-purple' : 'tag-gold'}`}
								>
									{item.reversed ? <PixelFlipIcon size={11} /> : null}
									<span>
										{card.roman} ·{' '}
										{item.reversed ? t('reversedTag') : t('uprightTag')}
									</span>
								</span>
								<button
									type="button"
									onClick={() => onInspectCard(card, item.reversed, pos.label)}
									className={styles.cardNameLink}
								>
									{card.copy.name}
								</button>
							</div>
						) : null}
					</div>
				);
			})}
		</div>
	);
}
