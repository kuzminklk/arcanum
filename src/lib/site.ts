import type {Locale} from '@/i18n/routing';

export const SITE = {
	repoName: 'tarot',
	githubUrl: 'https://github.com/kuzminklk/tarot',
	studioUrl: 'https://digital-belarus.vercel.app',
	telegramChannelUrl: 'https://t.me/arcanum_fate',
	telegramChannelHandle: '@arcanum_fate',
	telegramChannelId: -1006047241803,
	telegramGroupInviteUrl: 'https://t.me/+mTKNNR-_xrk2OGQy',
	telegramGroupId: -1005908823714,
	telegramBotUrl: 'https://t.me/arcanum_fate_bot',
	telegramBotHandle: '@arcanum_fate_bot',
	telegramBotId: 9044476017,
	aureliumBotUrl: 'https://t.me/arcanum_aurelium_bot',
	aureliumBotHandle: '@arcanum_aurelium_bot',
	aureliumBotId: 9103043568,
	studioTelegramChannelUrl: 'https://t.me/digital_belarus_sun',
	founderTelegramUrl: 'https://t.me/kuzminklk',
	founderHandle: '@kuzminklk',
	email: 'kuzminkdk@gmail.com',
	phone: '+375298507980',
	phoneDisplay: '+375 29 850-79-80',
	coordinates: '53.9006°N · 27.5590°E',
	brand: {
		ru: 'Арканум',
		be: 'Арканум',
		en: 'Arcanum',
	} satisfies Record<Locale, string>,
	wizard: {
		ru: 'Аурелий',
		be: 'Аўрэлій',
		en: 'Aurelius',
	} satisfies Record<Locale, string>,
} as const;

export function getSiteUrl(): string {
	const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
	if (explicit) return explicit.replace(/\/+$/, '');
	const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
	if (vercelProd) return `https://${vercelProd.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
	const vercelUrl = process.env.VERCEL_URL?.trim();
	if (vercelUrl) return `https://${vercelUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
	return 'https://arcanum-fate.vercel.app';
}
