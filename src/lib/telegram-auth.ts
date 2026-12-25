import {createHmac, timingSafeEqual} from 'node:crypto';

export interface VerifiedTelegramInitData {
	valid: boolean;
	reason?: string;
	authDate?: number;
	user?: {
		id: number;
		first_name: string;
		username?: string;
		language_code?: string;
	};
}

/**
 * Validates Telegram Mini App `initData` against `TELEGRAM_BOT_TOKEN` using
 * the official WebAppData HMAC-SHA256 construction.
 */
export function verifyTelegramInitData(
	initData: string,
	botToken: string,
	maxAgeSeconds = 86_400,
	nowEpochSeconds = Math.floor(Date.now() / 1000),
): VerifiedTelegramInitData {
	if (!initData || !botToken) {
		return {valid: false, reason: 'missing_input'};
	}

	const params = new URLSearchParams(initData);
	const receivedHash = params.get('hash');
	if (!receivedHash || !/^[0-9a-f]{64}$/i.test(receivedHash)) {
		return {valid: false, reason: 'missing_or_malformed_hash'};
	}

	const pairs: string[] = [];
	params.forEach((value, key) => {
		if (key !== 'hash') {
			pairs.push(`${key}=${value}`);
		}
	});
	pairs.sort();
	const dataCheckString = pairs.join('\n');

	const secretKey = createHmac('sha256', 'WebAppData').update(botToken).digest();
	const computedHash = createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

	const a = Buffer.from(receivedHash.toLowerCase(), 'hex');
	const b = Buffer.from(computedHash.toLowerCase(), 'hex');
	if (a.length !== b.length || !timingSafeEqual(a, b)) {
		return {valid: false, reason: 'hash_mismatch'};
	}

	const authDateRaw = params.get('auth_date');
	const authDate = authDateRaw ? Number(authDateRaw) : undefined;
	if (!authDate || Number.isNaN(authDate)) {
		return {valid: false, reason: 'missing_auth_date'};
	}
	if (maxAgeSeconds > 0 && nowEpochSeconds - authDate > maxAgeSeconds) {
		return {valid: false, reason: 'expired_init_data', authDate};
	}

	let parsedUser: VerifiedTelegramInitData['user'];
	const rawUser = params.get('user');
	if (rawUser) {
		try {
			const candidate = JSON.parse(rawUser) as Record<string, unknown>;
			if (typeof candidate.id === 'number' && typeof candidate.first_name === 'string') {
				parsedUser = {
					id: candidate.id,
					first_name: candidate.first_name,
					username:
						typeof candidate.username === 'string' ? candidate.username : undefined,
					language_code:
						typeof candidate.language_code === 'string'
							? candidate.language_code
							: undefined,
				};
			}
		} catch {
			return {valid: false, reason: 'invalid_user_json'};
		}
	}

	return {
		valid: true,
		authDate,
		user: parsedUser,
	};
}
