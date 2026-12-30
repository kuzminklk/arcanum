'use client';

import {useEffect, useId, useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import {localeNames, locales, type Locale} from '@/i18n/routing';
import {
	PixelArrowIcon,
	PixelGlobeIcon,
	PixelMoonIcon,
	PixelSparkIcon,
	PixelSunIcon,
} from '@/components/brand/PixelIcons';
import {useTelegram} from '@/components/telegram/TelegramProvider';
import {triggerHaptic} from '@/lib/telegram';
import styles from './PreferencesControls.module.css';

interface PreferencesControlsProps {
	locale: Locale;
	variant?: 'header' | 'compact' | 'footer';
}

export function PreferencesControls({locale, variant = 'header'}: PreferencesControlsProps) {
	const t = useTranslations('nav');
	const pathname = usePathname();
	const {theme, toggleTheme} = useTelegram();
	const [menuOpen, setMenuOpen] = useState(false);
	const menuId = useId();
	const containerRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		if (!menuOpen) return;

		const handlePointerDown = (event: PointerEvent) => {
			if (!containerRef.current?.contains(event.target as Node)) {
				setMenuOpen(false);
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				setMenuOpen(false);
				triggerRef.current?.focus();
			}
		};

		document.addEventListener('pointerdown', handlePointerDown);
		document.addEventListener('keydown', handleKeyDown);
		return () => {
			document.removeEventListener('pointerdown', handlePointerDown);
			document.removeEventListener('keydown', handleKeyDown);
		};
	}, [menuOpen]);

	const visibleThemeText = theme === 'dark' ? t('themeDark') : t('themeLight');
	const themeActionText = theme === 'dark' ? t('switchToLight') : t('switchToDark');
	const currentLocaleName = localeNames[locale].native;
	const isCompact = variant === 'compact';

	return (
		<div
			className={`${styles.controls} ${
				variant === 'footer'
					? styles.controlsFooter
					: isCompact
						? styles.controlsCompact
						: styles.controlsHeader
			}`}
		>
			<div ref={containerRef} className={styles.localeDropdown}>
				<button
					ref={triggerRef}
					type="button"
					className={styles.localeTrigger}
					aria-expanded={menuOpen}
					aria-controls={menuId}
					aria-label={`${t('languageLabel')}: ${currentLocaleName}`}
					onClick={() => {
						triggerHaptic({type: 'selection'});
						setMenuOpen((prev) => !prev);
					}}
				>
					<span className={styles.localeGlobe} aria-hidden="true">
						<PixelGlobeIcon size={13} />
					</span>
					<span lang={locale}>
						{isCompact ? localeNames[locale].short : currentLocaleName}
					</span>
					<span
						className={`${styles.chevron} ${menuOpen ? styles.chevronOpen : ''}`}
						aria-hidden="true"
					>
						<PixelArrowIcon direction="down" size={11} />
					</span>
				</button>

				{menuOpen && (
					<ul
						id={menuId}
						className={`${styles.localeMenu} ${variant === 'footer' ? styles.localeMenuUp : styles.localeMenuDown}`}
						aria-label={t('languageLabel')}
					>
						{locales.map((candidate) => {
							const active = candidate === locale;
							return (
								<li key={candidate}>
									<Link
										href={pathname}
										locale={candidate}
										scroll={false}
										lang={candidate}
										aria-current={active ? 'true' : undefined}
										className={`${styles.localeOption} ${active ? styles.localeOptionActive : ''}`}
										onClick={() => {
											triggerHaptic({type: 'selection'});
											setMenuOpen(false);
										}}
									>
										<span>{localeNames[candidate].native}</span>
										{active && (
											<span className={styles.activeMark} aria-hidden="true">
												<PixelSparkIcon size={12} />
											</span>
										)}
									</Link>
								</li>
							);
						})}
					</ul>
				)}
			</div>

			<button
				type="button"
				onClick={toggleTheme}
				className={styles.themeBtn}
				aria-pressed={theme === 'light'}
				aria-label={`${visibleThemeText} — ${themeActionText}`}
				title={themeActionText}
			>
				<span className={styles.themeIcon} aria-hidden="true">
					{theme === 'dark' ? <PixelMoonIcon size={14} /> : <PixelSunIcon size={14} />}
				</span>
				<span className={isCompact ? styles.compactThemeText : undefined}>
					{visibleThemeText}
				</span>
			</button>
		</div>
	);
}
