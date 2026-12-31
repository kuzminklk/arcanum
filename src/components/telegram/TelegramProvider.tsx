'use client';

import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useSyncExternalStore,
	type ReactNode,
} from 'react';
import {usePathname, useRouter} from '@/i18n/navigation';
import {
	getTelegramWebApp,
	isInsideTelegram,
	syncTelegramChrome,
	triggerHaptic,
	type TelegramUser,
} from '@/lib/telegram';

export type ThemeMode = 'dark' | 'light';

interface TelegramContextValue {
	insideTelegram: boolean;
	user: TelegramUser | null;
	startParam: string | null;
	theme: ThemeMode;
	toggleTheme: () => void;
}

const TelegramContext = createContext<TelegramContextValue>({
	insideTelegram: false,
	user: null,
	startParam: null,
	theme: 'dark',
	toggleTheme: () => undefined,
});

export function useTelegram(): TelegramContextValue {
	return useContext(TelegramContext);
}

const THEME_STORAGE_KEY = 'arcanum-theme';
const THEME_EVENT = 'arcanum-theme-change';

function readStoredTheme(): ThemeMode {
	if (typeof window === 'undefined') return 'dark';
	try {
		return window.localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
	} catch {
		return 'dark';
	}
}

function getThemeSnapshot(): ThemeMode {
	if (typeof document === 'undefined') return 'dark';
	const attr = document.documentElement.getAttribute('data-theme');
	if (attr === 'light' || attr === 'dark') return attr;
	return readStoredTheme();
}

function subscribeTheme(callback: () => void): () => void {
	if (typeof window === 'undefined') return () => {};
	const onStorage = (event: StorageEvent) => {
		if (event.key !== THEME_STORAGE_KEY) return;
		const next: ThemeMode = event.newValue === 'light' ? 'light' : 'dark';
		document.documentElement.setAttribute('data-theme', next);
		callback();
	};
	window.addEventListener(THEME_EVENT, callback);
	window.addEventListener('storage', onStorage);
	return () => {
		window.removeEventListener(THEME_EVENT, callback);
		window.removeEventListener('storage', onStorage);
	};
}

interface TgSnapshot {
	insideTelegram: boolean;
	user: TelegramUser | null;
	startParam: string | null;
}

const SERVER_TG_SNAPSHOT: TgSnapshot = {
	insideTelegram: false,
	user: null,
	startParam: null,
};

let cachedTgSnapshot: TgSnapshot = SERVER_TG_SNAPSHOT;

function getTgSnapshot(): TgSnapshot {
	if (typeof window === 'undefined') return SERVER_TG_SNAPSHOT;
	const webApp = getTelegramWebApp();
	const inside = isInsideTelegram();
	const user = webApp?.initDataUnsafe?.user ?? null;
	const startParam = webApp?.initDataUnsafe?.start_param ?? null;
	if (
		cachedTgSnapshot.insideTelegram === inside &&
		cachedTgSnapshot.user === user &&
		cachedTgSnapshot.startParam === startParam
	) {
		return cachedTgSnapshot;
	}
	cachedTgSnapshot = {insideTelegram: inside, user, startParam};
	return cachedTgSnapshot;
}

function noopSubscribe(): () => void {
	return () => {};
}

export function TelegramProvider({children}: {children: ReactNode}) {
	const theme = useSyncExternalStore<ThemeMode>(subscribeTheme, getThemeSnapshot, () => 'dark');
	const tgState = useSyncExternalStore<TgSnapshot>(
		noopSubscribe,
		getTgSnapshot,
		() => SERVER_TG_SNAPSHOT,
	);
	const pathname = usePathname();
	const router = useRouter();

	useEffect(() => {
		const root = document.documentElement;
		const savedTheme = readStoredTheme();
		if (root.getAttribute('data-theme') !== savedTheme) {
			root.setAttribute('data-theme', savedTheme);
		}
		const webApp = getTelegramWebApp();
		if (tgState.insideTelegram) {
			root.setAttribute('data-telegram', 'true');
		}
		if (!webApp) return;

		try {
			webApp.ready();
			webApp.expand();
		} catch {
			// Ignore in regular browser contexts
		}

		syncTelegramChrome(savedTheme);

		const applyInsets = () => {
			const safe = webApp.safeAreaInset;
			const contentSafe = webApp.contentSafeAreaInset;
			if (safe) {
				root.style.setProperty('--tg-safe-top', `${safe.top}px`);
				root.style.setProperty('--tg-safe-bottom', `${safe.bottom}px`);
			}
			if (contentSafe) {
				root.style.setProperty('--tg-content-safe-top', `${contentSafe.top}px`);
			}
		};

		applyInsets();
		webApp.onEvent?.('safeAreaChanged', applyInsets);
		webApp.onEvent?.('contentSafeAreaChanged', applyInsets);

		return () => {
			webApp.offEvent?.('safeAreaChanged', applyInsets);
			webApp.offEvent?.('contentSafeAreaChanged', applyInsets);
		};
	}, [tgState.insideTelegram, pathname]);

	useEffect(() => {
		const webApp = getTelegramWebApp();
		const backBtn = webApp?.BackButton;
		if (!backBtn || !isInsideTelegram()) return;

		const isRoot = pathname === '/';
		const handleBack = () => {
			router.push('/');
		};

		if (isRoot) {
			backBtn.hide();
		} else {
			backBtn.show();
			backBtn.onClick(handleBack);
		}

		return () => {
			backBtn.offClick(handleBack);
		};
	}, [pathname, router]);

	const toggleTheme = useCallback(() => {
		const current = getThemeSnapshot();
		const next: ThemeMode = current === 'dark' ? 'light' : 'dark';
		document.documentElement.setAttribute('data-theme', next);
		try {
			window.localStorage.setItem(THEME_STORAGE_KEY, next);
		} catch {
			// Ignore storage errors
		}
		syncTelegramChrome(next);
		triggerHaptic({type: 'selection'});
		window.dispatchEvent(new Event(THEME_EVENT));
	}, []);

	const value = useMemo(
		() => ({
			insideTelegram: tgState.insideTelegram,
			user: tgState.user,
			startParam: tgState.startParam,
			theme,
			toggleTheme,
		}),
		[tgState.insideTelegram, tgState.startParam, tgState.user, theme, toggleTheme],
	);

	return <TelegramContext.Provider value={value}>{children}</TelegramContext.Provider>;
}
