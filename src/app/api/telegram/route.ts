import {NextResponse} from 'next/server';
import {getSiteUrl} from '@/lib/site';
import type {Locale} from '@/i18n/routing';

interface TelegramUpdate {
	message?: {
		chat?: {id: number};
		from?: {first_name?: string; language_code?: string};
		text?: string;
	};
}

function pickLocale(languageCode?: string): Locale {
	const norm = (languageCode ?? '').toLowerCase();
	if (norm.startsWith('be')) return 'be';
	if (norm.startsWith('en')) return 'en';
	return 'ru';
}

const BOT_COPY: Record<
	Locale,
	{greeting: (name: string) => string; help: string; openAltar: string; openDeck: string}
> = {
	ru: {
		greeting: (name) =>
			`✦ <b>Арканум · Зеркало Судьбы</b>\n\nПриветствую, ${name}. Семьдесят восемь гравированных пластин 1909 года и Звездочёт Аурелий готовы к раскладу.\n\nВыберите ритуал прямо внутри Telegram:`,
		help: 'Команды:\n/start — открыть Алтарь Таро\n/daily — Карта Дня\n/fate — Триада Судьбы',
		openAltar: '✦ Открыть Алтарь Арканум',
		openDeck: 'Кодекс 78 Арканов',
	},
	be: {
		greeting: (name) =>
			`✦ <b>Арканум · Люстэрка Лёсу</b>\n\nВітаю, ${name}. Семдзесят восем гравіраваных пласцін 1909 года і Звездар Аўрэлій гатовыя да раскладу.\n\nАбярыце рытуал непасрэдна ў Telegram:`,
		help: 'Каманды:\n/start — адкрыць Алтар Таро\n/daily — Карта Дня\n/fate — Трыяда Лёсу',
		openAltar: '✦ Адкрыць Алтар Арканум',
		openDeck: 'Кодэкс 78 Арканаў',
	},
	en: {
		greeting: (name) =>
			`✦ <b>Arcanum · Mirror of Fate</b>\n\nWelcome, ${name}. Seventy-eight engraved 1909 Tarot plates and Stargazer Aurelius await your inquiry.\n\nEnter the sanctuary inside Telegram:`,
		help: 'Commands:\n/start — Open the Tarot Altar\n/daily — Card of the Day\n/fate — Triad of Fate',
		openAltar: '✦ Open Arcanum Altar',
		openDeck: '78 Arcana Compendium',
	},
};

export async function POST(request: Request) {
	const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
	if (!botToken) {
		return NextResponse.json(
			{ok: false, reason: 'TELEGRAM_BOT_TOKEN is not configured'},
			{status: 503},
		);
	}

	const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
	if (expectedSecret) {
		const provided = request.headers.get('x-telegram-bot-api-secret-token');
		if (provided !== expectedSecret) {
			return NextResponse.json({ok: false, reason: 'Unauthorized webhook'}, {status: 401});
		}
	}

	let update: TelegramUpdate;
	try {
		update = (await request.json()) as TelegramUpdate;
	} catch {
		return NextResponse.json({ok: false}, {status: 400});
	}

	const chatId = update.message?.chat?.id;
	const rawText = update.message?.text?.trim() ?? '';
	if (!chatId || !rawText) {
		return NextResponse.json({ok: true});
	}

	const locale = pickLocale(update.message?.from?.language_code);
	const copy = BOT_COPY[locale];
	const firstName = update.message?.from?.first_name?.trim() || 'Искатель';
	const siteUrl = getSiteUrl();

	const spreadQuery = rawText.startsWith('/daily')
		? '?spread=daily'
		: rawText.startsWith('/fate')
			? '?spread=triad'
			: '';

	const text = rawText.startsWith('/help') ? copy.help : copy.greeting(firstName);

	await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
		method: 'POST',
		headers: {'Content-Type': 'application/json'},
		body: JSON.stringify({
			chat_id: chatId,
			text,
			parse_mode: 'HTML',
			reply_markup: {
				inline_keyboard: [
					[
						{
							text: copy.openAltar,
							web_app: {url: `${siteUrl}/${locale}${spreadQuery}`},
						},
					],
					[
						{
							text: copy.openDeck,
							web_app: {url: `${siteUrl}/${locale}/deck`},
						},
					],
				],
			},
		}),
	});

	return NextResponse.json({ok: true});
}
