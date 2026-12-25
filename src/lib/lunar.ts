import type {Locale} from '@/i18n/routing';

export type LunarPhaseKey =
	| 'new_moon'
	| 'waxing_crescent'
	| 'first_quarter'
	| 'waxing_gibbous'
	| 'full_moon'
	| 'waning_gibbous'
	| 'last_quarter'
	| 'waning_crescent';

export interface LunarTelemetry {
	phaseKey: LunarPhaseKey;
	ageDays: number;
	illumination: number;
	glyph: string;
	label: string;
	omen: string;
}

const SYNODIC_MONTH = 29.530588853;
// Known astronomical New Moon epoch: 2000-01-06 18:14 UTC
const KNOWN_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14, 0);

const PHASE_COPY: Record<
	LunarPhaseKey,
	{glyph: string; label: Record<Locale, string>; omen: Record<Locale, string>}
> = {
	new_moon: {
		glyph: '🌑',
		label: {
			ru: 'Новолуние',
			be: 'Маладзік',
			en: 'New Moon',
		},
		omen: {
			ru: 'Тишина посева: время тайного замысла и чистого вопроса.',
			be: 'Цішыня сяўбы: час таемнай задумы і чыстага пытання.',
			en: 'Silence of seeding: an hour for unspoken intent and clear inquiry.',
		},
	},
	waxing_crescent: {
		glyph: '🌒',
		label: {
			ru: 'Растущий серп',
			be: 'Малады серп',
			en: 'Waxing Crescent',
		},
		omen: {
			ru: 'Первый импульс набирает силу: знаки указывают направление шага.',
			be: 'Першы імпульс набірае моц: знакі паказваюць кірунак кроку.',
			en: 'First momentum gathers: omens favour bold early motion.',
		},
	},
	first_quarter: {
		glyph: '🌓',
		label: {
			ru: 'Первая четверть',
			be: 'Першая чвэрць',
			en: 'First Quarter',
		},
		omen: {
			ru: 'Порог испытания: расклад вскрывает узлы, требующие решения.',
			be: 'Парог выпрабавання: расклад выяўляе вузлы, што патрабуюць рашэння.',
			en: 'Threshold of resolve: the spread exposes knots demanding action.',
		},
	},
	waxing_gibbous: {
		glyph: '🌔',
		label: {
			ru: 'Прибывающая Луна',
			be: 'Прыбываючы Месяц',
			en: 'Waxing Gibbous',
		},
		omen: {
			ru: 'Созревание формы: детали складываются в ясный узор перед кульминацией.',
			be: 'Выспяванне формы: дэталі складваюцца ў ясны ўзор перад кульмінацыяй.',
			en: 'Ripening form: scattered threads align ahead of culmination.',
		},
	},
	full_moon: {
		glyph: '🌕',
		label: {
			ru: 'Полнолуние',
			be: 'Поўня',
			en: 'Full Moon',
		},
		omen: {
			ru: 'Зенит откровения: скрытое выходит на свет без полутонов.',
			be: 'Зеніт адкрыцця: схаванае выходзіць на святло без паўтонаў.',
			en: 'Zenith of revelation: what was veiled steps fully into the light.',
		},
	},
	waning_gibbous: {
		glyph: '🌖',
		label: {
			ru: 'Убывающая Луна',
			be: 'Убываючы Месяц',
			en: 'Waning Gibbous',
		},
		omen: {
			ru: 'Жатва смысла: время осмыслить плоды и отделить зёрна от плевел.',
			be: 'Жніво сэнсу: час асэнсаваць плён і аддзяліць зерне ад пустазелля.',
			en: 'Harvest of meaning: weigh the fruits and distil hard-won wisdom.',
		},
	},
	last_quarter: {
		glyph: '🌗',
		label: {
			ru: 'Последняя четверть',
			be: 'Апошняя чвэрць',
			en: 'Last Quarter',
		},
		omen: {
			ru: 'Час отсечения лишнего: карты показывают, какой груз пора оставить.',
			be: 'Час адсячэння лішняга: карты паказваюць, які цяжар пара пакінуць.',
			en: 'Hour of release: the Arcana show which burden has outlived its use.',
		},
	},
	waning_crescent: {
		glyph: '🌘',
		label: {
			ru: 'Старый серп',
			be: 'Стары серп',
			en: 'Waning Crescent',
		},
		omen: {
			ru: 'Бальзамические сумерки: покой, интуиция и завершение цикла.',
			be: 'Бальзамічныя прыцемкі: спакой, інтуіцыя і завяршэнне цыкла.',
			en: 'Balsamic dusk: stillness, deep intuition, and the closing of a cycle.',
		},
	},
};

export function getLunarTelemetry(date: Date = new Date(), locale: Locale = 'ru'): LunarTelemetry {
	const elapsedDays = (date.getTime() - KNOWN_NEW_MOON_MS) / 86_400_000;
	const normalized = ((elapsedDays % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
	const cycleFraction = normalized / SYNODIC_MONTH;
	const illumination = Math.round(((1 - Math.cos(2 * Math.PI * cycleFraction)) / 2) * 100);

	let phaseKey: LunarPhaseKey;
	if (normalized < 1.84566 || normalized >= 27.68493) phaseKey = 'new_moon';
	else if (normalized < 5.53699) phaseKey = 'waxing_crescent';
	else if (normalized < 9.22831) phaseKey = 'first_quarter';
	else if (normalized < 12.91963) phaseKey = 'waxing_gibbous';
	else if (normalized < 16.61096) phaseKey = 'full_moon';
	else if (normalized < 20.30228) phaseKey = 'waning_gibbous';
	else if (normalized < 23.99361) phaseKey = 'last_quarter';
	else phaseKey = 'waning_crescent';

	const entry = PHASE_COPY[phaseKey];
	return {
		phaseKey,
		ageDays: Number(normalized.toFixed(1)),
		illumination,
		glyph: entry.glyph,
		label: entry.label[locale],
		omen: entry.omen[locale],
	};
}
