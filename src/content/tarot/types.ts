export type ArcanaKind = 'major' | 'minor';

export type TarotSuit = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles';

export type TarotElement = 'spirit' | 'fire' | 'water' | 'air' | 'earth';

export type VerdictPolarity = 'yes' | 'no' | 'conditional';

export type SpreadId = 'daily' | 'triad' | 'crossroads' | 'verdict';

export interface CardManifestEntry {
	index: number;
	slug: string;
	arcana: ArcanaKind;
	suit: TarotSuit;
	number: number;
	roman: string;
	element: TarotElement;
	astrology: string;
	polarity: VerdictPolarity;
	commonsFile: string;
	image: string;
}

export interface CardLocaleContent {
	name: string;
	epithet: string;
	keywords: [string, string, string];
	upright: string;
	reversed: string;
	counsel: string;
	symbolism: string;
}

export interface TarotCard extends CardManifestEntry {
	copy: CardLocaleContent;
}

export interface DrawnCardState {
	slug: string;
	reversed: boolean;
	positionIndex: number;
	revealed: boolean;
}
