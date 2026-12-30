'use client';

import {useRef} from 'react';
import {useTranslations} from 'next-intl';
import {PixelArrowIcon, PixelSparkIcon} from '@/components/brand/PixelIcons';
import styles from './RitualAltar.module.css';

interface DeckFanRibbonProps {
	deckSlugs: string[];
	pickedIndices: number[];
	pickedCount: number;
	totalCount: number;
	onPick: (index: number) => void;
	onAutoPick: () => void;
}

export function DeckFanRibbon({
	deckSlugs,
	pickedIndices,
	pickedCount,
	totalCount,
	onPick,
	onAutoPick,
}: DeckFanRibbonProps) {
	const t = useTranslations('altar');
	const ribbonRef = useRef<HTMLDivElement>(null);

	const nudge = (delta: number) => {
		ribbonRef.current?.scrollBy({left: delta, behavior: 'smooth'});
	};

	return (
		<div className={`grimoire-frame ${styles.fanChamber}`}>
			<div className={styles.fanHeader}>
				<div className={styles.fanHeaderLeft}>
					<span className="eyebrow">
						<PixelSparkIcon size={14} />
						<span>
							{t('deckReadyPrompt', {picked: pickedCount, total: totalCount})}
						</span>
					</span>
					<span className={styles.slotPips} aria-hidden="true">
						{Array.from({length: totalCount}, (_, idx) => (
							<span
								key={idx}
								className={`${styles.slotPip} ${idx < pickedCount ? styles.slotPipFilled : ''}`}
							/>
						))}
					</span>
				</div>

				<div className={styles.fanControls}>
					<button
						type="button"
						onClick={() => nudge(-300)}
						aria-label={t('scrollLeftAria')}
						className={styles.nudgeBtn}
					>
						<PixelArrowIcon direction="left" size={13} />
					</button>
					<button
						type="button"
						onClick={() => nudge(300)}
						aria-label={t('scrollRightAria')}
						className={styles.nudgeBtn}
					>
						<PixelArrowIcon direction="right" size={13} />
					</button>
					<button type="button" onClick={onAutoPick} className="btn btn-gold btn--sm">
						<PixelSparkIcon size={13} />
						<span>{t('autoPickBtn')}</span>
					</button>
				</div>
			</div>

			<div ref={ribbonRef} className={styles.fanRibbon}>
				{deckSlugs.map((slug, idx) => {
					const picked = pickedIndices.includes(idx);
					return (
						<button
							key={slug}
							type="button"
							disabled={picked}
							onClick={() => onPick(idx)}
							className={`${styles.fanBackBtn} ${picked ? styles.fanBackBtnPicked : ''}`}
							aria-label={t('plateAria', {index: idx + 1})}
						>
							<span className={styles.fanIndex}>
								{String(idx + 1).padStart(2, '0')}
							</span>
						</button>
					);
				})}
			</div>
		</div>
	);
}
