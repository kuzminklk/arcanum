import {describe, expect, it} from 'vitest';
import {
	computeElementalSummary,
	computeSpreadVerdict,
	synthesizeSymbolicAsk,
	synthesizeSymbolicFollowUp,
	synthesizeSymbolicReading,
	type OracleCardPayload,
} from '@/lib/oracle-engine';

const SAMPLE_CARD: OracleCardPayload = {
	slug: '17-the-star',
	name: 'Звезда',
	epithet: 'Тихий путеводный свет',
	roman: 'XVII',
	arcana: 'major',
	suit: 'major',
	number: 17,
	element: 'air',
	astrology: 'Aquarius · ♒',
	polarity: 'yes',
	reversed: false,
	keywords: ['Надежда', 'Исцеление', 'Ясность'],
	upright: 'После бури открывается чистое небо и верный ориентир.',
	reversedMeaning: 'Усталость заслоняет горизонт, но источник не иссяк.',
	counsel: 'Доверьтесь дальнему ориентиру и действуйте без суеты.',
	symbolism: 'Восемь звёзд сияют над кувшинами живой воды.',
	positionLabel: 'Фокус дня',
	positionPrompt: 'Главный поток этого дня',
};

describe('oracle-engine symbolic synthesis', () => {
	it('computes elemental dominance and verdict accurately', () => {
		const summary = computeElementalSummary([SAMPLE_CARD], 'ru');
		expect(summary.counts.air).toBe(1);
		expect(summary.counts.spirit).toBe(1);
		expect(computeSpreadVerdict([SAMPLE_CARD])).toBe('yes');
		expect(computeSpreadVerdict([{...SAMPLE_CARD, polarity: 'no'}])).toBe('no');
	});

	it('synthesizes a personalized reading across locales', () => {
		const reading = synthesizeSymbolicReading(
			{
				kind: 'reading',
				locale: 'ru',
				spreadId: 'verdict',
				spreadTitle: 'Вердикт Оракула',
				question: 'Стоит ли запускать новый проект в этом месяце?',
				seekerName: 'Даниил',
				cards: [SAMPLE_CARD],
			},
			new Date(Date.UTC(2026, 11, 25, 0, 0, 0)),
		);

		expect(reading.engineMode).toBe('symbolic');
		expect(reading.invocation).toContain('Даниил');
		expect(reading.unifiedMessage).toContain('Даниил');
		expect(reading.moodEmoji.length).toBeGreaterThan(0);
		expect(reading.reactions).toHaveLength(3);
		expect(reading.positions).toHaveLength(1);
		expect(reading.verdict).toBe('yes');
		expect(reading.verdictExplanation).toBeTruthy();
		expect(reading.unifiedMessage).not.toContain('((');
		expect(reading.unifiedMessage).not.toContain('))');
		expect(reading.unifiedMessage).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
	});

	it('localizes astrology inside Russian follow-up card inspection', () => {
		const res = synthesizeSymbolicFollowUp({
			kind: 'followup',
			locale: 'ru',
			spreadId: 'daily',
			spreadTitle: 'Карта Дня',
			question: 'Путь',
			cards: [SAMPLE_CARD],
			priorSynthesis: 'Воздух и Дух.',
			history: [],
			followUpQuestion: 'Расскажи подробнее про карту Звезда',
		});
		expect(res.answer).toContain('Водолей');
		expect(res.answer).not.toContain('Aquarius');
	});

	it('answers pre-spread direct wizard inquiries with mood emoji', () => {
		const res = synthesizeSymbolicAsk(
			{
				kind: 'ask',
				locale: 'en',
				question: 'Should I take the new job?',
				seekerName: 'Daniel',
			},
			new Date(Date.UTC(2026, 11, 25, 0, 0, 0)),
		);
		expect(res.answer).toContain('Daniel');
		expect(res.moodEmoji.length).toBeGreaterThan(0);
	});

	it('answers timing and shadow follow-up questions contextually', () => {
		const timing = synthesizeSymbolicFollowUp({
			kind: 'followup',
			locale: 'en',
			spreadId: 'daily',
			spreadTitle: 'Card of the Day',
			question: 'Career direction',
			cards: [{...SAMPLE_CARD, name: 'The Star', counsel: 'Keep steady faith.'}],
			priorSynthesis: 'Air and Spirit align.',
			history: [],
			followUpQuestion: 'When will this shift happen?',
		});
		expect(timing.answer).toContain('The Star');
	});
});
