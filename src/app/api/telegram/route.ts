import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {NextResponse} from 'next/server';
import {SITE, getSiteUrl} from '@/lib/site';
import {
	deriveWebhookSecret,
	detectChatLocale,
	drawQuickChatCard,
	escapeHtml,
	formatProjectOverview,
	generateTelegramChatReply,
	pickDiscussionTopic,
	shouldBotRespondInChat,
	verifyWebhookSecret,
} from '@/lib/telegram-chat';
import type {Locale} from '@/i18n/routing';

interface TelegramUserObj {
	id: number;
	is_bot?: boolean;
	first_name?: string;
	username?: string;
	language_code?: string;
}

interface TelegramMessageObj {
	message_id: number;
	chat: {
		id: number;
		type: 'private' | 'group' | 'supergroup' | 'channel' | string;
		title?: string;
		username?: string;
	};
	from?: TelegramUserObj;
	sender_chat?: {id: number; type: string};
	is_automatic_forward?: boolean;
	text?: string;
	caption?: string;
	new_chat_members?: TelegramUserObj[];
	reply_to_message?: {
		message_id: number;
		from?: TelegramUserObj;
		is_automatic_forward?: boolean;
		text?: string;
		caption?: string;
	};
}

interface TelegramUpdate {
	update_id?: number;
	message?: TelegramMessageObj;
}

const BOT_COPY: Record<
	Locale,
	{
		startGreeting: (name: string) => string;
		fatePrompt: string;
		help: string;
		groupWelcome: (names: string) => string;
		topicPrefix: string;
		openAltar: string;
		openDeck: string;
		openChannel: string;
	}
