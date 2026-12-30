'use client';

import {useEffect, useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {ELEMENT_LABELS, SUIT_LABELS, formatAstrology, type TarotCard} from '@/content/tarot';
import {
	PixelArrowIcon,
	PixelCloseIcon,
	PixelDiagonalArrowIcon,
	PixelElementIcon,
	PixelFlipIcon,
	PixelSparkIcon,
} from '@/components/brand/PixelIcons';
import {triggerHaptic} from '@/lib/telegram';
import styles from './CardPeekModal.module.css';

export interface PeekCardItem {
	card: TarotCard;
	reversed: boolean;
	positionLabel: string;
}

interface CardPeekModalProps {
	locale: Locale;
	items: PeekCardItem[];
	activeIndex: number;
	onSelectIndex: (nextIndex: number) => void;
	onClose: () => void;
}

export function CardPeekModal({
	locale,
	items,
	activeIndex,
	onSelectIndex,
	onClose,
}: CardPeekModalProps) {
	const tAltar = useTranslations('altar');
	const tCard = useTranslations('cardPage');
	const closeBtnRef = useRef<HTMLButtonElement>(null);

	const safeIdx = Math.max(0, Math.min(items.length - 1, activeIndex));
	const activeItem = items[safeIdx];
	const [flipOffset, setFlipOffset] = useState(false);

	// Track active card slug so local flip preview resets cleanly on card navigation
	const [prevCardKey, setPrevCardKey] = useState(`${activeItem?.card.slug ?? ''}-${safeIdx}`);
	const currentCardKey = `${activeItem?.card.slug ?? ''}-${safeIdx}`;
	if (currentCardKey !== prevCardKey) {
		setPrevCardKey(currentCardKey);
		setFlipOffset(false);
	}

	const canNavigate = items.length > 1;

	useEffect(() => {
		closeBtnRef.current?.focus();
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				onClose();
			} else if (canNavigate && e.key === 'ArrowLeft') {
				e.preventDefault();
				onSelectIndex((safeIdx - 1 + items.length) % items.length);
			} else if (canNavigate && e.key === 'ArrowRight') {
				e.preventDefault();
				onSelectIndex((safeIdx + 1) % items.length);
			}
		};
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		document.addEventListener('keydown', onKey);
		return () => {
			document.body.style.overflow = prevOverflow;
			document.removeEventListener('keydown', onKey);
		};
	}, [onClose, canNavigate, safeIdx, items.length, onSelectIndex]);

	if (!activeItem) return null;

	const {card, positionLabel} = activeItem;
	const displayReversed = flipOffset ? !activeItem.reversed : activeItem.reversed;

	return (
		<div
			className={styles.backdrop}
			role="dialog"
			aria-modal="true"
			aria-labelledby="peek-card-title"
			onClick={(e) => {
				if (e.target === e.currentTarget) onClose();
			}}
		>
			<div className={`grimoire-frame ${styles.dialog}`}>
				<div className={styles.topBar}>
					<div className={styles.badges}>
						{positionLabel ? <span className="tag">{positionLabel}</span> : null}
						<span className={`tag ${displayReversed ? 'tag-purple' : 'tag-gold'}`}>
							{displayReversed ? (
								<PixelFlipIcon size={12} />
							) : (
								<PixelSparkIcon size={12} />
							)}
							<span>
								{card.roman} ·{' '}
								{displayReversed ? tAltar('reversedTag') : tAltar('uprightTag')}
							</span>
						</span>
					</div>

					<div className={styles.topActions}>
						{canNavigate ? (
							<div className={styles.navCluster}>
								<button
									type="button"
									onClick={() => {
										triggerHaptic({type: 'selection'});
										onSelectIndex((safeIdx - 1 + items.length) % items.length);
									}}
									aria-label={tAltar('prevCardAria')}
									className={styles.navBtn}
								>
									<PixelArrowIcon direction="left" size={13} />
								</button>
								<span className={styles.navCounter}>
									{safeIdx + 1}/{items.length}
								</span>
								<button
									type="button"
									onClick={() => {
										triggerHaptic({type: 'selection'});
										onSelectIndex((safeIdx + 1) % items.length);
									}}
									aria-label={tAltar('nextCardAria')}
									className={styles.navBtn}
								>
									<PixelArrowIcon direction="right" size={13} />
								</button>
							</div>
						) : null}

						<button
							ref={closeBtnRef}
							type="button"
							onClick={onClose}
							aria-label={tAltar('closeInspectAria')}
							className={styles.closeBtn}
						>
							<PixelCloseIcon size={16} />
						</button>
					</div>
				</div>

				<div className={styles.body}>
					<div className={styles.artCol}>
						<div className={`${styles.plateFrame} plate-ticks`}>
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img
								src={card.image}
								alt={`${card.copy.name} — ${displayReversed ? tAltar('reversedTag') : tAltar('uprightTag')}`}
								width={360}
								height={620}
								className={`${styles.plateImg} ${displayReversed ? styles.plateReversed : ''}`}
							/>
						</div>

						<button
							type="button"
							onClick={() => {
								setFlipOffset((prev) => !prev);
								triggerHaptic({type: 'impact', style: 'light'});
							}}
							aria-pressed={flipOffset}
							className={`btn btn--sm ${displayReversed ? 'btn-purple' : ''} ${styles.flipPreviewBtn}`}
						>
							<PixelFlipIcon size={13} />
							<span>
								{displayReversed
									? tCard('flipUprightBtn')
									: tCard('flipReversedBtn')}
							</span>
						</button>

						<dl className={styles.metaList}>
							<div className={styles.metaItem}>
								<dt className="mono">{tCard('suitLabel')}</dt>
								<dd>{SUIT_LABELS[locale][card.suit]}</dd>
							</div>
							<div className={styles.metaItem}>
								<dt className="mono">{tCard('elementLabel')}</dt>
								<dd className={styles.elementRow}>
									<PixelElementIcon element={card.element} size={14} />
									<span>{ELEMENT_LABELS[locale][card.element]}</span>
								</dd>
							</div>
							<div className={styles.metaItem}>
								<dt className="mono">{tCard('astrologyLabel')}</dt>
								<dd>{formatAstrology(card.astrology, locale)}</dd>
							</div>
						</dl>
					</div>

					<div className={styles.textCol}>
						<header>
							<h2 id="peek-card-title" className={styles.cardTitle}>
								{card.copy.name}
							</h2>
							<p className={`oracle-voice ${styles.epithet}`}>{card.copy.epithet}</p>
						</header>

						<div className={styles.keywords}>
							{card.copy.keywords.map((kw) => (
								<span key={kw} className="tag tag-gold">
									{kw}
								</span>
							))}
						</div>

						<div className={styles.meaningBlock}>
							<h3
								className="mono"
								style={{
									color: displayReversed
										? 'var(--purple-text)'
										: 'var(--accent-text)',
								}}
							>
								{displayReversed ? tCard('reversedTitle') : tCard('uprightTitle')}
							</h3>
							<p>{displayReversed ? card.copy.reversed : card.copy.upright}</p>
						</div>

						<div className={styles.meaningBlock}>
							<h3 className="mono" style={{color: 'var(--muted)'}}>
								{tCard('symbolismTitle')}
							</h3>
							<p className={styles.dimText}>{card.copy.symbolism}</p>
						</div>

						<div className="on-paper panel">
							<h3
								className="mono"
								style={{color: 'var(--accent-text)', marginBottom: '0.35rem'}}
							>
								{tCard('counselTitle')}
							</h3>
							<p className="oracle-voice">{card.copy.counsel}</p>
						</div>

						<div className={styles.footerRow}>
							<Link href={`/deck/${card.slug}`} className="btn btn-gold btn--sm">
								<span>{tAltar('openFullCodexBtn')}</span>
								<PixelDiagonalArrowIcon size={11} />
							</Link>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
