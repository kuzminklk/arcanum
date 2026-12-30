import type {Metadata} from 'next';
import {hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {Link} from '@/i18n/navigation';
import {routing, type Locale} from '@/i18n/routing';
import {CARD_SLUGS, getAdjacentCards, getCardBySlug} from '@/content/tarot';
import {CardDetailInteractive} from '@/components/deck/CardDetailInteractive';
import {PixelArrowIcon} from '@/components/brand/PixelIcons';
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

	return (
		<section className="section">
			<div className="container">
				<div className={styles.backRow}>
					<Link href="/deck" className="link-underline">
						<PixelArrowIcon direction="left" size={13} />
						<span>{t('backToDeck')}</span>
					</Link>
				</div>

				<CardDetailInteractive locale={locale} card={card} />

				<nav className={styles.pager} aria-label="Arcana pagination">
					<Link href={`/deck/${prev.slug}`} className="btn">
						<PixelArrowIcon direction="left" size={13} />
						<span>
							{t('prevLabel')}: {prev.roman} · {prev.copy.name}
						</span>
					</Link>
					<Link href={`/deck/${next.slug}`} className="btn">
						<span>
							{t('nextLabel')}: {next.roman} · {next.copy.name}
						</span>
						<PixelArrowIcon direction="right" size={13} />
					</Link>
				</nav>
			</div>
		</section>
	);
}
