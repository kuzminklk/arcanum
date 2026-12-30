import type {Locale} from '@/i18n/routing';

/**
 * Localizes canonical English/Latin astrological attributions from TAROT_MANIFEST
 * into literary Russian (`ru`), Belarusian (`be`), and English (`en`), and appends
 * the Unicode text-presentation selector (\uFE0E) to zodiac signs so browsers render
 * crisp monochrome astronomical glyphs instead of glossy OS colour emojis.
 */

const TERMS_RU: Record<string, string> = {
	'Radix Ignis': 'Корень Огня',
	'Radix Aquae': 'Корень Воды',
	'Radix Aeris': 'Корень Воздуха',
	'Radix Terrae': 'Корень Земли',
	Uranus: 'Уран',
	Mercury: 'Меркурий',
	Moon: 'Луна',
	Venus: 'Венера',
	Sun: 'Солнце',
	Mars: 'Марс',
	Jupiter: 'Юпитер',
	Saturn: 'Сатурн',
	Neptune: 'Нептун',
	Pluto: 'Плутон',
	Aries: 'Овен',
	Taurus: 'Телец',
	Gemini: 'Близнецы',
	Cancer: 'Рак',
	Leo: 'Лев',
	Virgo: 'Дева',
	Libra: 'Весы',
	Scorpio: 'Скорпион',
	Sagittarius: 'Стрелец',
	Capricorn: 'Козерог',
	Aquarius: 'Водолей',
	Pisces: 'Рыбы',
	Fire: 'Огонь',
	Water: 'Вода',
	Air: 'Воздух',
	Earth: 'Земля',
};

const SIGNS_PREPOSITIONAL_RU: Record<string, string> = {
	Aries: 'Овне',
	Taurus: 'Тельце',
	Gemini: 'Близнецах',
	Cancer: 'Раке',
	Leo: 'Льве',
	Virgo: 'Деве',
	Libra: 'Весах',
	Scorpio: 'Скорпионе',
	Sagittarius: 'Стрельце',
	Capricorn: 'Козероге',
	Aquarius: 'Водолее',
	Pisces: 'Рыбах',
};

const ELEMENTS_GENITIVE_RU: Record<string, string> = {
	Fire: 'Огня',
	Water: 'Воды',
	Air: 'Воздуха',
	Earth: 'Земли',
};

const TERMS_BE: Record<string, string> = {
	'Radix Ignis': 'Корань Агню',
	'Radix Aquae': 'Корань Вады',
	'Radix Aeris': 'Корань Паветра',
	'Radix Terrae': 'Корань Зямлі',
	Uranus: 'Уран',
	Mercury: 'Меркурый',
	Moon: 'Месяц',
	Venus: 'Венера',
	Sun: 'Сонца',
	Mars: 'Марс',
	Jupiter: 'Юпітэр',
	Saturn: 'Сатурн',
	Neptune: 'Нептун',
	Pluto: 'Плутон',
	Aries: 'Авен',
	Taurus: 'Цялец',
	Gemini: 'Блізняты',
	Cancer: 'Рак',
	Leo: 'Леў',
	Virgo: 'Дзева',
	Libra: 'Шалі',
	Scorpio: 'Скарпіён',
	Sagittarius: 'Стралец',
	Capricorn: 'Казярог',
	Aquarius: 'Вадалей',
	Pisces: 'Рыбы',
	Fire: 'Агонь',
	Water: 'Вада',
	Air: 'Паветра',
	Earth: 'Зямля',
};

const SIGNS_LOCATIVE_BE: Record<string, string> = {
	Aries: 'Аўне',
	Taurus: 'Цяльцы',
	Gemini: 'Блізнятах',
	Cancer: 'Раку',
	Leo: 'Льве',
	Virgo: 'Дзеве',
	Libra: 'Шалях',
	Scorpio: 'Скарпіёне',
	Sagittarius: 'Стральцы',
	Capricorn: 'Казярогу',
	Aquarius: 'Вадалеі',
	Pisces: 'Рыбах',
};

const ELEMENTS_GENITIVE_BE: Record<string, string> = {
	Fire: 'Агню',
	Water: 'Вады',
	Air: 'Паветра',
	Earth: 'Зямлі',
};

const ZODIAC_RE = /([♈♉♊♋♌♍♎♏♐♑♒♓])/g;

function enforceMonochromeGlyphs(text: string): string {
	return text.replace(ZODIAC_RE, '$1\uFE0E');
}

export function formatAstrology(raw: string, locale: Locale): string {
	const [labelPart, glyphPart] = raw.split(' · ');
	const glyphs = glyphPart ? enforceMonochromeGlyphs(glyphPart) : '';

	if (locale === 'en') {
		return glyphs ? `${labelPart} · ${glyphs}` : labelPart;
	}

	const terms = locale === 'ru' ? TERMS_RU : TERMS_BE;
	const inSign = locale === 'ru' ? SIGNS_PREPOSITIONAL_RU : SIGNS_LOCATIVE_BE;
	const ofEl = locale === 'ru' ? ELEMENTS_GENITIVE_RU : ELEMENTS_GENITIVE_BE;

	let localized = terms[labelPart];
	if (!localized) {
		const inMatch = labelPart.match(/^([A-Za-z]+)\s+in\s+([A-Za-z]+)$/);
		const ofMatch = labelPart.match(/^([A-Za-z]+)\s+of\s+([A-Za-z]+)$/);
		if (inMatch) {
			const planet = terms[inMatch[1]] ?? inMatch[1];
			const sign = inSign[inMatch[2]] ?? terms[inMatch[2]] ?? inMatch[2];
			const prep = locale === 'ru' ? 'в' : 'у';
			localized = `${planet} ${prep} ${sign}`;
		} else if (ofMatch) {
			const first = terms[ofMatch[1]] ?? ofMatch[1];
			const second = ofEl[ofMatch[2]] ?? terms[ofMatch[2]] ?? ofMatch[2];
			localized = `${first} ${second}`;
		} else {
			localized = labelPart;
		}
	}

	return glyphs ? `${localized} · ${glyphs}` : localized;
}
