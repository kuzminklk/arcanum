import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import {
	CARD_SLUGS,
	TAROT_MANIFEST,
	formatAstrology,
	getCardBySlug,
	getDeck,
	getSpreads,
} from '@/content/tarot';
import {locales} from '@/i18n/routing';
import {AUDIO_TRACKS, formatAudioTime} from '@/lib/audio-tracks';

describe('78-card Tarot compendium & engraved assets contract', () => {
	it('contains exactly 78 unique canonical slugs (22 Major + 56 Minor)', () => {
		expect(TAROT_MANIFEST).toHaveLength(78);
		expect(new Set(CARD_SLUGS).size).toBe(78);
		expect(TAROT_MANIFEST.filter((c) => c.arcana === 'major')).toHaveLength(22);
		expect(TAROT_MANIFEST.filter((c) => c.arcana === 'minor')).toHaveLength(56);
	});

	it('exposes complete non-empty lore across ru, be and en for all 78 cards', () => {
		for (const locale of locales) {
			const deck = getDeck(locale);
			expect(deck).toHaveLength(78);
			for (const card of deck) {
				expect(card.copy.name.trim().length).toBeGreaterThan(1);
				expect(card.copy.epithet.trim().length).toBeGreaterThan(3);
				expect(card.copy.keywords).toHaveLength(3);
				for (const kw of card.copy.keywords) {
					expect(kw.trim().length).toBeGreaterThan(1);
				}
				expect(card.copy.upright.trim().length).toBeGreaterThan(20);
				expect(card.copy.reversed.trim().length).toBeGreaterThan(20);
				expect(card.copy.counsel.trim().length).toBeGreaterThan(15);
				expect(card.copy.symbolism.trim().length).toBeGreaterThan(15);
				expect(getCardBySlug(card.slug, locale)?.copy.name).toBe(card.copy.name);
			}
		}
	});

	it('exposes 4 spreads with matching slot counts in every locale', () => {
		for (const locale of locales) {
			const spreads = getSpreads(locale);
			expect(spreads).toHaveLength(4);
			for (const sp of spreads) {
				expect(sp.positions).toHaveLength(sp.cardCount);
			}
		}
	});

	it('ships every generated archival .webp plate and card back in public/cards with cache-busting version', () => {
		const root = process.cwd();
		expect(existsSync(join(root, 'public', 'cards', 'card-back.webp'))).toBe(true);
		for (const entry of TAROT_MANIFEST) {
			expect(entry.image).toMatch(/\?v=\d+$/);
			const cleanPath = entry.image.split('?')[0];
			const diskPath = join(root, 'public', cleanPath);
			expect(existsSync(diskPath), `Missing plate: ${entry.image}`).toBe(true);
		}
	});

	it('localizes astrology attributions cleanly across ru, be, and en without raw English leftovers', () => {
		expect(formatAstrology('Aquarius · ♒', 'ru')).toContain('Водолей');
		expect(formatAstrology('Aquarius · ♒', 'be')).toContain('Вадалей');
		expect(formatAstrology('Mars in Aries · ♂ ♈', 'ru')).toContain('Марс в Овне');
		expect(formatAstrology('Mars in Aries · ♂ ♈', 'be')).toContain('Марс у Аўне');
		expect(formatAstrology('Radix Ignis · 🜂', 'ru')).toContain('Корень Огня');
		expect(formatAstrology('Air of Fire · 🜁 🜂', 'ru')).toContain('Воздух Огня');
		for (const entry of TAROT_MANIFEST) {
			expect(formatAstrology(entry.astrology, 'ru')).not.toMatch(
				/\b(Aries|Aquarius|Mars|Venus|Radix)\b/,
			);
			expect(formatAstrology(entry.astrology, 'be')).not.toMatch(
				/\b(Aries|Aquarius|Mars|Venus|Radix)\b/,
			);
		}
	});

	it('ships all multi-pose Magician Aurelius sprites, spell animations, and lo-fi audio tracks', () => {
		const root = process.cwd();
		const requiredBrandAssets = [
			'aurelius-sheet.webp',
			'aurelius-idle.webp',
			'aurelius-casting.webp',
			'magician-card.webp',
			'aurelius-anim-fire.webp',
			'aurelius-anim-galaxy.webp',
			'aurelius-anim-cosmos.webp',
			'aurelius-anim-orb.webp',
		];
		for (const asset of requiredBrandAssets) {
			expect(
				existsSync(join(root, 'public', 'brand', asset)),
				`Missing brand asset: ${asset}`,
			).toBe(true);
		}
		expect(AUDIO_TRACKS).toHaveLength(2);
		for (const track of AUDIO_TRACKS) {
			expect(track.src).toMatch(/\?v=\d+$/);
			const cleanPath = track.src.split('?')[0];
			expect(
				existsSync(join(root, 'public', cleanPath)),
				`Missing audio track: ${track.src}`,
			).toBe(true);
		}
		expect(formatAudioTime(0)).toBe('0:00');
		expect(formatAudioTime(128)).toBe('2:08');
		expect(formatAudioTime(171)).toBe('2:51');
	});
});