> = {
	ru: {
		startGreeting: (name) =>
			[
				`✦ <b>Арканум · Зеркало Судьбы</b>`,
				'',
				`Приветствую у обсерватории, ${escapeHtml(name)}. Я — Звездочёт Аурелий, хранитель 78 золочёных гравюр Таро декабря 1909 года.`,
				'',
				`• Откройте <b>Mini App Алтарь</b> кнопкой ниже для полного расклада с тактильным тасованием`,
				`• Или просто <b>напишите мне прямо в этот чат</b> — обсудим символику любого Аркана, вытянем Карту Дня (/daily) или поговорим о том, как устроен проект «Арканум»!`,
				'',
				`Скажите, с каким вопросом или интересом вы заглянули сегодня — хотите испытать расклад или побеседовать о Таро и самом проекте?`,
			].join('\n'),
		fatePrompt:
			'✦ <b>Триада Судьбы</b> связывает корни прошлого, горнило настоящего и созревающий горизонт. Откройте Алтарь, чтобы перетасовать 78 пластин лично:',
		help: [
			`✦ <b>Как общаться со Звездочётом Аурелием</b>`,
			'',
			`/start — открыть Алтарь Mini App и начать беседу`,
			`/daily — вытянуть Карту Дня с гравюрой 1909 года прямо в чате`,
			`/fate — расклад «Триада Судьбы» на Алтаре`,
			`/topic — вопрос для размышления и дискуссии о Таро`,
			`/about — как устроен проект «Арканум», офорт и открытый код`,
			'',
			`В личном чате и в гостиной канала (${SITE.telegramChannelHandle}) со мной можно свободно разговаривать обычными сообщениями на русском, белорусском и английском языках.`,
		].join('\n'),
		groupWelcome: (names) =>
			[
				`✦ Добро пожаловать в гостиную святилища «Арканум», <b>${escapeHtml(names)}</b>!`,
				'',
				`Я — ИИ-Звездочёт Аурелий (${SITE.telegramBotHandle}). Здесь мы обсуждаем символику 78 гравюр Памелы Колман Смит 1909 года, делимся раскладами и идеями по развитию проекта.`,
				'',
				`Расскажите для знакомства: давно ли вы знакомы с Таро, и какой Аркан или расклад вам сейчас любопытнее всего?`,
			].join('\n'),
		topicPrefix: '✦ <b>Вопрос Звездочёта к беседе</b>\n\n',
		openAltar: '✦ Открыть Алтарь Арканум',
		openDeck: 'Кодекс 78 Арканов',
		openChannel: 'Канал @arcanum_fate',
	},
	be: {
		startGreeting: (name) =>
			[
				`✦ <b>Арканум · Люстэрка Лёсу</b>`,
				'',
				`Вітаю каля абсерваторыі, ${escapeHtml(name)}. Я — Звездар Аўрэлій, захавальнік 78 пазалочаных гравюр Таро снежня 1909 года.`,
				'',
				`• Адкрыйце <b>Mini App Алтар</b> кнопкай ніжэй для поўнага раскладу з тактыльным тасаваннем`,
				`• Альбо проста <b>напішыце мне ў гэты чат</b> — абмяркуем сімволіку любога Аркана, выцягнем Карту Дня (/daily) ці пагаворым пра тое, як пабудаваны праект «Арканум»!`,
				'',
				`Скажыце, што прывяло вас сёння да люстэрка — жаданне зрабіць расклад альбо цікавасць да сімволікі Таро і самога праекта?`,
			].join('\n'),
		fatePrompt:
			'✦ <b>Трыяда Лёсу</b> злучае выток мінулага, гарніла цяперашняга і наступны далягляд. Адкрыйце Алтар, каб ператасаваць 78 пласцін уласнаручна:',
		help: [
			`✦ <b>Як размаўляць са Звездаром Аўрэліем</b>`,
			'',
			`/start — адкрыць Алтар Mini App і пачаць гутарку`,
			`/daily — выцягнуць Карту Дня з гравюрай 1909 года ў чаце`,
			`/fate — расклад «Трыяда Лёсу» на Алтары`,
			`/topic — пытанне для роздуму і дыскусіі пра Таро`,
			`/about — пра праект «Арканум», афорт і адкрыты код`,
			'',
			`У асабістым чаце і ў суполцы канала (${SITE.telegramChannelHandle}) са мной можна свабодна гутарыць звычайнымі паведамленнямі па-беларуску, па-руску і па-англійску.`,
		].join('\n'),
		groupWelcome: (names) =>
			[
				`✦ Сардэчна запрашаем у гасціную «Арканума», <b>${escapeHtml(names)}</b>!`,
				'',
				`Я — ШІ-Звездар Аўрэлій (${SITE.telegramBotHandle}). Тут мы абмяркоўваем сімволіку 78 гравюр 1909 года, дзелімся раскладамі і ідэямі па развіцці праекта.`,
				'',
				`Падзяліцеся для знаёмства: ці даўно вы цікавіцеся Таро і які Аркан вам цяпер найбольш блізкі?`,
			].join('\n'),
		topicPrefix: '✦ <b>Пытанне Звездара да размовы</b>\n\n',
		openAltar: '✦ Адкрыць Алтар Арканум',
		openDeck: 'Кодэкс 78 Арканаў',
		openChannel: 'Канал @arcanum_fate',
	},
	en: {
		startGreeting: (name) =>
			[
				`✦ <b>Arcanum · Mirror of Fate</b>`,
				'',
				`Welcome to the observatory, ${escapeHtml(name)}. I am Stargazer Aurelius, keeper of the 78 gilded December 1909 Tarot plates.`,
				'',
				`• Launch the <b>Mini App Altar</b> below for a full tactile spread`,
				`• Or simply <b>write to me right here in chat</b> — we can explore any Arcana’s symbolism, draw a live Card of the Day (/daily), or discuss how the Arcanum project is crafted!`,
				'',
				`What brings you before the mirror today — a personal inquiry for the plates, curiosity about Tarot archetypes, or the engineering behind Arcanum?`,
			].join('\n'),
		fatePrompt:
			'✦ <b>The Triad of Fate</b> links the roots of the past, the crucible of the present, and the emerging horizon. Enter the Altar to shuffle all 78 plates:',
		help: [
			`✦ <b>Conversing with Stargazer Aurelius</b>`,
			'',
			`/start — Open the Mini App Altar & begin a dialogue`,
			`/daily — Draw a live 1909 Card of the Day right inside chat`,
			`/fate — Launch the Triad of Fate spread`,
			`/topic — Receive a Tarot or project discussion prompt`,
			`/about — Story, 1909 provenance & open-source architecture of Arcanum`,
			'',
			`You can talk with me freely in plain messages in Russian, Belarusian, or English — both in private DMs and in the ${SITE.telegramChannelHandle} community chat.`,
		].join('\n'),
		groupWelcome: (names) =>
			[
				`✦ Welcome to the Arcanum sanctuary parlour, <b>${escapeHtml(names)}</b>!`,
				'',
				`I am AI Stargazer Aurelius (${SITE.telegramBotHandle}). Here we explore the 78 engraved 1909 Pamela Colman Smith plates, compare spreads, and shape the project together.`,
				'',
				`To break the ice: how did your curiosity about Tarot begin, and which Arcana plate intrigues you most right now?`,
			].join('\n'),
		topicPrefix: '✦ <b>Stargazer’s Discussion Prompt</b>\n\n',
		openAltar: '✦ Open Arcanum Altar',
		openDeck: '78 Arcana Compendium',
		openChannel: 'Channel @arcanum_fate',
	},
};

