import type {CardManifestEntry, TarotElement, TarotSuit, VerdictPolarity} from './types';

export const CARD_ASSET_VERSION = '6';
export const CARD_BACK_IMAGE = `/cards/card-back.webp?v=${CARD_ASSET_VERSION}`;

export function getCardImageUrl(slug: string): string {
	return `/cards/${slug}.webp?v=${CARD_ASSET_VERSION}`;
}

function major(
	number: number,
	slugTail: string,
	roman: string,
	commonsTail: string,
	astrology: string,
	polarity: VerdictPolarity,
	element: TarotElement = 'spirit',
): CardManifestEntry {
	const pad = String(number).padStart(2, '0');
	const slug = `${pad}-${slugTail}`;
	return {
		index: number,
		slug,
		arcana: 'major',
		suit: 'major',
		number,
		roman,
		element,
		astrology,
		polarity,
		commonsFile: `RWS1909 - ${pad} ${commonsTail}.jpeg`,
		image: getCardImageUrl(slug),
	};
}

const MINOR_RANKS: Array<{
	number: number;
	slugRank: string;
	roman: string;
	defaultPolarity: VerdictPolarity;
}> = [
	{number: 1, slugRank: 'ace', roman: 'I', defaultPolarity: 'yes'},
	{number: 2, slugRank: 'two', roman: 'II', defaultPolarity: 'conditional'},
	{number: 3, slugRank: 'three', roman: 'III', defaultPolarity: 'yes'},
	{number: 4, slugRank: 'four', roman: 'IV', defaultPolarity: 'conditional'},
	{number: 5, slugRank: 'five', roman: 'V', defaultPolarity: 'no'},
	{number: 6, slugRank: 'six', roman: 'VI', defaultPolarity: 'yes'},
	{number: 7, slugRank: 'seven', roman: 'VII', defaultPolarity: 'conditional'},
	{number: 8, slugRank: 'eight', roman: 'VIII', defaultPolarity: 'conditional'},
	{number: 9, slugRank: 'nine', roman: 'IX', defaultPolarity: 'yes'},
	{number: 10, slugRank: 'ten', roman: 'X', defaultPolarity: 'conditional'},
	{number: 11, slugRank: 'page', roman: 'XI', defaultPolarity: 'yes'},
	{number: 12, slugRank: 'knight', roman: 'XII', defaultPolarity: 'yes'},
	{number: 13, slugRank: 'queen', roman: 'XIII', defaultPolarity: 'yes'},
	{number: 14, slugRank: 'king', roman: 'XIV', defaultPolarity: 'yes'},
];

const SUIT_META: Record<
	Exclude<TarotSuit, 'major'>,
	{
		offset: number;
		commonsSuit: string;
		element: TarotElement;
		astrologyByRank: Record<number, string>;
		polarityOverrides: Partial<Record<number, VerdictPolarity>>;
	}
> = {
	wands: {
		offset: 22,
		commonsSuit: 'Wands',
		element: 'fire',
		astrologyByRank: {
			1: 'Radix Ignis · 🜂',
			2: 'Mars in Aries · ♂ ♈',
			3: 'Sun in Aries · ☉ ♈',
			4: 'Venus in Aries · ♀ ♈',
			5: 'Saturn in Leo · ♄ ♌',
			6: 'Jupiter in Leo · ♃ ♌',
			7: 'Mars in Leo · ♂ ♌',
			8: 'Mercury in Sagittarius · ☿ ♐',
			9: 'Moon in Sagittarius · ☽ ♐',
			10: 'Saturn in Sagittarius · ♄ ♐',
			11: 'Earth of Fire · 🜃 🜂',
			12: 'Fire of Fire · 🜂 🜂',
			13: 'Water of Fire · 🜄 🜂',
			14: 'Air of Fire · 🜁 🜂',
		},
		polarityOverrides: {4: 'yes', 8: 'yes', 9: 'conditional', 10: 'no'},
	},
	cups: {
		offset: 36,
		commonsSuit: 'Cups',
		element: 'water',
		astrologyByRank: {
			1: 'Radix Aquae · 🜄',
			2: 'Venus in Cancer · ♀ ♋',
			3: 'Mercury in Cancer · ☿ ♋',
			4: 'Moon in Cancer · ☽ ♋',
			5: 'Mars in Scorpio · ♂ ♏',
			6: 'Sun in Scorpio · ☉ ♏',
			7: 'Venus in Scorpio · ♀ ♏',
			8: 'Saturn in Pisces · ♄ ♓',
			9: 'Jupiter in Pisces · ♃ ♓',
			10: 'Mars in Pisces · ♂ ♓',
			11: 'Earth of Water · 🜃 🜄',
			12: 'Fire of Water · 🜂 🜄',
			13: 'Water of Water · 🜄 🜄',
			14: 'Air of Water · 🜁 🜄',
		},
		polarityOverrides: {2: 'yes', 4: 'no', 7: 'conditional', 8: 'no', 10: 'yes'},
	},
	swords: {
		offset: 50,
		commonsSuit: 'Swords',
		element: 'air',
		astrologyByRank: {
			1: 'Radix Aeris · 🜁',
			2: 'Moon in Libra · ☽ ♎',
			3: 'Saturn in Libra · ♄ ♎',
			4: 'Jupiter in Libra · ♃ ♎',
			5: 'Venus in Aquarius · ♀ ♒',
			6: 'Mercury in Aquarius · ☿ ♒',
			7: 'Moon in Aquarius · ☽ ♒',
			8: 'Jupiter in Gemini · ♃ ♊',
			9: 'Mars in Gemini · ♂ ♊',
			10: 'Sun in Gemini · ☉ ♊',
			11: 'Earth of Air · 🜃 🜁',
			12: 'Fire of Air · 🜂 🜁',
			13: 'Water of Air · 🜄 🜁',
			14: 'Air of Air · 🜁 🜁',
		},
		polarityOverrides: {
			3: 'no',
			6: 'conditional',
			7: 'no',
			8: 'no',
			9: 'no',
			10: 'no',
			11: 'conditional',
			12: 'conditional',
		},
	},
	pentacles: {
		offset: 64,
		commonsSuit: 'Pentacles',
		element: 'earth',
		astrologyByRank: {
			1: 'Radix Terrae · 🜃',
			2: 'Jupiter in Capricorn · ♃ ♑',
			3: 'Mars in Capricorn · ♂ ♑',
			4: 'Sun in Capricorn · ☉ ♑',
			5: 'Mercury in Taurus · ☿ ♉',
			6: 'Moon in Taurus · ☽ ♉',
			7: 'Saturn in Taurus · ♄ ♉',
			8: 'Sun in Virgo · ☉ ♍',
			9: 'Venus in Virgo · ♀ ♍',
			10: 'Mercury in Virgo · ☿ ♍',
			11: 'Earth of Earth · 🜃 🜃',
			12: 'Fire of Earth · 🜂 🜃',
			13: 'Water of Earth · 🜄 🜃',
			14: 'Air of Earth · 🜁 🜃',
		},
		polarityOverrides: {8: 'yes', 10: 'yes'},
	},
};

