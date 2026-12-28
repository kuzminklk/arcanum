import type {Metadata, Viewport} from 'next';
import Script from 'next/script';
import {Cormorant_Garamond, Golos_Text, JetBrains_Mono, Prata} from 'next/font/google';
import {NextIntlClientProvider, hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing, type Locale} from '@/i18n/routing';
import {Header} from '@/components/layout/Header';
import {Footer} from '@/components/layout/Footer';
import {TelegramProvider} from '@/components/telegram/TelegramProvider';
import {getLunarTelemetry} from '@/lib/lunar';
import {SITE, getSiteUrl} from '@/lib/site';
import '../globals.css';

const prata = Prata({
	weight: '400',
	subsets: ['latin', 'cyrillic'],
	variable: '--font-prata',
	display: 'swap',
});

const cormorant = Cormorant_Garamond({
	weight: ['400', '500', '600'],
	style: ['normal', 'italic'],
	subsets: ['latin', 'cyrillic'],
	variable: '--font-cormorant',
	display: 'swap',
});

const golos = Golos_Text({
	weight: ['400', '500', '600'],
	subsets: ['latin', 'cyrillic'],
	variable: '--font-golos',
	display: 'swap',
});

const jetbrains = JetBrains_Mono({
	weight: ['400', '500'],
	subsets: ['latin', 'cyrillic'],
	variable: '--font-jetbrains',
	display: 'swap',
});

type LocaleLayoutProps = {
	children: React.ReactNode;
	params: Promise<{locale: string}>;
};

export function generateStaticParams() {
	return routing.locales.map((locale) => ({locale}));
}

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
	viewportFit: 'cover',
	themeColor: [
		{media: '(prefers-color-scheme: dark)', color: '#0b090e'},
		{media: '(prefers-color-scheme: light)', color: '#f4ecdd'},
	],
	colorScheme: 'dark light',
};

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('arcanum-theme');var t=(s==='light'||s==='dark')?s:'dark';document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}try{var w=window.Telegram&&window.Telegram.WebApp;var inTg=Boolean((w&&((w.initData&&w.initData.length>0)||(w.initDataUnsafe&&w.initDataUnsafe.user)))||/(^|[#&?])tgWebAppData=/.test(location.hash+location.search));if(inTg){document.documentElement.setAttribute('data-telegram','true');}else{document.documentElement.removeAttribute('data-telegram');}}catch(e){}})();`;

export async function generateMetadata({
	params,
}: Omit<LocaleLayoutProps, 'children'>): Promise<Metadata> {
	const {locale: requested} = await params;
	if (!hasLocale(routing.locales, requested)) return {};
	const locale = requested as Locale;
	const t = await getTranslations({locale, namespace: 'meta'});
	const baseUrl = getSiteUrl();

	return {
		metadataBase: new URL(baseUrl),
		title: {
			default: t('homeTitle'),
			template: `%s — ${t('siteName')}`,
		},
		description: t('homeDescription'),
		applicationName: t('siteName'),
		authors: [{name: 'Daniel Kuzmin', url: SITE.studioUrl}],
		creator: 'Digital Belarus',
		formatDetection: {telephone: false, address: false, email: false},
		icons: {
			icon: [
				{url: '/favicon.ico', sizes: 'any'},
				{url: '/brand/mark.svg', type: 'image/svg+xml'},
				{url: '/icon-512.png', sizes: '512x512', type: 'image/png'},
			],
			apple: [{url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png'}],
		},
	};
}

export default async function LocaleLayout({children, params}: LocaleLayoutProps) {
	const {locale: requested} = await params;
	if (!hasLocale(routing.locales, requested)) {
		notFound();
	}
	const locale = requested as Locale;
	setRequestLocale(locale);

	const tNav = await getTranslations({locale, namespace: 'nav'});
	const tMeta = await getTranslations({locale, namespace: 'meta'});
	const lunar = getLunarTelemetry(new Date(), locale);
	const lunarSummary = `${lunar.glyph} ${lunar.label} · ${lunar.illumination}%`;
	const baseUrl = getSiteUrl();

	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebApplication',
		name: tMeta('siteName'),
		url: `${baseUrl}/${locale}`,
		image: `${baseUrl}/og/${locale}.png`,
		description: tMeta('homeDescription'),
		applicationCategory: 'EntertainmentApplication',
		operatingSystem: 'All',
		inLanguage: ['ru', 'be', 'en'],
		author: {
			'@type': 'Organization',
			name: 'Digital Belarus',
			url: SITE.studioUrl,
		},
	};

	return (
		<html
			lang={locale}
			suppressHydrationWarning
			className={`${prata.variable} ${cormorant.variable} ${golos.variable} ${jetbrains.variable}`}
		>
			<head>
				<script dangerouslySetInnerHTML={{__html: THEME_INIT_SCRIPT}} />
				<Script
					src="https://telegram.org/js/telegram-web-app.js"
					strategy="beforeInteractive"
				/>
			</head>
			<body>
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
					}}
				/>
				<NextIntlClientProvider>
					<TelegramProvider>
						<div className="grain-overlay" aria-hidden="true" />
						<a className="skip-link" href="#main">
							{tNav('skipToContent')}
						</a>
						<Header locale={locale} lunarSummary={lunarSummary} />
						<main id="main">{children}</main>
						<Footer locale={locale} />
					</TelegramProvider>
				</NextIntlClientProvider>
			</body>
		</html>
	);
}
