import {NextResponse} from 'next/server';
import type {Locale} from '@/i18n/routing';
import {SITE, getSiteUrl} from '@/lib/site';
import {callBotJson, getArcanumBotToken, type TelegramUpdate} from '@/lib/telegram-bots';
import {
	detectChatLocale,
	escapeHtml,
	isHumanOrAnonymousAdmin,
	verifyWebhookSecret,
} from '@/lib/telegram-chat';

const APP_BOT_COPY: Record<
	Locale,
	{
		welcome: (name: string) => string;
		help: string;
		chatRedirect: string;
		openAltar: string;
		openDaily: string;
		openTriad: string;
		openCrossroads: string;
		openDeck: string;
		openGrimoire: string;
		talkToAurelius: string;
		openChannel: string;
	}
> = {
	ru: {
		welcome: (name) =>
			[
				`✦ <b>Арканум · Алтарь Таро</b>`,
				'',
				`Приветствую, ${escapeHtml(name)}. Этот бот открывает интерактивное приложение <b>«Арканум»</b>: тактильное тасование 78 золочёных гравюр декабря 1909 года, четыре расклада, Кодекс Арканов и Личный Гримуар.`,
				'',
				`• Нажмите кнопку ниже или синюю кнопку <b>«✦ Алтарь»</b> для запуска Mini App`,
				`• А для живой беседы о судьбе, разбора карт в чате и вопросов о проекте загляните к нашему ИИ-Звездочёту Аурелию — ${SITE.aureliumBotHandle}`,
			].join('\n'),
		help: [
			`✦ <b>Навигация Алтаря (${SITE.telegramBotHandle})</b>`,
			'',
			`/start или /altar — главный Алтарь Mini App`,
			`/daily — расклад «Карта Дня» в приложении`,
			`/fate — расклад «Триада Судьбы» в приложении`,
			`/crossroads — расклад «Перекрёсток Пяти Путей»`,
			`/deck — справочник всех 78 гравюр 1909 года`,
			`/grimoire — ваш локальный Личный Гримуар`,
			'',
			`Живой диалог со Звездочётом и быстрые карты в чате: ${SITE.aureliumBotHandle}`,
		].join('\n'),
		chatRedirect: `✦ Я храню врата в приложение <b>«Арканум»</b>. Откройте интерактивный Алтарь кнопкой ниже или напишите моему спутнику — <b>ИИ-Звездочёту Аурелию</b> (${SITE.aureliumBotHandle}), который ведёт живые беседы о Таро, судьбе и проекте!`,
		openAltar: '✦ Открыть Алтарь (Mini App)',
		openDaily: 'I · Карта Дня',
		openTriad: 'III · Триада Судьбы',
		openCrossroads: 'V · Перекрёсток Пяти Путей',
		openDeck: 'Кодекс 78 Арканов',
		openGrimoire: 'Личный Гримуар',
		talkToAurelius: '☾ Беседа с Аурелием',
		openChannel: 'Канал @arcanum_fate',
	},
	be: {
		welcome: (name) =>
			[
				`✦ <b>Арканум · Алтар Таро</b>`,
				'',
				`Вітаю, ${escapeHtml(name)}. Гэты бот адкрывае інтэрактыўную праграму <b>«Арканум»</b>: тактыльнае тасаванне 78 пазалочаных гравюр снежня 1909 года, чатыры расклады, Кодэкс Арканаў і Асабісты Грымуар.`,
				'',
				`• Націсніце кнопку ніжэй альбо <b>«✦ Алтар»</b> для запуску Mini App`,
				`• А для жывой гутаркі пра лёс, Таро і праект напішыце ШІ-Звездару Аўрэлію — ${SITE.aureliumBotHandle}`,
			].join('\n'),
		help: [
			`✦ <b>Навігацыя Алтара (${SITE.telegramBotHandle})</b>`,
			'',
			`/start альбо /altar — галоўны Алтар Mini App`,
			`/daily — расклад «Карта Дня» ў праграме`,
			`/fate — расклад «Трыяда Лёсу» ў праграме`,
			`/crossroads — расклад «Ростані Пяці Шляхоў»`,
			`/deck — даведнік усіх 78 гравюр 1909 года`,
			`/grimoire — ваш лакальны Асабісты Грымуар`,
			'',
			`Жывая размова са Звездаром у чаце: ${SITE.aureliumBotHandle}`,
		].join('\n'),
		chatRedirect: `✦ Я адчыняю браму ў праграму <b>«Арканум»</b>. Адкрыйце Алтар кнопкай ніжэй альбо звярніцеся да <b>ШІ-Звездара Аўрэлія</b> (${SITE.aureliumBotHandle}) для жывой размовы пра Таро і праект!`,
		openAltar: '✦ Адкрыць Алтар (Mini App)',
		openDaily: 'I · Карта Дня',
		openTriad: 'III · Трыяда Лёсу',
		openCrossroads: 'V · Ростані Пяці Шляхоў',
		openDeck: 'Кодэкс 78 Арканаў',
		openGrimoire: 'Асабісты Грымуар',
		talkToAurelius: '☾ Гутарка з Аўрэліем',
		openChannel: 'Канал @arcanum_fate',
	},
	en: {
		welcome: (name) =>
			[
				`✦ <b>Arcanum · Tarot Sanctuary App</b>`,
				'',
				`Welcome, ${escapeHtml(name)}. This bot is your gateway to the <b>Arcanum Mini App</b>: tactile shuffling of all 78 gilded December 1909 Tarot plates, four spreads, the Arcana Codex, and your Personal Grimoire.`,
				'',
				`• Tap below or use the <b>✦ Altar</b> Menu Button to launch the Mini App`,
				`• For live conversation, chat card draws, and questions about Tarot or the project, speak with AI Stargazer Aurelius — ${SITE.aureliumBotHandle}`,
			].join('\n'),
		help: [
			`✦ <b>Altar App Commands (${SITE.telegramBotHandle})</b>`,
			'',
			`/start or /altar — Open the main Mini App Altar`,
			`/daily — Launch Card of the Day in Mini App`,
			`/fate — Launch Triad of Fate in Mini App`,
			`/crossroads — Launch Crossroads of Five Paths`,
			`/deck — Browse the 78-Card 1909 Compendium`,
			`/grimoire — Open your device-only Grimoire`,
			'',
			`Live chat & Wizard assistance: ${SITE.aureliumBotHandle}`,
		].join('\n'),
		chatRedirect: `✦ I guard the gateway to the <b>Arcanum Mini App</b>. Launch the Altar below, or message my companion <b>Stargazer Aurelius</b> (${SITE.aureliumBotHandle}) for live dialogue about Tarot, fate, and the project!`,
		openAltar: '✦ Open Arcanum Altar (Mini App)',
		openDaily: 'I · Card of the Day',
		openTriad: 'III · Triad of Fate',
		openCrossroads: 'V · Crossroads (5)',
		openDeck: '78 Arcana Codex',
		openGrimoire: 'Personal Grimoire',
		talkToAurelius: '☾ Chat with Aurelius',
		openChannel: 'Channel @arcanum_fate',
	},
};

