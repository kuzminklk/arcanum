import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {AlchemicalMark} from '@/components/brand/Sigils';
import {PixelDiagonalArrowIcon} from '@/components/brand/PixelIcons';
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

				{/* NOCTRA-inspired 3-column architectural observatory footer */}
				<div className={styles.grid}>
					<div className={styles.brandCol}>
						<div className={styles.brandRow}>
							<AlchemicalMark size={20} />
							<span>{SITE.brand[locale]}</span>
						</div>
						<p className={styles.tagline}>{t('tagline')}</p>
						<p className={styles.attribution}>{t('attribution')}</p>
					</div>

					<div className={styles.linksGroup}>
						<div className={styles.linkList}>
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
								<span>{t('studioLabel')}</span>
								<PixelDiagonalArrowIcon size={10} />
							</a>
						</div>
					</div>

					<div className={styles.linksGroup}>
						<div className={styles.linkList}>
							<a
								href={SITE.telegramBotUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="link-underline"
							>
								<span>{SITE.telegramBotTitle[locale]}</span>
								<PixelDiagonalArrowIcon size={10} />
							</a>
							<a
								href={SITE.aureliumBotUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="link-underline"
							>
								<span>{SITE.aureliumBotTitle[locale]}</span>
								<PixelDiagonalArrowIcon size={10} />
							</a>
							<a
								href={SITE.telegramChannelUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="link-underline"
							>
								<span>
									{t('channelLabel')}: {SITE.telegramChannelTitle[locale]}
								</span>
								<PixelDiagonalArrowIcon size={10} />
							</a>
							<a
								href={SITE.telegramGroupInviteUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="link-underline"
							>
								<span>
									{t('groupLabel')}: {SITE.telegramGroupTitle[locale]}
								</span>
								<PixelDiagonalArrowIcon size={10} />
							</a>
						</div>
					</div>
				</div>

				{/* NOCTRA-inspired 1px-ruled telemetry strip */}
				<div className={styles.telemetryStrip}>
					<span>{t('locationLabel')}</span>
					<span>{SITE.coordinates}</span>
					<a href={`mailto:${SITE.email}`}>{SITE.email}</a>
					<a href={SITE.founderTelegramUrl} target="_blank" rel="noopener noreferrer">
						{SITE.founderName[locale]}
					</a>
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
