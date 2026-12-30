import {hasLocale, useLocale, useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {routing, type Locale} from '@/i18n/routing';
import {PixelCodexIcon, PixelSparkIcon} from '@/components/brand/PixelIcons';
import {PageHeader} from '@/components/ui/PageHeader';

export default function LocaleNotFound() {
	const t = useTranslations('notFound');
	const rawLocale = useLocale();
	const locale: Locale = hasLocale(routing.locales, rawLocale)
		? rawLocale
		: routing.defaultLocale;

	return (
		<section className="section">
			<div className="container-narrow" style={{paddingBlock: '2rem'}}>
				<PageHeader
					locale={locale}
					eyebrow={t('code')}
					title={t('title')}
					typeName="page.notFound"
					intro={t('body')}
					centered
				/>

				<div
					style={{
						display: 'flex',
						flexWrap: 'wrap',
						justifyContent: 'center',
						gap: '0.75rem',
					}}
				>
					<Link href="/" className="btn btn-gold">
						<PixelSparkIcon size={15} />
						<span>{t('cta')}</span>
					</Link>
					<Link href="/deck" className="btn btn-purple">
						<PixelCodexIcon size={15} />
						<span>{t('deckCta')}</span>
					</Link>
				</div>
			</div>
		</section>
	);
}
