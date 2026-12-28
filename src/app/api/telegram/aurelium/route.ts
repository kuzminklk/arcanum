import {NextResponse} from 'next/server';
import type {Locale} from '@/i18n/routing';
import {SITE, getSiteUrl} from '@/lib/site';
import {callBotJson, getAureliumBotToken, type TelegramUpdate} from '@/lib/telegram-bots';
import {
	TG_CHANNEL_PERSONA_BOT_ID,
	TG_GROUP_ANONYMOUS_BOT_ID,
	detectChatLocale,
	drawQuickChatCard,
	escapeHtml,
	formatProjectOverview,
	generateQuickTriadChatReading,
	generateTelegramChatReply,
	pickDiscussionTopic,
	shouldBotRespondInChat,
	verifyWebhookSecret,
} from '@/lib/telegram-chat';

export const maxDuration = 45;

const altarLink = (locale: Locale) =>
	`<a href="${SITE.telegramBotUrl}">${SITE.telegramBotTitle[locale]}</a>`;
const aureliusLink = (locale: Locale) =>
	`<a href="${SITE.aureliumBotUrl}">${SITE.aureliumBotTitle[locale]}</a>`;
const channelLink = (locale: Locale) =>
	`<a href="${SITE.telegramChannelUrl}">${SITE.telegramChannelTitle[locale]}</a>`;
const groupLink = (locale: Locale) =>
	`<a href="${SITE.telegramGroupInviteUrl}">${SITE.telegramGroupTitle[locale]}</a>`;

const WIZARD_COPY: Record<
	Locale,
	{
		startGreeting: (name: string) => string;
		help: string;
		groupWelcome: (names: string) => string;
		topicPrefix: string;
		openAltarApp: string;
		openCodex: string;
		openChannel: string;
	}
