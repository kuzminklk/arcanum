import type {Metadata} from 'next';
import {hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {PixelArrowIcon, PixelScrollIcon} from '@/components/brand/PixelIcons';
import {PageHeader} from '@/components/ui/PageHeader';
import {routing, type Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';

type PrivacyPageProps = {
	params: Promise<{locale: string}>;
};

export async function generateMetadata({params}: PrivacyPageProps): Promise<Metadata> {
	const {locale: requested} = await params;
	const locale: Locale = hasLocale(routing.locales, requested)
		? requested
		: routing.defaultLocale;
	const t = await getTranslations({locale, namespace: 'meta'});
	return pageMetadata({
		locale,
		pathname: '/privacy',
		title: t('privacyTitle'),
		description: t('privacyDescription'),
		ogAlt: t('ogAlt'),
	});
}

export default async function PrivacyPage({params}: PrivacyPageProps) {
	const {locale: requested} = await params;
	const locale: Locale = hasLocale(routing.locales, requested)
		? requested
		: routing.defaultLocale;
	setRequestLocale(locale);

	const t = await getTranslations({locale, namespace: 'privacyPage'});
	const sections = t.raw('sections') as Array<{number: string; title: string; body: string}>;

	return (
		<section className="section">
			<div className="container-narrow">
				<PageHeader
					locale={locale}
					backHref="/"
					backLabel={t('backHome')}
					eyebrow={
						<>
							<PixelScrollIcon size={14} />
							<span>
								{t('eyebrow')} · {t('updated')}
							</span>
						</>
					}
					title={t('title')}
					typeName="page.privacy"
					intro={t('intro')}
				/>

				<ol className="ledger-list">
					{sections.map((sec) => (
						<li key={sec.number} className="ledger-row">
							<span className="ledger-index">[{sec.number}]</span>
							<div className="ledger-body">
								<h2 className="ledger-title">{sec.title}</h2>
								<p className="ledger-copy">{sec.body}</p>
							</div>
						</li>
					))}
				</ol>

				<div style={{marginTop: '2.5rem'}}>
					<Link href="/" className="link-underline">
						<PixelArrowIcon direction="left" size={13} />
						<span>{t('backHome')}</span>
					</Link>
				</div>
			</div>
		</section>
	);
}
