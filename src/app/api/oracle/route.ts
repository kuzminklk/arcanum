import {NextResponse} from 'next/server';
import {hasLocale} from 'next-intl';
import {routing} from '@/i18n/routing';
import {
	generateOracleAsk,
	generateOracleFollowUp,
	generateOracleReading,
	type OracleCardPayload,
	type OracleFollowUpTurn,
} from '@/lib/oracle-engine';
import type {SpreadId} from '@/content/tarot/types';

export const maxDuration = 45;

const VALID_SPREADS = new Set<SpreadId>(['daily', 'triad', 'crossroads', 'verdict']);

function sanitizeText(value: unknown, maxLen: number): string {
	if (typeof value !== 'string') return '';
	return value.trim().slice(0, maxLen);
}

function isValidCardPayload(item: unknown): item is OracleCardPayload {
	if (!item || typeof item !== 'object') return false;
	const c = item as Record<string, unknown>;
	return (
		typeof c.slug === 'string' &&
		typeof c.name === 'string' &&
		typeof c.roman === 'string' &&
		(c.arcana === 'major' || c.arcana === 'minor') &&
		typeof c.suit === 'string' &&
		typeof c.element === 'string' &&
		typeof c.reversed === 'boolean' &&
		Array.isArray(c.keywords) &&
		c.keywords.length === 3 &&
		typeof c.upright === 'string' &&
		typeof c.reversedMeaning === 'string' &&
		typeof c.counsel === 'string' &&
		typeof c.symbolism === 'string' &&
		typeof c.positionLabel === 'string'
	);
}

export async function POST(request: Request) {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({error: 'Invalid JSON payload'}, {status: 400});
	}

	if (!body || typeof body !== 'object') {
		return NextResponse.json({error: 'Malformed request body'}, {status: 400});
	}

	const record = body as Record<string, unknown>;
	const localeRaw = sanitizeText(record.locale, 8);
	const locale = hasLocale(routing.locales, localeRaw) ? localeRaw : routing.defaultLocale;
	const question = sanitizeText(record.question, 500);
	const seekerName = sanitizeText(record.seekerName, 64);

	if (record.kind === 'ask') {
		if (!question) {
			return NextResponse.json({error: 'Missing question'}, {status: 400});
		}
		const rawHistory = Array.isArray(record.history) ? record.history : [];
		const history: OracleFollowUpTurn[] = rawHistory
			.filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
			.slice(-6)
			.map((t) => ({
				role: t.role === 'user' ? 'user' : 'wizard',
				text: sanitizeText(t.text, 800),
			}));
		const response = await generateOracleAsk({
			kind: 'ask',
			locale,
			question,
			seekerName,
			history,
		});
		return NextResponse.json(response);
	}

	const spreadRaw = sanitizeText(record.spreadId, 24) as SpreadId;
	const spreadId: SpreadId = VALID_SPREADS.has(spreadRaw) ? spreadRaw : 'triad';
	const spreadTitle = sanitizeText(record.spreadTitle, 96) || spreadId;

	const rawCards = Array.isArray(record.cards) ? record.cards : [];
	if (rawCards.length < 1 || rawCards.length > 5 || !rawCards.every(isValidCardPayload)) {
		return NextResponse.json({error: 'Invalid drawn cards array'}, {status: 400});
	}

	if (record.kind === 'followup') {
		const followUpQuestion = sanitizeText(record.followUpQuestion, 400);
		if (!followUpQuestion) {
			return NextResponse.json({error: 'Missing follow-up question'}, {status: 400});
		}
		const rawHistory = Array.isArray(record.history) ? record.history : [];
		const history: OracleFollowUpTurn[] = rawHistory
			.filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
			.slice(-6)
			.map((t) => ({
				role: t.role === 'user' ? 'user' : 'wizard',
				text: sanitizeText(t.text, 800),
			}));

		const response = await generateOracleFollowUp({
			kind: 'followup',
			locale,
			spreadId,
			spreadTitle,
			question,
			seekerName,
			cards: rawCards,
			priorSynthesis: sanitizeText(record.priorSynthesis, 1800),
			history,
			followUpQuestion,
		});
		return NextResponse.json(response);
	}

	const response = await generateOracleReading({
		kind: 'reading',
		locale,
		spreadId,
		spreadTitle,
		question,
		seekerName,
		cards: rawCards,
	});

	return NextResponse.json(response);
}