> = {
	ru: {
		startGreeting: (name) =>
			[
				`✦ <b>Звездочёт Аурелий · ИИ-Хранитель Арканов</b>`,
				'',
				`Приветствую у моего стола, ${escapeHtml(name)}! Я отвечаю за живую беседу, толкование узоров судьбы и разбор всех 78 гравюр Памелы Колман Смит 1909 года.`,
				'',
				`• Просто <b>напишите мне свой вопрос</b> или назовите любой Аркан — разберём его символику и тени`,
				`• Вызовите <code>/card</code> для мгновенной Карты Дня с гравюрой или <code>/fate ваш вопрос</code> для расклада «Триада Судьбы» прямо в чате`,
				`• А для тактильного тасования полной колоды загляните в ${altarLink('ru')}`,
				'',
				`Расскажите: что привело вас сегодня — хотите испытать судьбу быстрым раскладом или побеседовать о Таро и устройстве проекта «Арканум»?`,
			].join('\n'),
		help: [
			`✦ <b>Команды: ${aureliusLink('ru')}</b>`,
			'',
			`/card (или /daily) — вытянуть гравюру 1909 года прямо в чате`,
			`/fate [вопрос] — живой расклад из 3 карт «Триада Судьбы» в чате`,
			`/topic — вопрос к размышлению и дискуссии о Таро`,
			`/about — история и архитектура проекта «Арканум»`,
			`/help — эта памятка`,
			'',
			`Пишите мне свободным текстом в личные сообщения и в чате ${groupLink('ru')} канала ${channelLink('ru')}. Интерактивное Mini App живёт в ${altarLink('ru')}.`,
		].join('\n'),
		groupWelcome: (names) =>
			[
				`✦ Добро пожаловать в ${groupLink('ru')} канала ${channelLink('ru')}, <b>${escapeHtml(names)}</b>!`,
				'',
				`Я — ${aureliusLink('ru')}. Здесь мы беседуем о символике 78 гравюр 1909 года, тянем карты прямо в чате (<code>/card</code>, <code>/fate</code>) и обсуждаем идеи для Mini App (${altarLink('ru')}).`,
				'',
				`Расскажите для знакомства: давно ли вы знакомы с Таро, и какой Аркан сейчас вызывает у вас наибольший интерес?`,
			].join('\n'),
		topicPrefix: '✦ <b>Вопрос Звездочёта Аурелия к беседе</b>\n\n',
		openAltarApp: '✦ Алтарь «Арканум»',
		openCodex: 'Кодекс 78 Арканов',
		openChannel: '✦ Святилище',
	},
	be: {
		startGreeting: (name) =>
			[
				`✦ <b>Звездар Аўрэлій · ШІ-Захавальнік Арканаў</b>`,
				'',
				`Вітаю каля майго стала, ${escapeHtml(name)}! Я вяду жывыя гутаркі, дапамагаю чытаць узоры лёсу і тлумачу ўсе 78 гравюр Памелы Колман Сміт 1909 года.`,
				'',
				`• Проста <b>напішыце сваё пытанне</b> альбо назавіце любы Аркан`,
				`• Выклічце <code>/card</code> для імгненнай Карты Дня з гравюрай ці <code>/fate ваша пытанне</code> для раскладу з 3 карт у чаце`,
				`• А для тактыльнага тасавання зазірніце ў ${altarLink('be')}`,
				'',
				`Што прывяло вас сёння да размовы — жаданне выцягнуць карту ці цікавасць да сімволікі Таро і праекта «Арканум»?`,
			].join('\n'),
		help: [
			`✦ <b>Магчымасці: ${aureliusLink('be')}</b>`,
			'',
			`/card (альбо /daily) — выцягнуць гравюру 1909 года ў чаце`,
			`/fate [пытанне] — расклад з 3 карт «Трыяда Лёсу» ў чаце`,
			`/topic — пытанне для дыскусіі пра Таро`,
			`/about — гісторыя і архітэктура праекта «Арканум»`,
			`/help — гэтая даведка`,
			'',
			`Гутарце са мной звычайнымі паведамленнямі тут і ў чаце ${groupLink('be')} канала ${channelLink('be')}. Mini App: ${altarLink('be')}.`,
		].join('\n'),
		groupWelcome: (names) =>
			[
				`✦ Сардэчна запрашаем у ${groupLink('be')} канала ${channelLink('be')}, <b>${escapeHtml(names)}</b>!`,
				'',
				`Я — ${aureliusLink('be')}. Тут мы абмяркоўваем 78 гравюр 1909 года, цягнем карты ў чаце (<code>/card</code>, <code>/fate</code>) і развіваем ${altarLink('be')} разам.`,
				'',
				`Падзяліцеся для знаёмства: які Аркан Таро вам цяпер найбольш цікавы?`,
			].join('\n'),
		topicPrefix: '✦ <b>Пытанне Звездара Аўрэлія да размовы</b>\n\n',
		openAltarApp: '✦ Алтар «Арканум»',
		openCodex: 'Кодэкс 78 Арканаў',
		openChannel: '✦ Свяцілішча',
	},
	en: {
		startGreeting: (name) =>
			[
				`✦ <b>Stargazer Aurelius · AI Keeper of the Arcana</b>`,
				'',
				`Welcome to my table, ${escapeHtml(name)}! I am the conversational Wizard and Tarot scholar of Arcanum — here to illuminate fate, interpret all 78 December 1909 plates, and discuss the project.`,
				'',
				`• Simply <b>write your inquiry</b> or name any Arcana plate to explore its symbolism`,
				`• Send <code>/card</code> for an instant 1909 plate draw or <code>/fate your question</code> for a live 3-card Triad reading right in chat`,
				`• Visit ${altarLink('en')} whenever you wish to shuffle visually on the Mini App Altar`,
				'',
				`What brings you here today — a question for the cards, curiosity about a particular Arcana, or the story behind Arcanum?`,
			].join('\n'),
		help: [
			`✦ <b>Commands: ${aureliusLink('en')}</b>`,
			'',
			`/card (or /daily) — Draw a 1909 Tarot plate right inside chat`,
			`/fate [question] — Live 3-card Triad of Fate reading in chat`,
			`/topic — Receive a Tarot or project discussion prompt`,
			`/about — Architecture & 1909 provenance of Arcanum`,
			`/help — Show this guide`,
			'',
			`Speak with me freely in Russian, Belarusian, or English in DMs or in ${groupLink('en')} of ${channelLink('en')}. Mini App: ${altarLink('en')}.`,
		].join('\n'),
		groupWelcome: (names) =>
			[
				`✦ Welcome to the ${groupLink('en')} of ${channelLink('en')}, <b>${escapeHtml(names)}</b>!`,
				'',
				`I am ${aureliusLink('en')}. Here we explore the 78 engraved 1909 plates, draw live cards (<code>/card</code>, <code>/fate</code>), and shape ${altarLink('en')} together.`,
				'',
				`To break the ice: how did your interest in Tarot begin, and which Arcana intrigues you most right now?`,
			].join('\n'),
		topicPrefix: '✦ <b>Stargazer Aurelius’s Discussion Prompt</b>\n\n',
		openAltarApp: '✦ Arcanum Altar',
		openCodex: '78 Arcana Codex',
		openChannel: '✦ Sanctuary',
	},
};

