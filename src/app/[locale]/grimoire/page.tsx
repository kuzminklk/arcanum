import type {Metadata} from 'next';
import {hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {routing, type Locale} from '@/i18n/routing';
import {GrimoireJournal} from '@/components/grimoire/GrimoireJournal';
import {PixelBookIcon} from '@/components/brand/PixelIcons';
import {PageHeader} from '@/components/ui/PageHeader';
import {pageMetadata} from '@/lib/seo';

type GrimoirePageProps = {
	params: Promise<{locale: string}>;
};

export async function generateMetadata({params}: GrimoirePageProps): Promise<Metadata> {
	const {locale: requested} = await params;
	const locale: Locale = hasLocale(routing.locales, requested)
		? requested
		: routing.defaultLocale;
	const t = await getTranslations({locale, namespace: 'meta'});
	return pageMetadata({
		locale,
		pathname: '/grimoire',
		title: t('grimoireTitle'),
		description: t('grimoireDescription'),
		ogAlt: t('ogAlt'),
	});
}

export default async function GrimoirePage({params}: GrimoirePageProps) {
	const {locale: requested} = await params;
	const locale: Locale = hasLocale(routing.locales, requested)
		? requested
		: routing.defaultLocale;
	setRequestLocale(locale);

	const t = await getTranslations({locale, namespace: 'grimoirePage'});

	return (
		<section className="section">
			<div className="container-narrow">
				<PageHeader
					locale={locale}
					eyebrow={
						<>
							<PixelBookIcon size={14} />
							<span>{t('eyebrow')}</span>
						</>
					}
					title={t('title')}
					typeName="page.grimoire"
					intro={t('intro')}
				/>

				<GrimoireJournal locale={locale} />
			</div>
		</section>
	);
}
