export interface TelegramSafeInsets {
	top: number;
	bottom: number;
	left: number;
	right: number;
}

export interface TelegramUser {
	id: number;
	first_name: string;
	last_name?: string;
	username?: string;
	language_code?: string;
}

export interface TelegramHapticFeedback {
	impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
	notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
	selectionChanged: () => void;
}

export interface TelegramBackButton {
	isVisible: boolean;
	show: () => void;
	hide: () => void;
	onClick: (cb: () => void) => void;
	offClick: (cb: () => void) => void;
}

export interface TelegramWebApp {
	initData: string;
	initDataUnsafe?: {
		user?: TelegramUser;
		start_param?: string;
	};
	version: string;
	platform: string;
	colorScheme: 'light' | 'dark';
	isExpanded: boolean;
	safeAreaInset?: TelegramSafeInsets;
	contentSafeAreaInset?: TelegramSafeInsets;
	HapticFeedback?: TelegramHapticFeedback;
	BackButton?: TelegramBackButton;
	isVersionAtLeast: (version: string) => boolean;
	ready: () => void;
	expand: () => void;
	setHeaderColor?: (color: string) => void;
	setBackgroundColor?: (color: string) => void;
	setBottomBarColor?: (color: string) => void;
	openTelegramLink?: (url: string) => void;
	openLink?: (url: string) => void;
	onEvent?: (eventType: string, eventHandler: () => void) => void;
	offEvent?: (eventType: string, eventHandler: () => void) => void;
}

declare global {
	interface Window {
		Telegram?: {
			WebApp?: TelegramWebApp;
		};
	}
}

export function getTelegramWebApp(): TelegramWebApp | null {
	if (typeof window === 'undefined') return null;
	const webApp = window.Telegram?.WebApp;
	if (!webApp) return null;
	return webApp;
}

export function isInsideTelegram(): boolean {
	const webApp = getTelegramWebApp();
	return Boolean(webApp && (webApp.initData.length > 0 || webApp.initDataUnsafe?.user));
}

export function triggerHaptic(
	kind:
		| {type: 'impact'; style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft'}
		| {type: 'notification'; status: 'error' | 'success' | 'warning'}
		| {type: 'selection'},
): void {
	const haptics = getTelegramWebApp()?.HapticFeedback;
	if (!haptics) return;
	try {
		if (kind.type === 'impact') haptics.impactOccurred(kind.style);
		else if (kind.type === 'notification') haptics.notificationOccurred(kind.status);
		else haptics.selectionChanged();
	} catch {
		// Ignore haptic errors on unsupported platforms
	}
}

export function syncTelegramChrome(theme: 'dark' | 'light'): void {
	const webApp = getTelegramWebApp();
	if (!webApp) return;
	const surface = theme === 'light' ? '#f4ecdd' : '#0b090e';
	try {
		webApp.setHeaderColor?.(surface);
		webApp.setBackgroundColor?.(surface);
		webApp.setBottomBarColor?.(surface);
	} catch {
		// Older WebApp clients may restrict arbitrary hex colours
	}
}

export function buildTelegramShareUrl(pageUrl: string, text: string): string {
	const params = new URLSearchParams({
		url: pageUrl,
		text,
	});
	return `https://t.me/share/url?${params.toString()}`;
}

export function openTelegramShare(pageUrl: string, text: string): void {
	const shareUrl = buildTelegramShareUrl(pageUrl, text);
	const webApp = getTelegramWebApp();
	if (webApp?.openTelegramLink && isInsideTelegram()) {
		webApp.openTelegramLink(shareUrl);
		return;
	}
	if (typeof window !== 'undefined') {
		window.open(shareUrl, '_blank', 'noopener,noreferrer');
	}
}
