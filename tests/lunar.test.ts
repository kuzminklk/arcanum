import {describe, expect, it} from 'vitest';
import {getLunarTelemetry} from '@/lib/lunar';

describe('getLunarTelemetry', () => {
	it('identifies a known new moon epoch accurately', () => {
		const epoch = new Date(Date.UTC(2000, 0, 6, 18, 14, 0));
		const lunar = getLunarTelemetry(epoch, 'en');
		expect(lunar.phaseKey).toBe('new_moon');
		expect(lunar.illumination).toBe(0);
		expect(lunar.label).toBe('New Moon');
	});

	it('identifies full moon halfway through the synodic month', () => {
		const full = new Date(Date.UTC(2000, 0, 21, 12, 0, 0));
		const lunar = getLunarTelemetry(full, 'be');
		expect(lunar.phaseKey).toBe('full_moon');
		expect(lunar.illumination).toBeGreaterThanOrEqual(98);
		expect(lunar.label).toBe('Поўня');
	});

	it('returns localized labels across ru, be and en', () => {
		const sample = new Date(Date.UTC(2026, 11, 25, 0, 0, 0));
		expect(getLunarTelemetry(sample, 'ru').label.length).toBeGreaterThan(2);
		expect(getLunarTelemetry(sample, 'be').label.length).toBeGreaterThan(2);
		expect(getLunarTelemetry(sample, 'en').label.length).toBeGreaterThan(2);
	});
});
