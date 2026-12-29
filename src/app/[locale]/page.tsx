import type {Metadata} from 'next';
import {hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {routing, type Locale} from '@/i18n/routing';
import {getCardBySlug, getSpreads} from '@/content/tarot';
import {RitualAltar} from '@/components/altar/RitualAltar';
import {PixelType} from '@/components/brand/PixelType';
import {SpreadPixelIcon} from '@/components/brand/Sigils';
import {getLunarTelemetry} from '@/lib/lunar';
import {pageMetadata} from '@/lib/seo';
import styles from './home.module.css';

type HomePageProps = {
	params: Promise<{locale: string}>;
	searchParams: Promise<{spread?: string; card?: string}>;
};

export async function generateMetadata({params}: Pick<HomePageProps, 'params'>): Promise<Metadata> {
	const {locale: requested} = await params;
	const locale: Locale = hasLocale(routing.locales, requested)
		? requested
		: routing.defaultLocale;
	const t = await getTranslations({locale, namespace: 'meta'});
	return pageMetadata({
		locale,
		pathname: '/',
		title: t('homeTitle'),
		description: t('homeDescription'),
		ogAlt: t('ogAlt'),
	});
}

export default async function HomePage({params, searchParams}: HomePageProps) {
	const {locale: requested} = await params;
	const locale: Locale = hasLocale(routing.locales, requested)
		? requested
		: routing.defaultLocale;
	setRequestLocale(locale);

	const query = await searchParams;
	const tHome = await getTranslations({locale, namespace: 'home'});
	const spreads = getSpreads(locale);
	const lunar = getLunarTelemetry(new Date(), locale);
	const lunarSummary = `${lunar.glyph} ${lunar.label} · ${lunar.illumination}%`;

	const featuredSlugs = tHome.raw('featuredSlugs') as string[];
	const featuredCards = featuredSlugs
		.map((slug) => getCardBySlug(slug, locale))
		.filter((c): c is NonNullable<typeof c> => Boolean(c));

	const pillars = tHome.raw('oraclePillars') as Array<{title: string; body: string}>;
	const pillarAccents = ['var(--accent-text)', 'var(--azure-text)', 'var(--sage-text)'];

	return (
		<>
			<RitualAltar
				locale={locale}
				lunarSummary={lunarSummary}
				initialSpread={query.spread}
				initialCardSlug={query.card}
			/>

			<section className="section on-paper" aria-labelledby="rituals-heading">
				<div className="container">
					<div className={styles.sectionMasthead}>
						<div className={styles.headingBlock}>
							<span className={styles.indexNum}>[{tHome('ritualsNumber')}]</span>
							<PixelType
								name="home.rituals"
								locale={locale}
								text={tHome('ritualsTitle')}
								as="h2"
								id="rituals-heading"
								className={styles.sectionTitle}
							/>
							<p className={styles.sectionIntro}>{tHome('ritualsIntro')}</p>
						</div>
					</div>

					<div className={styles.ritualsGrid}>
						{spreads.map((sp) => (
							<Link
								key={sp.id}
								href={`/?spread=${sp.id}`}
								className={styles.ritualCard}
							>
								<div className={styles.ritualIconRow}>
									<SpreadPixelIcon spreadId={sp.id} size={26} />
									<span className="coord">
										[{sp.numeral} · {sp.cardCount}]
									</span>
								</div>
								<div className={styles.ritualRule} />
								<h3 className={styles.ritualName}>{sp.title}</h3>
								<p className={styles.ritualDesc}>{sp.description}</p>
								<span className={styles.ritualArrow} aria-hidden="true">
									[↗]
								</span>
							</Link>
						))}
					</div>
				</div>
			</section>

			<section className="section" aria-labelledby="featured-heading">
				<div className="container">
					<div className={styles.sectionMasthead}>
						<div className={styles.headingBlock}>
							<span className={styles.indexNum}>[{tHome('featuredNumber')}]</span>
							<PixelType
								name="home.featured"
								locale={locale}
								text={tHome('featuredTitle')}
								as="h2"
								id="featured-heading"
								className={styles.sectionTitle}
							/>
							<p className={styles.sectionIntro}>{tHome('featuredIntro')}</p>
						</div>
						<Link href="/deck" className="btn btn-gold">
							<span>{tHome('featuredCta')}</span>
							<span aria-hidden="true">[↗]</span>
						</Link>
					</div>

					<div className={styles.featuredGrid}>
						{featuredCards.map((card) => (
							<Link
								key={card.slug}
								href={`/deck/${card.slug}`}
								className={`${styles.featuredCard} plate-ticks`}
							>
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={card.image}
									alt=""
									width={360}
									height={620}
									loading="lazy"
									className={`${styles.featuredArt} pixelated`}
								/>
								<div className={styles.featuredCaption}>
									<span className="mono" style={{color: 'var(--accent-text)'}}>
										{card.roman}
									</span>
									<h3 className={styles.featuredTitle}>{card.copy.name}</h3>
								</div>
							</Link>
						))}
					</div>
				</div>
			</section>

			<section className="section on-paper" aria-labelledby="oracle-about-heading">
				<div className="container">
					<div className={styles.oracleGrid}>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src="/brand/wizard-aurelius.webp"
							alt=""
							width={480}
							height={480}
							loading="lazy"
							className={`${styles.oraclePlate} pixelated`}
						/>

						<div>
							<span className={styles.indexNum}>[{tHome('oracleNumber')}]</span>
							<div style={{marginBlock: '0.45rem 0.9rem'}}>
								<PixelType
									name="home.oracle"
									locale={locale}
									text={tHome('oracleTitle')}
									as="h2"
									id="oracle-about-heading"
									className={styles.sectionTitle}
								/>
							</div>
							<p className="oracle-voice" style={{marginBottom: '0.85rem'}}>
								{tHome('oracleLead')}
							</p>
							<p style={{color: 'var(--fg-dim)'}}>{tHome('oracleBody')}</p>

							<div className={styles.pillarsGrid}>
								{pillars.map((pillar, idx) => (
									<div key={pillar.title} className="panel">
										<span
											className="coord"
											style={{
												color: pillarAccents[idx % pillarAccents.length],
												display: 'block',
												marginBottom: '0.35rem',
											}}
										>
											[0{idx + 1}]
										</span>
										<h3 style={{fontSize: '1.15rem', marginBottom: '0.4rem'}}>
											{pillar.title}
										</h3>
										<p
											style={{
												fontSize: 'var(--text-sm)',
												color: 'var(--fg-dim)',
											}}
										>
											{pillar.body}
										</p>
									</div>
								))}
							</div>

							<p className={styles.disclaimer}>{tHome('disclaimer')}</p>
						</div>
					</div>
				</div>
			</section>
		</>
	);
}
