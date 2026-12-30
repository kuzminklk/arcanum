'use client';

import {useTranslations} from 'next-intl';
import type {DrawnCardState, SpreadDefinition, TarotCard} from '@/content/tarot';
import {
	PixelDiagonalArrowIcon,
	PixelEyeIcon,
	PixelFlipIcon,
	PixelSparkIcon,
} from '@/components/brand/PixelIcons';
import styles from './RitualAltar.module.css';

interface SpreadBoardProps {
	spread: SpreadDefinition;
	drawn: DrawnCardState[];
	cardMap: Map<string, TarotCard>;
	onRevealCard: (positionIndex: number) => void;
	onInspectCard: (positionIndex: number) => void;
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
				const isRevealed = Boolean(item?.revealed && card);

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
							) : (
								<div className={styles.flipScene}>
									<div
										className={`${styles.flipCard} ${isRevealed ? styles.flipCardRevealed : ''}`}
									>
										{/* Back face (astrolabe card back) */}
										<button
											type="button"
											onClick={() => onRevealCard(posIdx)}
											disabled={isRevealed}
											tabIndex={isRevealed ? -1 : 0}
											aria-hidden={isRevealed}
											className={`${styles.flipFace} ${styles.flipBackBtn}`}
											aria-label={`${pos.label} — ${t('tapCardToReveal')}`}
										>
											<span className={styles.tapHint}>
												<PixelEyeIcon size={13} />
												<span>{t('tapCardToReveal')}</span>
											</span>
										</button>

										{/* Front face (revealed 1909 archival Tarot plate) */}
										<button
											type="button"
											onClick={() => onInspectCard(posIdx)}
											disabled={!isRevealed}
											tabIndex={isRevealed ? 0 : -1}
											aria-hidden={!isRevealed}
											className={`${styles.flipFace} ${styles.flipFrontBtn}`}
											aria-label={`${card.roman} ${card.copy.name} — ${t('inspectCardBtn')}`}
										>
											{/* eslint-disable-next-line @next/next/no-img-element */}
											<img
												src={card.image}
												alt={`${card.copy.name} — ${item.reversed ? t('reversedTag') : t('uprightTag')}`}
												width={360}
												height={620}
												className={`${styles.cardArt} ${item.reversed ? styles.cardArtReversed : ''}`}
											/>
											<span
												className={styles.inspectBadge}
												aria-hidden="true"
											>
												<PixelDiagonalArrowIcon size={10} />
											</span>
										</button>
									</div>
								</div>
							)}
						</div>

						{isRevealed && card && item ? (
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
									onClick={() => onInspectCard(posIdx)}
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
