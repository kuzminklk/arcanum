import type {Metadata} from 'next';
import {hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {routing, type Locale} from '@/i18n/routing';
import {GrimoireJournal} from '@/components/grimoire/GrimoireJournal';
import {PixelType} from '@/components/brand/PixelType';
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
				<header style={{marginBottom: '2.25rem'}}>
					<span className="eyebrow">☽ {t('eyebrow')}</span>
					<div style={{marginBlock: '0.5rem 0.75rem'}}>
						<PixelType name="page.grimoire" locale={locale} text={t('title')} as="h1" />
					</div>
					<p style={{fontSize: 'var(--text-base)', color: 'var(--fg-dim)'}}>
						{t('intro')}
					</p>
				</header>

				<GrimoireJournal locale={locale} />
			</div>
		</section>
	);
}