function buildSuit(suit: Exclude<TarotSuit, 'major'>): CardManifestEntry[] {
	const meta = SUIT_META[suit];
	return MINOR_RANKS.map((rank) => {
		const pad = String(rank.number).padStart(2, '0');
		const slug = `${suit}-${pad}-${rank.slugRank}`;
		return {
			index: meta.offset + (rank.number - 1),
			slug,
			arcana: 'minor',
			suit,
			number: rank.number,
			roman: rank.roman,
			element: meta.element,
			astrology: meta.astrologyByRank[rank.number],
			polarity: meta.polarityOverrides[rank.number] ?? rank.defaultPolarity,
			commonsFile: `RWS1909 - ${meta.commonsSuit} ${pad}.jpeg`,
			image: getCardImageUrl(slug),
		};
	});
}

export const MAJOR_MANIFEST: CardManifestEntry[] = [
	major(0, 'the-fool', '0', 'Fool', 'Uranus · ♅', 'yes', 'air'),
	major(1, 'the-magician', 'I', 'Magician', 'Mercury · ☿', 'yes', 'air'),
	major(2, 'the-high-priestess', 'II', 'High Priestess', 'Moon · ☽', 'conditional', 'water'),
	major(3, 'the-empress', 'III', 'Empress', 'Venus · ♀', 'yes', 'earth'),
	major(4, 'the-emperor', 'IV', 'Emperor', 'Aries · ♈', 'yes', 'fire'),
	major(5, 'the-hierophant', 'V', 'Hierophant', 'Taurus · ♉', 'conditional', 'earth'),
	major(6, 'the-lovers', 'VI', 'Lovers', 'Gemini · ♊', 'yes', 'air'),
	major(7, 'the-chariot', 'VII', 'Chariot', 'Cancer · ♋', 'yes', 'water'),
	major(8, 'strength', 'VIII', 'Strength', 'Leo · ♌', 'yes', 'fire'),
	major(9, 'the-hermit', 'IX', 'Hermit', 'Virgo · ♍', 'conditional', 'earth'),
	major(10, 'wheel-of-fortune', 'X', 'Wheel of Fortune', 'Jupiter · ♃', 'yes', 'fire'),
	major(11, 'justice', 'XI', 'Justice', 'Libra · ♎', 'conditional', 'air'),
	major(12, 'the-hanged-man', 'XII', 'Hanged Man', 'Neptune · ♆', 'conditional', 'water'),
	major(13, 'death', 'XIII', 'Death', 'Scorpio · ♏', 'no', 'water'),
	major(14, 'temperance', 'XIV', 'Temperance', 'Sagittarius · ♐', 'yes', 'fire'),
	major(15, 'the-devil', 'XV', 'Devil', 'Capricorn · ♑', 'no', 'earth'),
	major(16, 'the-tower', 'XVI', 'Tower', 'Mars · ♂', 'no', 'fire'),
	major(17, 'the-star', 'XVII', 'Star', 'Aquarius · ♒', 'yes', 'air'),
	major(18, 'the-moon', 'XVIII', 'Moon', 'Pisces · ♓', 'conditional', 'water'),
	major(19, 'the-sun', 'XIX', 'Sun', 'Sun · ☉', 'yes', 'fire'),
	major(20, 'judgement', 'XX', 'Judgement', 'Pluto · ♇', 'yes', 'fire'),
	major(21, 'the-world', 'XXI', 'World', 'Saturn · ♄', 'yes', 'earth'),
];

export const TAROT_MANIFEST: CardManifestEntry[] = [
	...MAJOR_MANIFEST,
	...buildSuit('wands'),
	...buildSuit('cups'),
	...buildSuit('swords'),
	...buildSuit('pentacles'),
];

export const CARD_SLUGS: string[] = TAROT_MANIFEST.map((card) => card.slug);
