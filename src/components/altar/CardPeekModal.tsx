'use client';

import {useEffect, useRef} from 'react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {ELEMENT_LABELS, SUIT_LABELS, formatAstrology, type TarotCard} from '@/content/tarot';
import {
	PixelArrowIcon,
	PixelCloseIcon,
	PixelElementIcon,
	PixelFlipIcon,
	PixelSparkIcon,
} from '@/components/brand/PixelIcons';
import styles from './CardPeekModal.module.css';

interface CardPeekModalProps {
	locale: Locale;
	card: TarotCard;
	reversed: boolean;
	positionLabel?: string;
	onClose: () => void;
}

export function CardPeekModal({
	locale,
	card,
	reversed,
	positionLabel,
	onClose,
}: CardPeekModalProps) {
	const tAltar = useTranslations('altar');
	const tCard = useTranslations('cardPage');
	const closeBtnRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		closeBtnRef.current?.focus();
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') onClose();
		};
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		document.addEventListener('keydown', onKey);
		return () => {
			document.body.style.overflow = prevOverflow;
			document.removeEventListener('keydown', onKey);
		};
	}, [onClose]);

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
						<span className={`tag ${reversed ? 'tag-purple' : 'tag-gold'}`}>
							{reversed ? <PixelFlipIcon size={12} /> : <PixelSparkIcon size={12} />}
							<span>
								{card.roman} ·{' '}
								{reversed ? tAltar('reversedTag') : tAltar('uprightTag')}
							</span>
						</span>
					</div>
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

				<div className={styles.body}>
					<div className={styles.artCol}>
						<div className={`${styles.plateFrame} plate-ticks`}>
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img
								src={card.image}
								alt={`${card.copy.name} — ${reversed ? tAltar('reversedTag') : tAltar('uprightTag')}`}
								width={360}
								height={620}
								className={`${styles.plateImg} pixelated ${reversed ? styles.plateReversed : ''}`}
							/>
						</div>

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
									color: reversed ? 'var(--purple-text)' : 'var(--accent-text)',
								}}
							>
								{reversed ? tCard('reversedTitle') : tCard('uprightTitle')}
							</h3>
							<p>{reversed ? card.copy.reversed : card.copy.upright}</p>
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
								<PixelArrowIcon direction="right" size={13} />
							</Link>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
