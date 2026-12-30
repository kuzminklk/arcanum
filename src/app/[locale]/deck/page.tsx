import type {Metadata} from 'next';
import {hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {routing, type Locale} from '@/i18n/routing';
import {getDeck} from '@/content/tarot';
import {DeckBrowser} from '@/components/deck/DeckBrowser';
import {PixelCodexIcon} from '@/components/brand/PixelIcons';
import {PageHeader} from '@/components/ui/PageHeader';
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
				<PageHeader
					locale={locale}
					eyebrow={
						<>
							<PixelCodexIcon size={14} />
							<span>{t('eyebrow')}</span>
						</>
					}
					title={t('title')}
					typeName="page.deck"
					intro={t('intro')}
				/>

				<DeckBrowser cards={cards} locale={locale} />
			</div>
		</section>
	);
}
