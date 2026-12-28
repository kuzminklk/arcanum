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

const altarLink = (locale: Locale) =>
	`<a href="${SITE.telegramBotUrl}">${SITE.telegramBotTitle[locale]}</a>`;
const aureliusLink = (locale: Locale) =>
	`<a href="${SITE.aureliumBotUrl}">${SITE.aureliumBotTitle[locale]}</a>`;
const channelLink = (locale: Locale) =>
	`<a href="${SITE.telegramChannelUrl}">${SITE.telegramChannelTitle[locale]}</a>`;
const groupLink = (locale: Locale) =>
	`<a href="${SITE.telegramGroupInviteUrl}">${SITE.telegramGroupTitle[locale]}</a>`;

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
				`• А для живой беседы о судьбе, разбора карт в чате и вопросов о проекте загляните к нашему ИИ-Звездочёту — ${aureliusLink('ru')}`,
				`• Канал: ${channelLink('ru')} · Чат: ${groupLink('ru')}`,
			].join('\n'),
		help: [
			`✦ <b>Навигация: ${altarLink('ru')}</b>`,
			'',
			`/start или /altar — главный Алтарь Mini App`,
			`/daily — расклад «Карта Дня» в приложении`,
			`/fate — расклад «Триада Судьбы» в приложении`,
			`/crossroads — расклад «Перекрёсток Пяти Путей»`,
			`/deck — справочник всех 78 гравюр 1909 года`,
			`/grimoire — ваш локальный Личный Гримуар`,
			'',
			`Живой диалог и быстрые карты в чате: ${aureliusLink('ru')}`,
			`Канал: ${channelLink('ru')} · Чат: ${groupLink('ru')}`,
		].join('\n'),
		chatRedirect: `✦ Я храню врата в приложение <b>«Арканум»</b>. Откройте интерактивный Алтарь кнопкой ниже или напишите моему спутнику — ${aureliusLink('ru')}, который ведёт живые беседы о Таро, судьбе и проекте!`,
		openAltar: '✦ Открыть Алтарь (Mini App)',
		openDaily: 'I · Карта Дня',
		openTriad: 'III · Триада Судьбы',
		openCrossroads: 'V · Перекрёсток Пяти Путей',
		openDeck: 'Кодекс 78 Арканов',
		openGrimoire: 'Личный Гримуар',
		talkToAurelius: '☾ Звездочёт Аурелий',
		openChannel: '✦ Святилище',
	},
	be: {
		welcome: (name) =>
			[
				`✦ <b>Арканум · Алтар Таро</b>`,
				'',
				`Вітаю, ${escapeHtml(name)}. Гэты бот адкрывае інтэрактыўную праграму <b>«Арканум»</b>: тактыльнае тасаванне 78 пазалочаных гравюр снежня 1909 года, чатыры расклады, Кодэкс Арканаў і Асабісты Грымуар.`,
				'',
				`• Націсніце кнопку ніжэй альбо <b>«✦ Алтар»</b> для запуску Mini App`,
				`• А для жывой гутаркі пра лёс, Таро і праект напішыце спадарожніку — ${aureliusLink('be')}`,
				`• Канал: ${channelLink('be')} · Чат: ${groupLink('be')}`,
			].join('\n'),
		help: [
			`✦ <b>Навігацыя: ${altarLink('be')}</b>`,
			'',
			`/start альбо /altar — галоўны Алтар Mini App`,
			`/daily — расклад «Карта Дня» ў праграме`,
			`/fate — расклад «Трыяда Лёсу» ў праграме`,
			`/crossroads — расклад «Ростані Пяці Шляхоў»`,
			`/deck — даведнік усіх 78 гравюр 1909 года`,
			`/grimoire — ваш лакальны Асабісты Грымуар`,
			'',
			`Жывая размова са Звездаром у чаце: ${aureliusLink('be')}`,
			`Канал: ${channelLink('be')} · Чат: ${groupLink('be')}`,
		].join('\n'),
		chatRedirect: `✦ Я адчыняю браму ў праграму <b>«Арканум»</b>. Адкрыйце Алтар кнопкай ніжэй альбо звярніцеся да спадарожніка — ${aureliusLink('be')} — для жывой размовы пра Таро і праект!`,
		openAltar: '✦ Адкрыць Алтар (Mini App)',
		openDaily: 'I · Карта Дня',
		openTriad: 'III · Трыяда Лёсу',
		openCrossroads: 'V · Ростані Пяці Шляхоў',
		openDeck: 'Кодэкс 78 Арканаў',
		openGrimoire: 'Асабісты Грымуар',
		talkToAurelius: '☾ Звездар Аўрэлій',
		openChannel: '✦ Свяцілішча',
	},
	en: {
		welcome: (name) =>
			[
				`✦ <b>Arcanum · Tarot Sanctuary App</b>`,
				'',
				`Welcome, ${escapeHtml(name)}. This bot is your gateway to the <b>Arcanum Mini App</b>: tactile shuffling of all 78 gilded December 1909 Tarot plates, four spreads, the Arcana Codex, and your Personal Grimoire.`,
				'',
				`• Tap below or use the <b>✦ Altar</b> Menu Button to launch the Mini App`,
				`• For live conversation, chat card draws, and questions about Tarot or the project, speak with ${aureliusLink('en')}`,
				`• Channel: ${channelLink('en')} · Chat: ${groupLink('en')}`,
			].join('\n'),
		help: [
			`✦ <b>Navigation: ${altarLink('en')}</b>`,
			'',
			`/start or /altar — Open the main Mini App Altar`,
			`/daily — Launch Card of the Day in Mini App`,
			`/fate — Launch Triad of Fate in Mini App`,
			`/crossroads — Launch Crossroads of Five Paths`,
			`/deck — Browse the 78-Card 1909 Compendium`,
			`/grimoire — Open your device-only Grimoire`,
			'',
			`Live chat & Wizard assistance: ${aureliusLink('en')}`,
			`Channel: ${channelLink('en')} · Chat: ${groupLink('en')}`,
		].join('\n'),
		chatRedirect: `✦ I guard the gateway to the <b>Arcanum Mini App</b>. Launch the Altar below, or message my companion ${aureliusLink('en')} for live dialogue about Tarot, fate, and the project!`,
		openAltar: '✦ Open Arcanum Altar (Mini App)',
		openDaily: 'I · Card of the Day',
		openTriad: 'III · Triad of Fate',
		openCrossroads: 'V · Crossroads (5)',
		openDeck: '78 Arcana Codex',
		openGrimoire: 'Personal Grimoire',
		talkToAurelius: '☾ Stargazer Aurelius',
		openChannel: '✦ Sanctuary',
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

	const replyOpts = isPrivate
		? {}
		: {reply_to_message_id: msg.message_id, allow_sending_without_reply: true};
	const markup = buildAppBotMarkup(locale, isPrivate, subPath);

	if (command === 'start' || command === 'altar') {
		const photoRes = await callBotJson(botToken, 'sendPhoto', {
			chat_id: msg.chat.id,
			photo: `${getSiteUrl()}/og/${locale}.png`,
			caption: text,
			parse_mode: 'HTML',
			...replyOpts,
			reply_markup: markup,
		});
		if (photoRes.ok) {
			return NextResponse.json({ok: true});
		}
	}

	await callBotJson(botToken, 'sendMessage', {
		chat_id: msg.chat.id,
		text,
		parse_mode: 'HTML',
		disable_web_page_preview: true,
		...replyOpts,
		reply_markup: markup,
	});

	return NextResponse.json({ok: true});
}
