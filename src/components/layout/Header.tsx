'use client';

import type {ReactNode} from 'react';
import {useTranslations} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {AlchemicalMark} from '@/components/brand/Sigils';
import {
	PixelBookIcon,
	PixelCodexIcon,
	PixelMoonIcon,
	PixelScrollIcon,
	PixelSparkIcon,
} from '@/components/brand/PixelIcons';
import {MusicPlayer} from '@/components/audio/MusicPlayer';
import {PreferencesControls} from '@/components/layout/PreferencesControls';
import {SITE} from '@/lib/site';
import {triggerHaptic} from '@/lib/telegram';
import styles from './Header.module.css';

interface HeaderProps {
	locale: Locale;
	lunarSummary: string;
}

export function Header({locale, lunarSummary}: HeaderProps) {
	const t = useTranslations('nav');
	const pathname = usePathname();

	const navItems: Array<{
		href: string;
		label: string;
		icon: ReactNode;
		match: (p: string) => boolean;
	}> = [
		{
			href: '/',
			label: t('altar'),
			icon: <PixelSparkIcon size={16} />,
			match: (p) => p === '/',
		},
		{
			href: '/deck',
			label: t('deck'),
			icon: <PixelCodexIcon size={16} />,
			match: (p) => p === '/deck' || p.startsWith('/deck/'),
		},
		{
			href: '/grimoire',
			label: t('grimoire'),
			icon: <PixelBookIcon size={16} />,
			match: (p) => p === '/grimoire',
		},
		{
			href: '/credits',
			label: t('credits'),
			icon: <PixelScrollIcon size={16} />,
			match: (p) => p === '/credits',
		},
	];

	return (
		<>
			<header className={styles.header} id="top">
				<div className={`container ${styles.inner}`}>
					<Link href="/" className={styles.brand}>
						<AlchemicalMark size={28} />
						<span className={styles.brandText}>
							<span className={styles.brandTitle}>{SITE.brand[locale]}</span>
							<span className={styles.lunarReadout}>
								<PixelMoonIcon size={11} />
								<span>{lunarSummary}</span>
							</span>
						</span>
					</Link>

					<nav className={styles.navDesktop} aria-label="Primary">
						{navItems.map((item) => {
							const active = item.match(pathname);
							return (
								<Link
									key={item.href}
									href={item.href}
									className={`${styles.navLink} ${active ? styles.navLinkActive : ''}`}
									aria-current={active ? 'page' : undefined}
								>
									{item.label}
								</Link>
							);
						})}
					</nav>

					<div className={styles.controlsDesktop}>
						<MusicPlayer variant="header" />
						<PreferencesControls locale={locale} variant="header" />
					</div>
					<div className={styles.controlsMobile}>
						<MusicPlayer variant="compact" />
						<PreferencesControls locale={locale} variant="compact" />
					</div>
				</div>
			</header>

			{/* Compact top utility bar displayed exclusively inside Telegram Mini App */}
			<div className={styles.tgUtilityBar}>
				<div className={`container ${styles.tgUtilityInner}`}>
					<span className={styles.tgLunar}>
						<PixelMoonIcon size={12} />
						<span className={styles.tgLunarText}>{lunarSummary}</span>
					</span>
					<div className={styles.tgControls}>
						<MusicPlayer variant="compact" />
						<PreferencesControls locale={locale} variant="compact" />
					</div>
				</div>
			</div>

			<nav className={styles.mobileDock} aria-label="Mobile navigation">
				{navItems.map((item) => {
					const active = item.match(pathname);
					return (
						<Link
							key={item.href}
							href={item.href}
							onClick={() => triggerHaptic({type: 'selection'})}
							className={`${styles.dockLink} ${active ? styles.dockLinkActive : ''}`}
							aria-current={active ? 'page' : undefined}
						>
							<span className={styles.dockGlyph} aria-hidden="true">
								{item.icon}
							</span>
							<span>{item.label}</span>
						</Link>
					);
				})}
			</nav>
		</>
	);
}