function buildWizardLinksMarkup(locale: Locale) {
	const c = WIZARD_COPY[locale];
	return {
		inline_keyboard: [
			[
				{
					text: c.openAltarApp,
					url: `${SITE.telegramBotUrl}?start=altar`,
				},
				{
					text: c.openChannel,
					url: SITE.telegramChannelUrl,
				},
			],
		],
	};
}

export async function POST(request: Request) {
	const botToken = getAureliumBotToken();
	if (!botToken) {
		return NextResponse.json(
			{ok: false, reason: 'AURELIUM_TELEGRAM_BOT_TOKEN is not configured'},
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

	const chatId = msg.chat.id;
	const chatType = msg.chat.type;
	const isPrivate = chatType === 'private';

	// 1. Greet newly joined human members in «Чат Арканума»
	if (Array.isArray(msg.new_chat_members) && msg.new_chat_members.length > 0) {
		const humans = msg.new_chat_members.filter((m) => !m.is_bot);
		if (humans.length > 0) {
			const locale = detectChatLocale('', humans[0].language_code);
			const names = humans.map((h) => h.first_name?.trim() || 'Искатель').join(', ');
			await callBotJson(botToken, 'sendMessage', {
				chat_id: chatId,
				text: WIZARD_COPY[locale].groupWelcome(names),
				parse_mode: 'HTML',
				disable_web_page_preview: true,
				reply_to_message_id: msg.message_id,
				allow_sending_without_reply: true,
				reply_markup: buildWizardLinksMarkup(locale),
			});
		}
		return NextResponse.json({ok: true});
	}

	const rawText = (msg.text ?? msg.caption ?? '').trim();
	if (!rawText) return NextResponse.json({ok: true});

	const shouldReply = shouldBotRespondInChat({
		chatId,
		chatType,
		botUsername: 'arcanum_aurelium_bot',
		botId: SITE.aureliumBotId,
		text: rawText,
		fromId: msg.from?.id,
		fromIsBot: msg.from?.is_bot,
		isAutomaticForward: msg.is_automatic_forward,
		senderChatId: msg.sender_chat?.id,
		replyToFromId: msg.reply_to_message?.from?.id,
		replyToFromIsBot: msg.reply_to_message?.from?.is_bot,
		replyToSenderChatId: msg.reply_to_message?.sender_chat?.id,
		replyToIsAutomaticForward: msg.reply_to_message?.is_automatic_forward,
	});

	if (!shouldReply) {
		return NextResponse.json({ok: true});
	}

	const locale = detectChatLocale(rawText, msg.from?.language_code);
	const copy = WIZARD_COPY[locale];

	const isAnonAdmin =
		msg.from?.id === TG_GROUP_ANONYMOUS_BOT_ID || msg.from?.id === TG_CHANNEL_PERSONA_BOT_ID;
	const senderName = isAnonAdmin
		? msg.sender_chat?.title || (locale === 'en' ? 'Keeper' : 'Хранитель')
		: msg.from?.first_name?.trim() ||
			(locale === 'en' ? 'Seeker' : locale === 'be' ? 'Шукальнік' : 'Искатель');

	const cmdMatch = rawText.match(/^\/([a-z_]+)(?:@[a-z0-9_]+)?(?:\s+([\s\S]*))?$/i);
	const command = cmdMatch ? cmdMatch[1].toLowerCase() : null;
	const cmdArg = cmdMatch?.[2]?.trim() ?? '';
	const replyOpts = isPrivate
		? {}
		: {reply_to_message_id: msg.message_id, allow_sending_without_reply: true};

	if (command === 'start') {
		const greetingCaption = copy.startGreeting(senderName);
		const photoRes = await callBotJson(botToken, 'sendPhoto', {
			chat_id: chatId,
			photo: `${getSiteUrl()}/brand/aurelium-bot-icon.jpg`,
			caption: greetingCaption,
			parse_mode: 'HTML',
			...replyOpts,
			reply_markup: buildWizardLinksMarkup(locale),
		});
		if (!photoRes.ok) {
			await callBotJson(botToken, 'sendMessage', {
				chat_id: chatId,
				text: greetingCaption,
				parse_mode: 'HTML',
				disable_web_page_preview: true,
				...replyOpts,
				reply_markup: buildWizardLinksMarkup(locale),
			});
		}
		return NextResponse.json({ok: true});
	}

	if (command === 'help') {
		await callBotJson(botToken, 'sendMessage', {
			chat_id: chatId,
			text: copy.help,
			parse_mode: 'HTML',
			disable_web_page_preview: true,
			...replyOpts,
			reply_markup: buildWizardLinksMarkup(locale),
		});
		return NextResponse.json({ok: true});
	}

	if (command === 'about' || command === 'project') {
		await callBotJson(botToken, 'sendMessage', {
			chat_id: chatId,
			text: formatProjectOverview(locale),
			parse_mode: 'HTML',
			disable_web_page_preview: true,
			...replyOpts,
			reply_markup: buildWizardLinksMarkup(locale),
		});
		return NextResponse.json({ok: true});
	}

	if (command === 'topic' || command === 'ask') {
		const questionPrompt = pickDiscussionTopic(locale);
		await callBotJson(botToken, 'sendMessage', {
			chat_id: chatId,
			text: `${copy.topicPrefix}${escapeHtml(questionPrompt)}`,
			parse_mode: 'HTML',
			disable_web_page_preview: true,
			...replyOpts,
		});
		return NextResponse.json({ok: true});
	}

	if (command === 'card' || command === 'daily') {
		const drawn = drawQuickChatCard(locale);
		const photoRes = await callBotJson(botToken, 'sendPhoto', {
			chat_id: chatId,
			photo: drawn.photoUrl,
			caption: drawn.captionHtml,
			parse_mode: 'HTML',
			...replyOpts,
			reply_markup: buildWizardLinksMarkup(locale),
		});
		if (!photoRes.ok) {
			await callBotJson(botToken, 'sendMessage', {
				chat_id: chatId,
				text: drawn.captionHtml,
				parse_mode: 'HTML',
				...replyOpts,
				reply_markup: buildWizardLinksMarkup(locale),
			});
		}
		return NextResponse.json({ok: true});
	}

	if (command === 'fate') {
		void callBotJson(botToken, 'sendChatAction', {chat_id: chatId, action: 'typing'});
		const triadHtml = await generateQuickTriadChatReading(locale, cmdArg, senderName);
		await callBotJson(botToken, 'sendMessage', {
			chat_id: chatId,
			text: triadHtml,
			parse_mode: 'HTML',
			...replyOpts,
			reply_markup: buildWizardLinksMarkup(locale),
		});
		return NextResponse.json({ok: true});
	}

	// Free-form conversational dialogue with Stargazer Aurelius
	void callBotJson(botToken, 'sendChatAction', {
		chat_id: chatId,
		action: 'typing',
	});

	const cleanedInput = rawText.replace(/@arcanum_aurelium_bot/gi, '').trim() || rawText;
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
		allow_sending_without_reply: true,
	});

	return NextResponse.json({ok: true});
}
