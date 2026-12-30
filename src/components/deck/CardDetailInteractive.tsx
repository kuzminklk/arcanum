'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {ELEMENT_LABELS, SUIT_LABELS, formatAstrology, type TarotCard} from '@/content/tarot';
import {
	PixelCardsIcon,
	PixelElementIcon,
	PixelFlipIcon,
	PixelMoonIcon,
	PixelScalesIcon,
	PixelSparkIcon,
} from '@/components/brand/PixelIcons';
import {triggerHaptic} from '@/lib/telegram';
import styles from '@/app/[locale]/deck/[slug]/card.module.css';

interface CardDetailInteractiveProps {
	locale: Locale;
	card: TarotCard;
}

export function CardDetailInteractive({locale, card}: CardDetailInteractiveProps) {
	const t = useTranslations('cardPage');
	const [isReversed, setIsReversed] = useState(false);

	const polarityText =
		card.polarity === 'yes'
			? t('polarityYes')
			: card.polarity === 'no'
				? t('polarityNo')
				: t('polarityConditional');

	const handleToggleFlip = () => {
		setIsReversed((prev) => !prev);
		triggerHaptic({type: 'impact', style: 'light'});
	};

	return (
		<div className={styles.layout}>
			<div className={styles.plateCol}>
				<div className={`${styles.plateBox} plate-ticks`}>
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						src={card.image}
						alt={card.copy.name}
						width={360}
						height={620}
						className={`${styles.plateImg} pixelated ${isReversed ? styles.plateReversed : ''}`}
					/>
					{isReversed ? (
						<span className={`tag tag-purple ${styles.reversedOverlayTag}`}>
							<PixelFlipIcon size={11} />
							<span>{t('viewingReversedTag')}</span>
						</span>
					) : null}
				</div>

				<button
					type="button"
					onClick={handleToggleFlip}
					aria-pressed={isReversed}
					className={`btn btn--sm ${isReversed ? 'btn-purple' : ''} ${styles.flipToggleBtn}`}
				>
					<PixelFlipIcon size={14} />
					<span>{isReversed ? t('flipUprightBtn') : t('flipReversedBtn')}</span>
				</button>

				<dl className={styles.specsList}>
					<div className={styles.specItem}>
						<dt className="mono">{t('suitLabel')}</dt>
						<dd>{SUIT_LABELS[locale][card.suit]}</dd>
					</div>
					<div className={styles.specItem}>
						<dt className="mono">{t('elementLabel')}</dt>
						<dd className={styles.specValueIcon}>
							<PixelElementIcon element={card.element} size={14} />
							<span>{ELEMENT_LABELS[locale][card.element]}</span>
						</dd>
					</div>
					<div className={styles.specItem}>
						<dt className="mono">{t('astrologyLabel')}</dt>
						<dd>{formatAstrology(card.astrology, locale)}</dd>
					</div>
					<div className={styles.specItem}>
						<dt className="mono">{t('polarityLabel')}</dt>
						<dd className={styles.specValueIcon}>
							{card.polarity === 'yes' ? (
								<PixelSparkIcon size={13} />
							) : card.polarity === 'no' ? (
								<PixelMoonIcon size={13} />
							) : (
								<PixelScalesIcon size={13} />
							)}
							<span>{polarityText}</span>
						</dd>
					</div>
				</dl>
			</div>

			<div className={styles.contentCol}>
				<header className={styles.cardHeader}>
					<span className="eyebrow">
						<span>{card.roman}</span>
						<span aria-hidden="true">·</span>
						<span>{card.arcana === 'major' ? t('majorArcana') : t('minorArcana')}</span>
					</span>
					<h1 className={styles.cardDisplayTitle}>{card.copy.name}</h1>
					<p className={`oracle-voice ${styles.cardEpithet}`}>{card.copy.epithet}</p>
				</header>

				<div>
					<h2 className="mono" style={{marginBottom: '0.5rem', color: 'var(--muted)'}}>
						{t('keywordsTitle')}
					</h2>
					<div className={styles.keywords}>
						{card.copy.keywords.map((kw) => (
							<span key={kw} className="tag tag-gold">
								{kw}
							</span>
						))}
					</div>
				</div>

				<div className={styles.meaningsGrid}>
					<div
						className={`panel ${styles.meaningCard} ${!isReversed ? styles.meaningGoldActive : ''}`}
					>
						<h2
							className="mono"
							style={{marginBottom: '0.6rem', color: 'var(--accent-text)'}}
						>
							{t('uprightTitle')}
						</h2>
						<p>{card.copy.upright}</p>
					</div>
					<div
						className={`panel ${styles.meaningCard} ${isReversed ? styles.meaningPurpleActive : ''}`}
					>
						<h2
							className="mono"
							style={{marginBottom: '0.6rem', color: 'var(--purple-text)'}}
						>
							{t('reversedTitle')}
						</h2>
						<p>{card.copy.reversed}</p>
					</div>
				</div>

				<div className="panel">
					<h2
						className="mono"
						style={{marginBottom: '0.6rem', color: 'var(--accent-text)'}}
					>
						{t('symbolismTitle')}
					</h2>
					<p>{card.copy.symbolism}</p>
				</div>

				<div className="on-paper panel">
					<h2 className={`mono ${styles.counselHeading}`}>
						<PixelSparkIcon size={14} />
						<span>{t('counselTitle')}</span>
					</h2>
					<p className="oracle-voice">{card.copy.counsel}</p>
				</div>

				<div>
					<Link href={`/?spread=daily&card=${card.slug}`} className="btn btn-gold">
						<PixelCardsIcon size={16} />
						<span>{t('askWithCardCta')}</span>
					</Link>
				</div>
			</div>
		</div>
	);
}