function buildNavigationMarkup(locale: Locale, isPrivate: boolean, spreadQuery = '') {
	const siteUrl = getSiteUrl();
	const copy = BOT_COPY[locale];

	if (isPrivate) {
		return {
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
					{
						text: copy.openChannel,
						url: SITE.telegramChannelUrl,
					},
				],
			],
		};
	}

	// Group & supergroup chats do not permit `web_app` inline buttons in Telegram Bot API
	return {
		inline_keyboard: [
			[
				{
					text: copy.openAltar,
					url: `${SITE.telegramBotUrl}?start=altar`,
				},
				{
					text: copy.openDeck,
					url: `${siteUrl}/${locale}/deck`,
				},
			],
		],
	};
}

async function callBotJson(botToken: string, method: string, payload: Record<string, unknown>) {
	const res = await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
		method: 'POST',
		headers: {'Content-Type': 'application/json'},
		body: JSON.stringify(payload),
	});
	return (await res.json()) as {ok: boolean; description?: string; result?: unknown};
}

async function uploadChatPhotoFromDisk(
	botToken: string,
	chatId: number,
	relativePublicPath: string,
) {
	const bytes = await readFile(join(process.cwd(), 'public', relativePublicPath));
	const form = new FormData();
	form.append('chat_id', String(chatId));
	form.append('photo', new Blob([bytes], {type: 'image/png'}), 'icon.png');
	const res = await fetch(`https://api.telegram.org/bot${botToken}/setChatPhoto`, {
		method: 'POST',
		body: form,
	});
	return (await res.json()) as {ok: boolean; description?: string};
}

/**
 * Hardcoded, zero-user-input idempotent synchronizer that configures
 * `@arcanum_fate_bot`, `@arcanum_fate` channel, and `Чат Арканум` group
 * directly from Vercel's `TELEGRAM_BOT_TOKEN`.
 */
