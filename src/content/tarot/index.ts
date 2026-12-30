import type {Locale} from '@/i18n/routing';
import {MAJOR_LOCALES} from './major-locales';
import {TAROT_MANIFEST} from './manifest';
import {MINOR_SWORDS_PENTACLES_LOCALES} from './minor-swords-pentacles';
import {MINOR_WANDS_CUPS_LOCALES} from './minor-wands-cups';
import type {CardLocaleContent, TarotCard, TarotElement, TarotSuit} from './types';

export * from './types';
export {formatAstrology} from './astrology';
export {
	CARD_ASSET_VERSION,
	CARD_BACK_IMAGE,
	CARD_SLUGS,
	TAROT_MANIFEST,
	getCardImageUrl,
} from './manifest';
export {
	SAMPLE_QUESTIONS,
	getSpread,
	getSpreads,
	type SpreadDefinition,
	type SpreadPositionDef,
} from './spreads';

const ALL_CARD_LOCALES: Record<string, Record<Locale, CardLocaleContent>> = {
	...MAJOR_LOCALES,
	...MINOR_WANDS_CUPS_LOCALES,
	...MINOR_SWORDS_PENTACLES_LOCALES,
};

export const SUIT_LABELS: Record<Locale, Record<TarotSuit, string>> = {
	ru: {
		major: 'Старшие Арканы',
		wands: 'Жезлы',
		cups: 'Кубки',
		swords: 'Мечи',
		pentacles: 'Пентакли',
	},
	be: {
		major: 'Старэйшыя Арканы',
		wands: 'Жэзлы',
		cups: 'Кубкі',
		swords: 'Мячы',
		pentacles: 'Пентаклі',
	},
	en: {
		major: 'Major Arcana',
		wands: 'Wands',
		cups: 'Cups',
		swords: 'Swords',
		pentacles: 'Pentacles',
	},
};

export const ELEMENT_LABELS: Record<Locale, Record<TarotElement, string>> = {
	ru: {
		spirit: 'Эфир · Дух',
		fire: 'Огонь',
		water: 'Вода',
		air: 'Воздух',
		earth: 'Земля',
	},
	be: {
		spirit: 'Эфір · Дух',
		fire: 'Агонь',
		water: 'Вада',
		air: 'Паветра',
		earth: 'Зямля',
	},
	en: {
		spirit: 'Aether · Spirit',
		fire: 'Fire',
		water: 'Water',
		air: 'Air',
		earth: 'Earth',
	},
};

export function getDeck(locale: Locale): TarotCard[] {
	return TAROT_MANIFEST.map((entry) => {
		const localized = ALL_CARD_LOCALES[entry.slug]?.[locale];
		if (!localized) {
			throw new Error(`Missing Tarot localization for ${entry.slug} (${locale})`);
		}
		return {
			...entry,
			copy: localized,
		};
	});
}

export function getCardBySlug(slug: string, locale: Locale): TarotCard | undefined {
	const entry = TAROT_MANIFEST.find((item) => item.slug === slug);
	if (!entry) return undefined;
	const localized = ALL_CARD_LOCALES[slug]?.[locale];
	if (!localized) return undefined;
	return {
		...entry,
		copy: localized,
	};
}

export function getAdjacentCards(slug: string, locale: Locale): {prev: TarotCard; next: TarotCard} {
	const deck = getDeck(locale);
	const idx = deck.findIndex((c) => c.slug === slug);
	const safeIdx = idx >= 0 ? idx : 0;
	const prev = deck[(safeIdx - 1 + deck.length) % deck.length];
	const next = deck[(safeIdx + 1) % deck.length];
	return {prev, next};
}
