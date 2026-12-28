'use client';

import {useTranslations} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import {localeNames, locales, type Locale} from '@/i18n/routing';
import {useTelegram} from '@/components/telegram/TelegramProvider';
import {triggerHaptic} from '@/lib/telegram';
import styles from './PreferencesControls.module.css';

interface PreferencesControlsProps {
	locale: Locale;
	variant?: 'header' | 'footer';
}

export function PreferencesControls({locale, variant = 'header'}: PreferencesControlsProps) {
	const t = useTranslations('nav');
	const pathname = usePathname();
	const {theme, toggleTheme} = useTelegram();

	const visibleThemeText = theme === 'dark' ? t('themeDark') : t('themeLight');
	const themeActionText = theme === 'dark' ? t('switchToLight') : t('switchToDark');

	return (
		<div
			className={`${styles.controls} ${variant === 'footer' ? styles.controlsFooter : styles.controlsHeader}`}
		>
			<div className={styles.locales} role="group" aria-label={t('languageLabel')}>
				{locales.map((candidate) => {
					const active = candidate === locale;
					return (
						<Link
							key={candidate}
							href={pathname}
							locale={candidate}
							scroll={false}
							onClick={() => triggerHaptic({type: 'selection'})}
							className={`${styles.localeLink} ${active ? styles.localeActive : ''}`}
							aria-current={active ? 'true' : undefined}
							lang={candidate}
						>
							{localeNames[candidate].short}
						</Link>
					);
				})}
			</div>

			<button
				type="button"
				onClick={toggleTheme}
				className={styles.themeBtn}
				aria-pressed={theme === 'light'}
				aria-label={`${visibleThemeText} — ${themeActionText}`}
				title={themeActionText}
			>
				<span aria-hidden="true">{theme === 'dark' ? '☾' : '☼'}</span>
				<span>{visibleThemeText}</span>
			</button>
		</div>
	);
}
