import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {AlchemicalMark} from '@/components/brand/Sigils';
import {PixelType} from '@/components/brand/PixelType';
import {PreferencesControls} from '@/components/layout/PreferencesControls';
import {SITE} from '@/lib/site';
import styles from './Footer.module.css';

export function Footer({locale}: {locale: Locale}) {
	const t = useTranslations('footer');
	const tNav = useTranslations('nav');

	return (
		<footer className={styles.footer}>
			<div className={`container ${styles.stack}`}>
				<div className={styles.preferencesRow} aria-label={tNav('preferencesLabel')}>
					<PreferencesControls locale={locale} variant="footer" />
				</div>

				<div className={styles.grid}>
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
						</div>
						<div className={styles.linksRow}>
							<a
								href={SITE.telegramBotUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="link-underline"
							>
								{SITE.telegramBotTitle[locale]}
							</a>
							<a
								href={SITE.aureliumBotUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="link-underline"
							>
								{SITE.aureliumBotTitle[locale]}
							</a>
							<a
								href={SITE.telegramChannelUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="link-underline"
							>
								{t('channelLabel')}: {SITE.telegramChannelTitle[locale]}
							</a>
							<a
								href={SITE.telegramGroupInviteUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="link-underline"
							>
								{t('groupLabel')}: {SITE.telegramGroupTitle[locale]}
							</a>
						</div>
						<div className={styles.metaRow}>
							<span>{t('locationLabel')}</span>
							<span>·</span>
							<span>{SITE.coordinates}</span>
							<span>·</span>
							<a href={`mailto:${SITE.email}`}>{SITE.email}</a>
							<span>·</span>
							<a
								href={SITE.founderTelegramUrl}
								target="_blank"
								rel="noopener noreferrer"
							>
								{SITE.founderName[locale]}
							</a>
						</div>
					</div>
				</div>

				{/* NOCTRA-inspired monumental pixel-serif footer wordmark */}
				<div className={styles.wordmarkBand} aria-hidden="true">
					<PixelType
						name="footer.brand"
						locale={locale}
						text={SITE.brand[locale]}
						stretch
						className={styles.wordmark}
					/>
				</div>
			</div>
		</footer>
	);
}
