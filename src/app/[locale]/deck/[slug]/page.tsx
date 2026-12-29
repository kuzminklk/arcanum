import type {Metadata} from 'next';
import {hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {Link} from '@/i18n/navigation';
import {routing, type Locale} from '@/i18n/routing';
import {
	CARD_SLUGS,
	ELEMENT_LABELS,
	SUIT_LABELS,
	getAdjacentCards,
	getCardBySlug,
} from '@/content/tarot';
import {pageMetadata} from '@/lib/seo';
import styles from './card.module.css';

export const dynamicParams = false;

export function generateStaticParams() {
	return routing.locales.flatMap((locale) =>
		CARD_SLUGS.map((slug) => ({
			locale,
			slug,
		})),
	);
}

type CardPageProps = {
	params: Promise<{locale: string; slug: string}>;
};

export async function generateMetadata({params}: CardPageProps): Promise<Metadata> {
	const {locale: requested, slug} = await params;
	const locale: Locale = hasLocale(routing.locales, requested)
		? requested
		: routing.defaultLocale;
	const card = getCardBySlug(slug, locale);
	if (!card) return {};
	const tMeta = await getTranslations({locale, namespace: 'meta'});

	return pageMetadata({
		locale,
		pathname: `/deck/${card.slug}`,
		title: `${card.roman} · ${card.copy.name}`,
		description: `${card.copy.epithet}. ${card.copy.upright}`,
		ogAlt: tMeta('ogAlt'),
	});
}

export default async function CardDetailPage({params}: CardPageProps) {
	const {locale: requested, slug} = await params;
	const locale: Locale = hasLocale(routing.locales, requested)
		? requested
		: routing.defaultLocale;
	setRequestLocale(locale);

	const card = getCardBySlug(slug, locale);
	if (!card) {
		notFound();
	}

	const t = await getTranslations({locale, namespace: 'cardPage'});
	const {prev, next} = getAdjacentCards(card.slug, locale);

	const polarityText =
		card.polarity === 'yes'
			? t('polarityYes')
			: card.polarity === 'no'
				? t('polarityNo')
				: t('polarityConditional');

	return (
		<section className="section">
			<div className="container">
				<div style={{marginBottom: '1.5rem'}}>
					<Link href="/deck" className="link-underline">
						← {t('backToDeck')}
					</Link>
				</div>

				<div className={styles.layout}>
					<div className={styles.plateCol}>
						<div className={`${styles.plateBox} plate-ticks`}>
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img
								src={card.image}
								alt={card.copy.name}
								width={360}
								height={620}
								className={`${styles.plateImg} pixelated`}
							/>
						</div>

						<dl className={styles.specsList}>
							<div className={styles.specItem}>
								<dt className="mono" style={{color: 'var(--muted)'}}>
									{t('suitLabel')}
								</dt>
								<dd>{SUIT_LABELS[locale][card.suit]}</dd>
							</div>
							<div className={styles.specItem}>
								<dt className="mono" style={{color: 'var(--muted)'}}>
									{t('elementLabel')}
								</dt>
								<dd>{ELEMENT_LABELS[locale][card.element]}</dd>
							</div>
							<div className={styles.specItem}>
								<dt className="mono" style={{color: 'var(--muted)'}}>
									{t('astrologyLabel')}
								</dt>
								<dd>{card.astrology}</dd>
							</div>
							<div className={styles.specItem}>
								<dt className="mono" style={{color: 'var(--muted)'}}>
									{t('polarityLabel')}
								</dt>
								<dd>{polarityText}</dd>
							</div>
						</dl>
					</div>

					<div className={styles.contentCol}>
						<header>
							<span className="eyebrow">
								{card.roman} ·{' '}
								{card.arcana === 'major' ? t('majorArcana') : t('minorArcana')}
							</span>
							<h1
								style={{fontSize: 'var(--text-3xl)', marginBlock: '0.35rem 0.4rem'}}
							>
								{card.copy.name}
							</h1>
							<p
								className="oracle-voice"
								style={{fontStyle: 'italic', color: 'var(--fg-dim)'}}
							>
								{card.copy.epithet}
							</p>
						</header>

						<div>
							<h2
								className="mono"
								style={{marginBottom: '0.5rem', color: 'var(--muted)'}}
							>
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
							<div className="panel">
								<h2
									className="mono"
									style={{marginBottom: '0.6rem', color: 'var(--accent-text)'}}
								>
									{t('uprightTitle')}
								</h2>
								<p>{card.copy.upright}</p>
							</div>
							<div className="panel">
								<h2
									className="mono"
									style={{marginBottom: '0.6rem', color: 'var(--accent-text)'}}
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
							<h2
								className="mono"
								style={{marginBottom: '0.5rem', color: 'var(--accent-text)'}}
							>
								✦ {t('counselTitle')}
							</h2>
							<p className="oracle-voice">{card.copy.counsel}</p>
						</div>

						<div>
							<Link
								href={`/?spread=daily&card=${card.slug}`}
								className="btn btn-gold"
							>
								<span aria-hidden="true">✦</span>
								<span>{t('askWithCardCta')}</span>
							</Link>
						</div>
					</div>
				</div>

				<nav className={styles.pager} aria-label="Arcana pagination">
					<Link href={`/deck/${prev.slug}`} className="btn">
						← {t('prevLabel')}: {prev.roman} · {prev.copy.name}
					</Link>
					<Link href={`/deck/${next.slug}`} className="btn">
						{t('nextLabel')}: {next.roman} · {next.copy.name} →
					</Link>
				</nav>
			</div>
		</section>
	);
}
