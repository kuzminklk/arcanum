'use client';

import {useTranslations} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {AlchemicalMark} from '@/components/brand/Sigils';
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

	const navItems = [
		{href: '/', label: t('altar'), glyph: '✦', match: (p: string) => p === '/'},
		{
			href: '/deck',
			label: t('deck'),
			glyph: '◈',
			match: (p: string) => p === '/deck' || p.startsWith('/deck/'),
		},
		{
			href: '/grimoire',
			label: t('grimoire'),
			glyph: '☽',
			match: (p: string) => p === '/grimoire',
		},
		{href: '/credits', label: t('credits'), glyph: '§', match: (p: string) => p === '/credits'},
	];

	return (
		<>
			<header className={styles.header} id="top">
				<div className={`container ${styles.inner}`}>
					<Link href="/" className={styles.brand}>
						<AlchemicalMark size={26} />
						<span className={styles.brandText}>
							<span className={styles.brandTitle}>{SITE.brand[locale]}</span>
							<span className={styles.lunarReadout}>{lunarSummary}</span>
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

					<div className={styles.controlsWrap}>
						<PreferencesControls locale={locale} variant="header" />
					</div>
				</div>
			</header>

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
								{item.glyph}
							</span>
							<span>{item.label}</span>
						</Link>
					);
				})}
			</nav>
		</>
	);
}
