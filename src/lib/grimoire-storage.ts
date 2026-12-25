import type {Locale} from '@/i18n/routing';
import type {SpreadId, VerdictPolarity} from '@/content/tarot/types';

export interface SavedReadingCard {
	slug: string;
	name: string;
	roman: string;
	reversed: boolean;
	positionLabel: string;
}

export interface OracleChatMessage {
	role: 'user' | 'wizard';
	text: string;
	createdAt: string;
}

export interface SavedGrimoireEntry {
	id: string;
	createdAt: string;
	locale: Locale;
	spreadId: SpreadId;
	spreadTitle: string;
	question: string;
	lunarLabel: string;
	engineMode: 'llm' | 'symbolic';
	verdict?: VerdictPolarity;
	cards: SavedReadingCard[];
	invocation: string;
	positions: Array<{positionLabel: string; cardTitle: string; reading: string}>;
	synthesis: string;
	counsel: string;
	followUps: OracleChatMessage[];
}

const GRIMOIRE_KEY = 'arcanum-grimoire-v1';
const GRIMOIRE_EVENT = 'arcanum-grimoire-change';
const BYOK_KEY = 'arcanum-oracle-key-v1';
const BYOK_EVENT = 'arcanum-oracle-key-change';
const MAX_ENTRIES = 60;

const EMPTY_ENTRIES: SavedGrimoireEntry[] = [];
let cachedRawGrimoire: string | null = null;
let cachedParsedGrimoire: SavedGrimoireEntry[] = EMPTY_ENTRIES;

export function getGrimoireServerSnapshot(): SavedGrimoireEntry[] {
	return EMPTY_ENTRIES;
}

export function loadGrimoireEntries(): SavedGrimoireEntry[] {
	if (typeof window === 'undefined') return EMPTY_ENTRIES;
	try {
		const raw = window.localStorage.getItem(GRIMOIRE_KEY);
		if (raw === cachedRawGrimoire) return cachedParsedGrimoire;
		cachedRawGrimoire = raw;
		if (!raw) {
			cachedParsedGrimoire = EMPTY_ENTRIES;
			return EMPTY_ENTRIES;
		}
		const parsed = JSON.parse(raw) as unknown;
		cachedParsedGrimoire = Array.isArray(parsed)
			? (parsed as SavedGrimoireEntry[])
			: EMPTY_ENTRIES;
		return cachedParsedGrimoire;
	} catch {
		return EMPTY_ENTRIES;
	}
}

export function subscribeGrimoire(callback: () => void): () => void {
	if (typeof window === 'undefined') return () => {};
	const onStorage = (e: StorageEvent) => {
		if (e.key === GRIMOIRE_KEY) callback();
	};
	window.addEventListener(GRIMOIRE_EVENT, callback);
	window.addEventListener('storage', onStorage);
	return () => {
		window.removeEventListener(GRIMOIRE_EVENT, callback);
		window.removeEventListener('storage', onStorage);
	};
}

export function saveGrimoireEntry(entry: SavedGrimoireEntry): SavedGrimoireEntry[] {
	if (typeof window === 'undefined') return EMPTY_ENTRIES;
	const current = loadGrimoireEntries().filter((item) => item.id !== entry.id);
	const next = [entry, ...current].slice(0, MAX_ENTRIES);
	try {
		window.localStorage.setItem(GRIMOIRE_KEY, JSON.stringify(next));
		window.dispatchEvent(new Event(GRIMOIRE_EVENT));
	} catch {
		// Ignore quota errors
	}
	return next;
}

export function deleteGrimoireEntry(id: string): SavedGrimoireEntry[] {
	if (typeof window === 'undefined') return EMPTY_ENTRIES;
	const next = loadGrimoireEntries().filter((item) => item.id !== id);
	try {
		window.localStorage.setItem(GRIMOIRE_KEY, JSON.stringify(next));
		window.dispatchEvent(new Event(GRIMOIRE_EVENT));
	} catch {
		// Ignore storage errors
	}
	return next;
}

export function clearGrimoireEntries(): void {
	if (typeof window === 'undefined') return;
	try {
		window.localStorage.removeItem(GRIMOIRE_KEY);
		window.dispatchEvent(new Event(GRIMOIRE_EVENT));
	} catch {
		// Ignore storage errors
	}
}

export function loadPersonalApiKey(): string {
	if (typeof window === 'undefined') return '';
	try {
		return window.localStorage.getItem(BYOK_KEY) ?? '';
	} catch {
		return '';
	}
}

export function subscribePersonalApiKey(callback: () => void): () => void {
	if (typeof window === 'undefined') return () => {};
	const onStorage = (e: StorageEvent) => {
		if (e.key === BYOK_KEY) callback();
	};
	window.addEventListener(BYOK_EVENT, callback);
	window.addEventListener('storage', onStorage);
	return () => {
		window.removeEventListener(BYOK_EVENT, callback);
		window.removeEventListener('storage', onStorage);
	};
}

export function savePersonalApiKey(apiKey: string): void {
	if (typeof window === 'undefined') return;
	try {
		const trimmed = apiKey.trim();
		if (!trimmed) window.localStorage.removeItem(BYOK_KEY);
		else window.localStorage.setItem(BYOK_KEY, trimmed);
		window.dispatchEvent(new Event(BYOK_EVENT));
	} catch {
		// Ignore storage errors
	}
}
