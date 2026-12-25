import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';

export default function LocaleNotFound() {
	const t = useTranslations('notFound');

	return (
		<section className="section">
			<div className="container-narrow" style={{textAlign: 'center', paddingBlock: '3rem'}}>
				<span className="eyebrow">{t('code')}</span>
				<h1 style={{fontSize: 'var(--text-3xl)', marginBlock: '0.6rem 0.85rem'}}>
					{t('title')}
				</h1>
				<p style={{color: 'var(--fg-dim)', maxWidth: '42ch', marginInline: 'auto'}}>
					{t('body')}
				</p>
				<div style={{marginTop: '1.75rem'}}>
					<Link href="/" className="btn btn-gold">
						{t('cta')}
					</Link>
				</div>
			</div>
		</section>
	);
}
