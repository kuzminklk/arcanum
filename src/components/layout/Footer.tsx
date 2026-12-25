import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {AlchemicalMark} from '@/components/brand/Sigils';
import {SITE} from '@/lib/site';
import styles from './Footer.module.css';

export function Footer({locale}: {locale: Locale}) {
	const t = useTranslations('footer');

	return (
		<footer className={styles.footer}>
			<div className={`container ${styles.grid}`}>
				<div className={styles.brandCol}>
					<div className={styles.brandRow}>
						<AlchemicalMark size={20} />
						<span>{SITE.brand[locale]}</span>
					</div>
					<p className={styles.tagline}>{t('tagline')}</p>
					<p className={styles.attribution}>{t('attribution')}</p>
				</div>

				<div className={styles.linksCol}>
					<div className={styles.linksRow}>
						<Link href="/credits" className="link-underline">
							{t('creditsLink')}
						</Link>
						<Link href="/privacy" className="link-underline">
							{t('privacyLink')}
						</Link>
						<a
							href={SITE.studioUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="link-underline"
						>
							{t('studioLabel')}
						</a>
						<a
							href={SITE.telegramChannelUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="link-underline"
						>
							{t('channelLabel')}
						</a>
					</div>
					<div className={styles.metaRow}>
						<span>{t('locationLabel')}</span>
						<span>·</span>
						<span>{SITE.coordinates}</span>
						<span>·</span>
						<a href={`mailto:${SITE.email}`}>{SITE.email}</a>
					</div>
				</div>
			</div>
		</footer>
	);
}
