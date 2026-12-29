import type {Metadata} from 'next';
import {hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {routing, type Locale} from '@/i18n/routing';
import {getDeck} from '@/content/tarot';
import {DeckBrowser} from '@/components/deck/DeckBrowser';
import {PixelType} from '@/components/brand/PixelType';
import {pageMetadata} from '@/lib/seo';

type DeckPageProps = {
	params: Promise<{locale: string}>;
};

export async function generateMetadata({params}: DeckPageProps): Promise<Metadata> {
	const {locale: requested} = await params;
	const locale: Locale = hasLocale(routing.locales, requested)
		? requested
		: routing.defaultLocale;
	const t = await getTranslations({locale, namespace: 'meta'});
	return pageMetadata({
		locale,
		pathname: '/deck',
		title: t('deckTitle'),
		description: t('deckDescription'),
		ogAlt: t('ogAlt'),
	});
}

export default async function DeckPage({params}: DeckPageProps) {
	const {locale: requested} = await params;
	const locale: Locale = hasLocale(routing.locales, requested)
		? requested
		: routing.defaultLocale;
	setRequestLocale(locale);

	const t = await getTranslations({locale, namespace: 'deckPage'});
	const cards = getDeck(locale);

	return (
		<section className="section">
			<div className="container">
				<header style={{maxWidth: '48rem', marginBottom: '2.25rem'}}>
					<span className="eyebrow">◈ {t('eyebrow')}</span>
					<div style={{marginBlock: '0.5rem 0.75rem'}}>
						<PixelType name="page.deck" locale={locale} text={t('title')} as="h1" />
					</div>
					<p style={{fontSize: 'var(--text-base)', color: 'var(--fg-dim)'}}>
						{t('intro')}
					</p>
				</header>

				<DeckBrowser cards={cards} locale={locale} />
			</div>
		</section>
	);
}
