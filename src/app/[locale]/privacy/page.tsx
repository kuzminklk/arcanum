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

				<div style={{display: 'flex', flexDirection: 'column', gap: '1.25rem'}}>
					{sections.map((sec) => (
						<article key={sec.number} className="panel">
							<span className="mono" style={{color: 'var(--accent-text)'}}>
								[{sec.number}]
							</span>
							<h2 style={{fontSize: '1.3rem', marginBlock: '0.3rem 0.55rem'}}>
								{sec.title}
							</h2>
							<p style={{color: 'var(--fg-dim)'}}>{sec.body}</p>
						</article>
					))}
				</div>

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
