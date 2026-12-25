import type {Metadata} from 'next';
import {locales, type Locale} from '@/i18n/routing';
import {SITE, getSiteUrl} from './site';

export interface PageMetadataOptions {
	locale: Locale;
	pathname: string;
	title: string;
	description: string;
	ogAlt: string;
}

export function pageMetadata({
	locale,
	pathname,
	title,
	description,
	ogAlt,
}: PageMetadataOptions): Metadata {
	const baseUrl = getSiteUrl();
	const normalizedPath = pathname === '/' ? '' : pathname;
	const canonical = `${baseUrl}/${locale}${normalizedPath}`;

	const languages: Record<string, string> = {};
	for (const candidate of locales) {
		languages[candidate] = `${baseUrl}/${candidate}${normalizedPath}`;
	}
	languages['x-default'] = `${baseUrl}/ru${normalizedPath}`;

	const ogImage = `${baseUrl}/og/${locale}.png`;

	return {
		title,
		description,
		metadataBase: new URL(baseUrl),
		alternates: {
			canonical,
			languages,
		},
		openGraph: {
			type: 'website',
			siteName: SITE.brand[locale],
			locale: locale === 'be' ? 'be_BY' : locale === 'ru' ? 'ru_RU' : 'en_US',
			url: canonical,
			title,
			description,
			images: [
				{
					url: ogImage,
					width: 1200,
					height: 630,
					alt: ogAlt,
				},
			],
		},
		twitter: {
			card: 'summary_large_image',
			title,
			description,
			images: [ogImage],
		},
	};
}
