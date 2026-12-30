import type {Metadata} from 'next';
import {hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {routing, type Locale} from '@/i18n/routing';
import {SUIT_LABELS, getCardBySlug} from '@/content/tarot';
import {RitualAltar} from '@/components/altar/RitualAltar';
import {PixelType} from '@/components/brand/PixelType';
import {PixelCodexIcon, PixelDiagonalArrowIcon} from '@/components/brand/PixelIcons';
import {CardPlate} from '@/components/ui/CardPlate';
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

	const featuredSlugs = tHome.raw('featuredSlugs') as string[];
	const featuredCards = featuredSlugs
		.map((slug) => getCardBySlug(slug, locale))
		.filter((c): c is NonNullable<typeof c> => Boolean(c));

	const pillars = tHome.raw('oraclePillars') as Array<{title: string; body: string}>;
	const pillarAccents = ['var(--accent-text)', 'var(--purple-text)', 'var(--accent-text)'];

	return (
		<>
			<RitualAltar
				locale={locale}
				initialSpread={query.spread}
				initialCardSlug={query.card}
			/>

			<section className="section section-contrast" aria-labelledby="featured-heading">
				<div className="container">
					<div className={styles.sectionMasthead}>
						<div className={styles.headingBlock}>
							<div className={styles.indexRow}>
								<span className={styles.indexNum}>[{tHome('featuredNumber')}]</span>
								<span className="tag tag-purple">
									<PixelCodexIcon size={12} />
									<span>{tHome('featuredStats')}</span>
								</span>
							</div>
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
							<PixelDiagonalArrowIcon size={12} />
						</Link>
					</div>

					<div className={styles.featuredGrid}>
						{featuredCards.map((card) => (
							<CardPlate
								key={card.slug}
								href={`/deck/${card.slug}`}
								image={card.image}
								roman={card.roman}
								name={card.copy.name}
								suitLabel={SUIT_LABELS[locale][card.suit]}
								variant="compact"
							/>
						))}
					</div>
				</div>
			</section>

			<section className="section" aria-labelledby="oracle-about-heading">
				<div className="container">
					{/* NOCTRA-inspired Observatory Manifesto statement */}
					<div className={styles.manifestoBand}>
						<div className={styles.manifestoMeta}>
							<span className={styles.indexNum}>[{tHome('oracleNumber')}]</span>
							<PixelType
								name="home.oracle"
								locale={locale}
								text={tHome('oracleTitle')}
								as="h2"
								id="oracle-about-heading"
								className={styles.sectionTitle}
							/>
						</div>
						<p className={styles.manifestoLead}>{tHome('oracleLead')}</p>
					</div>

					<div className={styles.oracleGrid}>
						<div className={`${styles.oraclePlateWrap} plate-ticks`}>
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img
								src="/brand/magician-card.webp?v=7"
								alt=""
								width={480}
								height={640}
								loading="lazy"
								className={`${styles.oraclePlate} pixelated`}
							/>
						</div>

						<div className={styles.oracleCopy}>
							<p className={styles.oracleBody}>{tHome('oracleBody')}</p>

							<ol className="ledger-list">
								{pillars.map((pillar, idx) => (
									<li key={pillar.title} className="ledger-row">
										<span
											className="ledger-index"
											style={{
												color: pillarAccents[idx % pillarAccents.length],
											}}
										>
											[0{idx + 1}]
										</span>
										<div className="ledger-body">
											<h3 className="ledger-title">{pillar.title}</h3>
											<p className="ledger-copy">{pillar.body}</p>
										</div>
									</li>
								))}
							</ol>

							<p className={styles.disclaimer}>{tHome('disclaimer')}</p>
						</div>
					</div>
				</div>
			</section>
		</>
	);
}