function buildAppBotMarkup(locale: Locale, isPrivate: boolean, subPath = '') {
	const siteUrl = getSiteUrl();
	const c = APP_BOT_COPY[locale];

	if (isPrivate) {
		return {
			inline_keyboard: [
				[
					{
						text: c.openAltar,
						web_app: {url: `${siteUrl}/${locale}${subPath}`},
					},
				],
				[
					{
						text: c.openDeck,
						web_app: {url: `${siteUrl}/${locale}/deck`},
					},
					{
						text: c.openGrimoire,
						web_app: {url: `${siteUrl}/${locale}/grimoire`},
					},
				],
				[
					{
						text: c.talkToAurelius,
						url: SITE.aureliumBotUrl,
					},
					{
						text: c.openChannel,
						url: SITE.telegramChannelUrl,
					},
				],
			],
		};
	}

	return {
		inline_keyboard: [
			[
				{
					text: c.openAltar,
					url: `${SITE.telegramBotUrl}?start=altar`,
				},
				{
					text: c.talkToAurelius,
					url: SITE.aureliumBotUrl,
				},
			],
		],
	};
}

export async function POST(request: Request) {
	const botToken = getArcanumBotToken();
	if (!botToken) {
		return NextResponse.json(
			{ok: false, reason: 'ARCANUM_TELEGRAM_BOT_TOKEN is not configured'},
			{status: 503},
		);
	}

	const providedSecret = request.headers.get('x-telegram-bot-api-secret-token');
	if (!verifyWebhookSecret(providedSecret, botToken)) {
		return NextResponse.json({ok: false, reason: 'Unauthorized webhook'}, {status: 401});
	}

	let update: TelegramUpdate;
	try {
		update = (await request.json()) as TelegramUpdate;
	} catch {
		return NextResponse.json({ok: false}, {status: 400});
	}

	const msg = update.message;
	if (!msg?.chat?.id) return NextResponse.json({ok: true});
	if (!isHumanOrAnonymousAdmin(msg.from?.id, msg.from?.is_bot, msg.is_automatic_forward)) {
		return NextResponse.json({ok: true});
	}

	const rawText = (msg.text ?? msg.caption ?? '').trim();
	if (!rawText) return NextResponse.json({ok: true});

	const isPrivate = msg.chat.type === 'private';
	const cmdMatch = rawText.match(/^\/([a-z_]+)(?:@([a-z0-9_]+))?(?:\s+(.*))?$/i);
	const command = cmdMatch ? cmdMatch[1].toLowerCase() : null;
	const targetBot = cmdMatch?.[2]?.toLowerCase();

	// In groups, Arcanum App Bot stays strictly silent except for its own explicit app commands
	if (!isPrivate) {
		if (!command) return NextResponse.json({ok: true});
		if (targetBot && targetBot !== 'arcanum_fate_bot') return NextResponse.json({ok: true});
		const appOnlyGroupCmds = new Set(['altar', 'deck', 'grimoire', 'crossroads']);
		if (!targetBot && !appOnlyGroupCmds.has(command)) {
			return NextResponse.json({ok: true});
		}
	}

	const locale = detectChatLocale(rawText, msg.from?.language_code);
	const c = APP_BOT_COPY[locale];
	const senderName =
		msg.from?.username === 'GroupAnonymousBot' || msg.from?.username === 'Channel_Bot'
			? msg.sender_chat?.title || 'Хранитель'
			: msg.from?.first_name?.trim() || 'Искатель';

	let subPath = '';
	let text = c.welcome(senderName);

	if (command === 'daily') {
		subPath = '?spread=daily';
	} else if (command === 'fate') {
		subPath = '?spread=triad';
	} else if (command === 'crossroads') {
		subPath = '?spread=crossroads';
	} else if (command === 'deck') {
		subPath = '/deck';
	} else if (command === 'grimoire') {
		subPath = '/grimoire';
	} else if (command === 'help') {
		text = c.help;
	} else if (!command) {
		text = c.chatRedirect;
	}

	await callBotJson(botToken, 'sendMessage', {
		chat_id: msg.chat.id,
		text,
		parse_mode: 'HTML',
		...(isPrivate
			? {}
			: {reply_to_message_id: msg.message_id, allow_sending_without_reply: true}),
		reply_markup: buildAppBotMarkup(locale, isPrivate, subPath),
	});

	return NextResponse.json({ok: true});
}