export async function GET(request: Request) {
	const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
	const llmConfigured = Boolean(
		process.env.DEEPSEEK_API_KEY?.trim() ||
		process.env.GEMINI_API_KEY?.trim() ||
		process.env.OPENAI_API_KEY?.trim() ||
		process.env.ORACLE_API_KEY?.trim(),
	);

	if (!botToken) {
		return NextResponse.json({ok: false, botConfigured: false, llmConfigured}, {status: 503});
	}

	const url = new URL(request.url);
	if (url.searchParams.get('sync') !== '1') {
		return NextResponse.json({
			ok: true,
			botConfigured: true,
			llmConfigured,
			bot: SITE.telegramBotHandle,
			channel: SITE.telegramChannelHandle,
		});
	}

	const updatePhotos = url.searchParams.get('photos') === '1';
	const siteUrl = getSiteUrl();
	const webhookSecret =
		process.env.TELEGRAM_WEBHOOK_SECRET?.trim() || deriveWebhookSecret(botToken);

	const results: Record<string, unknown> = {};

	const ruCommands = [
		{command: 'start', description: 'Открыть Алтарь Таро и начать беседу'},
		{command: 'daily', description: 'Вытянуть Карту Дня прямо в чате'},
		{command: 'fate', description: 'Расклад Триада Судьбы на Алтаре'},
		{command: 'topic', description: 'Вопрос к беседе от Звездочёта Аурелия'},
		{command: 'about', description: 'О проекте «Арканум», офорте 1909 года и коде'},
		{command: 'help', description: 'Подсказка по возможностям Аурелия'},
	];
	const beCommands = [
		{command: 'start', description: 'Адкрыць Алтар Таро і пачаць гутарку'},
		{command: 'daily', description: 'Выцягнуць Карту Дня непасрэдна ў чаце'},
		{command: 'fate', description: 'Расклад Трыяда Лёсу на Алтары'},
		{command: 'topic', description: 'Пытанне да размовы ад Звездара Аўрэлія'},
		{command: 'about', description: 'Пра праект «Арканум», афорт 1909 года і код'},
		{command: 'help', description: 'Даведка па магчымасцях Аўрэлія'},
	];
	const enCommands = [
		{command: 'start', description: 'Open Tarot Altar & converse with Aurelius'},
		{command: 'daily', description: 'Draw a 1909 Card of the Day in chat'},
		{command: 'fate', description: 'Triad of Fate spread at the Altar'},
		{command: 'topic', description: 'Tarot & project discussion prompt'},
		{command: 'about', description: 'About Arcanum, 1909 plates & open code'},
		{command: 'help', description: 'Guide to Stargazer Aurelius'},
	];

	results.commandsRu = await callBotJson(botToken, 'setMyCommands', {
		language_code: 'ru',
		commands: ruCommands,
	});
	results.commandsBe = await callBotJson(botToken, 'setMyCommands', {
		language_code: 'be',
		commands: beCommands,
	});
	results.commandsDefault = await callBotJson(botToken, 'setMyCommands', {
		commands: enCommands,
	});
	results.commandsGroupRu = await callBotJson(botToken, 'setMyCommands', {
		scope: {type: 'all_group_chats'},
		language_code: 'ru',
		commands: ruCommands,
	});
	results.commandsGroupDefault = await callBotJson(botToken, 'setMyCommands', {
		scope: {type: 'all_group_chats'},
		commands: ruCommands,
	});

	results.shortDescRu = await callBotJson(botToken, 'setMyShortDescription', {
		language_code: 'ru',
		short_description:
			'ИИ-Звездочёт Аурелий и 78 гравированных Арканов Таро 1909 года. Mini App расклады и живые беседы. Канал: @arcanum_fate',
	});
	results.shortDescBe = await callBotJson(botToken, 'setMyShortDescription', {
		language_code: 'be',
		short_description:
			'ШІ-Звездар Аўрэлій і 78 гравіраваных Арканаў Таро 1909 года. Mini App расклады і жывыя гутаркі. Канал: @arcanum_fate',
	});
	results.shortDescDefault = await callBotJson(botToken, 'setMyShortDescription', {
		short_description:
			'AI Stargazer Aurelius & 78 engraved 1909 Tarot plates. Mini App spreads & live Tarot dialogue. Channel: @arcanum_fate',
	});

	results.descRu = await callBotJson(botToken, 'setMyDescription', {
		language_code: 'ru',
		description: [
			'✦ Арканум · Зеркало Судьбы и ИИ-Звездочёт Аурелий',
			'',
			'78 золочёных гравюр Памелы Колман Смит (1909), четыре расклада, фаза Луны и Личный Гримуар без куки и трекеров.',
			'',
			'• Нажмите «✦ Алтарь» для расклада в Mini App',
			'• Или напишите мне прямо в чат — обсудим любой Аркан, вытянем Карту Дня (/daily) и поговорим о проекте!',
			'',
			'Канал: @arcanum_fate',
		].join('\n'),
	});
	results.descBe = await callBotJson(botToken, 'setMyDescription', {
		language_code: 'be',
		description: [
			'✦ Арканум · Люстэрка Лёсу і ШІ-Звездар Аўрэлій',
			'',
			'78 пазалочаных гравюр Памелы Колман Сміт (1909), чатыры расклады, фаза Месяца і Асабісты Грымуар без кукі і трэкераў.',
			'',
			'• Націсніце «✦ Алтар» для раскладу ў Mini App',
			'• Альбо напішыце мне ў чат — абмяркуем любы Аркан, выцягнем Карту Дня (/daily) і пагаворым пра праект!',
			'',
			'Канал: @arcanum_fate',
		].join('\n'),
	});
	results.descDefault = await callBotJson(botToken, 'setMyDescription', {
		description: [
			'✦ Arcanum · Mirror of Fate & AI Stargazer Aurelius',
			'',
			'78 gilded 1909 Pamela Colman Smith Tarot plates, four spreads, lunar telemetry, and a local-only Grimoire.',
			'',
			'• Open the Mini App Altar for tactile spreads',
			'• Or write to me in chat to discuss Tarot archetypes, draw /daily, and explore the project!',
			'',
			'Channel: @arcanum_fate',
		].join('\n'),
	});

	results.menuButton = await callBotJson(botToken, 'setChatMenuButton', {
		menu_button: {
			type: 'web_app',
			text: '✦ Алтарь',
			web_app: {url: `${siteUrl}/ru`},
		},
	});

	results.channelDesc = await callBotJson(botToken, 'setChatDescription', {
		chat_id: SITE.telegramChannelId,
		description:
			'Трёхъязычное святилище Таро и ИИ-Звездочёт Аурелий. 78 золочёных гравюр 1909 года, разборы Арканов, расклады и открытая инженерия. Алтарь: @arcanum_fate_bot · Сайт: arcanum-fate.vercel.app',
	});

	results.groupDesc = await callBotJson(botToken, 'setChatDescription', {
		chat_id: SITE.telegramGroupId,
		description:
			'Гостиная святилища @arcanum_fate. Обсуждаем символику 78 Арканов Таро, делимся раскладами и идеями по проекту. В чате беседует ИИ-Звездочёт Аурелий (@arcanum_fate_bot) — задавайте вопросы!',
	});

	const chMeta = (await callBotJson(botToken, 'getChat', {
		chat_id: SITE.telegramChannelId,
	})) as {ok: boolean; result?: {photo?: unknown; pinned_message?: unknown}};

	const grMeta = (await callBotJson(botToken, 'getChat', {
		chat_id: SITE.telegramGroupId,
	})) as {ok: boolean; result?: {photo?: unknown; pinned_message?: unknown}};

	if (chMeta.ok && !chMeta.result?.pinned_message) {
		results.channelPin = await callBotJson(botToken, 'pinChatMessage', {
			chat_id: SITE.telegramChannelId,
			message_id: 3,
			disable_notification: true,
		});
	}

	if (grMeta.ok && !grMeta.result?.pinned_message) {
		results.groupPin = await callBotJson(botToken, 'pinChatMessage', {
			chat_id: SITE.telegramGroupId,
			message_id: 9,
			disable_notification: true,
		});
	}

	if (updatePhotos) {
		if (chMeta.ok && !chMeta.result?.photo) {
			results.channelPhoto = await uploadChatPhotoFromDisk(
				botToken,
				SITE.telegramChannelId,
				'brand/telegram-channel-icon.png',
			);
		} else {
			results.channelPhoto = {skipped: 'already_set'};
		}

		if (grMeta.ok && !grMeta.result?.photo) {
			results.groupPhoto = await uploadChatPhotoFromDisk(
				botToken,
				SITE.telegramGroupId,
				'brand/telegram-group-icon.png',
			);
		} else {
			results.groupPhoto = {skipped: 'already_set'};
		}
	}

	const whInfo = (await callBotJson(botToken, 'getWebhookInfo', {})) as {
		ok: boolean;
		result?: {url?: string};
	};
	if (whInfo.result?.url !== `${siteUrl}/api/telegram`) {
		results.webhook = await callBotJson(botToken, 'setWebhook', {
			url: `${siteUrl}/api/telegram`,
			secret_token: webhookSecret,
			allowed_updates: ['message', 'edited_message', 'callback_query', 'my_chat_member'],
			drop_pending_updates: false,
		});
	} else {
		results.webhook = {ok: true, skipped: 'already_configured'};
	}

	return NextResponse.json({
		ok: true,
		llmConfigured,
		results,
	});
}

