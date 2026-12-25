import type {MetadataRoute} from 'next';
import {locales} from '@/i18n/routing';
import {CARD_SLUGS} from '@/content/tarot/manifest';
import {getSiteUrl} from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
	const baseUrl = getSiteUrl();
	const now = new Date();
	const staticPaths = ['', '/deck', '/grimoire', '/credits', '/privacy'];
	const allPaths = [...staticPaths, ...CARD_SLUGS.map((slug) => `/deck/${slug}`)];

	const entries: MetadataRoute.Sitemap = [];

	for (const path of allPaths) {
		const languages: Record<string, string> = {};
		for (const loc of locales) {
			languages[loc] = `${baseUrl}/${loc}${path}`;
		}
		for (const loc of locales) {
			entries.push({
				url: `${baseUrl}/${loc}${path}`,
				lastModified: now,
				changeFrequency: path === '' ? 'daily' : 'monthly',
				priority: path === '' ? 1 : path === '/deck' ? 0.9 : 0.7,
				alternates: {languages},
			});
		}
	}

	return entries;
}
