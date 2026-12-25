import {createHmac} from 'node:crypto';
import {describe, expect, it} from 'vitest';
import {verifyTelegramInitData} from '@/lib/telegram-auth';

function signInitData(fields: Record<string, string>, botToken: string): string {
	const pairs = Object.entries(fields)
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([k, v]) => `${k}=${v}`)
		.join('\n');
	const secret = createHmac('sha256', 'WebAppData').update(botToken).digest();
	const hash = createHmac('sha256', secret).update(pairs).digest('hex');
	const params = new URLSearchParams({...fields, hash});
	return params.toString();
}

describe('verifyTelegramInitData', () => {
	const token = '123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11';
	const now = 1_798_156_000;

	it('accepts valid HMAC-SHA256 signed Telegram WebApp initData', () => {
		const raw = signInitData(
			{
				auth_date: String(now - 60),
				query_id: 'AAHdF6IQAAAAAN0XohDhrOrc',
				user: JSON.stringify({id: 42, first_name: 'Daniil', language_code: 'ru'}),
			},
			token,
		);
		const result = verifyTelegramInitData(raw, token, 3600, now);
		expect(result.valid).toBe(true);
		expect(result.user?.first_name).toBe('Daniil');
	});

	it('rejects tampered payloads', () => {
		const raw = signInitData(
			{
				auth_date: String(now - 60),
				user: JSON.stringify({id: 42, first_name: 'Daniil'}),
			},
			token,
		);
		const tampered = raw.replace('Daniil', 'Mallory');
		expect(verifyTelegramInitData(tampered, token, 3600, now).valid).toBe(false);
	});

	it('rejects expired initData', () => {
		const raw = signInitData(
			{
				auth_date: String(now - 90_000),
				user: JSON.stringify({id: 42, first_name: 'Daniil'}),
			},
			token,
		);
		const res = verifyTelegramInitData(raw, token, 3600, now);
		expect(res.valid).toBe(false);
		expect(res.reason).toBe('expired_init_data');
	});
});