export async function POST(request: Request) {
	const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
	if (!botToken) {
		return NextResponse.json(
			{ok: false, reason: 'TELEGRAM_BOT_TOKEN is not configured'},
			{status: 503},
		);
	}

	const providedSecret = request.headers.get('x-telegram-bot-api-secret-token');
	if (!verifyWebhookSecret(providedSecret, botToken, process.env.TELEGRAM_WEBHOOK_SECRET)) {
		return NextResponse.json({ok: false, reason: 'Unauthorized webhook'}, {status: 401});
	}

	let update: TelegramUpdate;
	try {
		update = (await request.json()) as TelegramUpdate;
	} catch {
		return NextResponse.json({ok: false}, {status: 400});
	}

	const msg = update.message;
	if (!msg?.chat?.id) {
		return NextResponse.json({ok: true});
	}

	const chatId = msg.chat.id;
	const chatType = msg.chat.type;
	const isPrivate = chatType === 'private';

	// 1. Greet newly joined human members in «Чат Арканум»
	if (Array.isArray(msg.new_chat_members) && msg.new_chat_members.length > 0) {
		const humans = msg.new_chat_members.filter((m) => !m.is_bot);
		if (humans.length > 0) {
			const locale = detectChatLocale('', humans[0].language_code);
			const names = humans.map((h) => h.first_name?.trim() || 'Искатель').join(', ');
			await callBotJson(botToken, 'sendMessage', {
				chat_id: chatId,
				text: BOT_COPY[locale].groupWelcome(names),
				parse_mode: 'HTML',
				reply_to_message_id: msg.message_id,
				reply_markup: buildNavigationMarkup(locale, false),
			});
		}
		return NextResponse.json({ok: true});
	}

	const rawText = (msg.text ?? msg.caption ?? '').trim();
	if (!rawText) {
		return NextResponse.json({ok: true});
	}

	const shouldReply = shouldBotRespondInChat({
		chatType,
		botUsername: 'arcanum_fate_bot',
		botId: SITE.telegramBotId,
		text: rawText,
		fromIsBot: msg.from?.is_bot,
		isAutomaticForward: msg.is_automatic_forward,
		hasSenderChat: Boolean(msg.sender_chat),
		replyToFromId: msg.reply_to_message?.from?.id,
		replyToFromIsBot: msg.reply_to_message?.from?.is_bot,
		replyToIsAutomaticForward: msg.reply_to_message?.is_automatic_forward,
	});

	if (!shouldReply) {
		return NextResponse.json({ok: true});
	}

	const locale = detectChatLocale(rawText, msg.from?.language_code);
	const copy = BOT_COPY[locale];
	const senderName =
		msg.from?.first_name?.trim() ||
		(locale === 'en' ? 'Seeker' : locale === 'be' ? 'Шукальнік' : 'Искатель');

	// Normalize slash command (strip @arcanum_fate_bot suffix if present)
	const cmdMatch = rawText.match(/^\/([a-z_]+)(?:@[a-z0-9_]+)?(?:\s+(.*))?$/i);
	const command = cmdMatch ? cmdMatch[1].toLowerCase() : null;

	if (command === 'start') {
		await callBotJson(botToken, 'sendMessage', {
			chat_id: chatId,
			text: copy.startGreeting(senderName),
			parse_mode: 'HTML',
			...(isPrivate ? {} : {reply_to_message_id: msg.message_id}),
			reply_markup: buildNavigationMarkup(locale, isPrivate),
		});
		return NextResponse.json({ok: true});
	}

	if (command === 'help') {
		await callBotJson(botToken, 'sendMessage', {
			chat_id: chatId,
			text: copy.help,
			parse_mode: 'HTML',
			...(isPrivate ? {} : {reply_to_message_id: msg.message_id}),
			reply_markup: buildNavigationMarkup(locale, isPrivate),
		});
		return NextResponse.json({ok: true});
	}

	if (command === 'fate') {
		await callBotJson(botToken, 'sendMessage', {
			chat_id: chatId,
			text: copy.fatePrompt,
			parse_mode: 'HTML',
			...(isPrivate ? {} : {reply_to_message_id: msg.message_id}),
			reply_markup: buildNavigationMarkup(locale, isPrivate, '?spread=triad'),
		});
		return NextResponse.json({ok: true});
	}

	if (command === 'about' || command === 'project') {
		await callBotJson(botToken, 'sendMessage', {
			chat_id: chatId,
			text: formatProjectOverview(locale),
			parse_mode: 'HTML',
			disable_web_page_preview: true,
			...(isPrivate ? {} : {reply_to_message_id: msg.message_id}),
			reply_markup: buildNavigationMarkup(locale, isPrivate),
		});
		return NextResponse.json({ok: true});
	}

	if (command === 'topic' || command === 'ask') {
		const questionPrompt = pickDiscussionTopic(locale);
		await callBotJson(botToken, 'sendMessage', {
			chat_id: chatId,
			text: `${copy.topicPrefix}${escapeHtml(questionPrompt)}`,
			parse_mode: 'HTML',
			...(isPrivate ? {} : {reply_to_message_id: msg.message_id}),
		});
		return NextResponse.json({ok: true});
	}

	if (command === 'daily' || command === 'card') {
		const drawn = drawQuickChatCard(locale);
		const photoRes = await callBotJson(botToken, 'sendPhoto', {
			chat_id: chatId,
			photo: drawn.photoUrl,
			caption: drawn.captionHtml,
			parse_mode: 'HTML',
			...(isPrivate ? {} : {reply_to_message_id: msg.message_id}),
			reply_markup: buildNavigationMarkup(
				locale,
				isPrivate,
				`?spread=daily&card=${drawn.card.slug}`,
			),
		});
		if (!photoRes.ok) {
			await callBotJson(botToken, 'sendMessage', {
				chat_id: chatId,
				text: drawn.captionHtml,
				parse_mode: 'HTML',
				...(isPrivate ? {} : {reply_to_message_id: msg.message_id}),
				reply_markup: buildNavigationMarkup(locale, isPrivate),
			});
		}
		return NextResponse.json({ok: true});
	}

	// Free-form conversational dialogue about Tarot, fate, or the Arcanum project
	void callBotJson(botToken, 'sendChatAction', {
		chat_id: chatId,
		action: 'typing',
	});

	const cleanedInput = rawText.replace(/@arcanum_fate_bot/gi, '').trim() || rawText;
	const replyToText = msg.reply_to_message?.text ?? msg.reply_to_message?.caption;

	const answer = await generateTelegramChatReply({
		text: cleanedInput,
		locale,
		senderName,
		isGroup: !isPrivate,
		replyToText,
	});

	await callBotJson(botToken, 'sendMessage', {
		chat_id: chatId,
		text: answer,
		reply_to_message_id: msg.message_id,
	});

	return NextResponse.json({ok: true});
}
