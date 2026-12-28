#!/usr/bin/env node
/**
 * Configures the two dedicated Arcanum Telegram bots:
 *   1. ARCANUM_TELEGRAM_BOT_TOKEN — Алтарь «Арканум» (https://t.me/arcanum_fate_bot) — Mini App Altar launcher
 *   2. AURELIUM_TELEGRAM_BOT_TOKEN — Звездочёт Аурелий (https://t.me/arcanum_aurelium_bot) — AI Stargazer & Chat Wizard
 *
 * Usage:
 *   ARCANUM_TELEGRAM_BOT_TOKEN="..." \
 *   AURELIUM_TELEGRAM_BOT_TOKEN="..." \
 *   APP_URL="https://arcanum-fate.vercel.app" \
 *   SET_WEBHOOK=1 \
 *   node scripts/setup-telegram-bot.mjs
 */

import {createHmac} from 'node:crypto';

const arcanumToken =
	process.env.ARCANUM_TELEGRAM_BOT_TOKEN?.trim() || process.env.TELEGRAM_BOT_TOKEN?.trim();
const aureliumToken = process.env.AURELIUM_TELEGRAM_BOT_TOKEN?.trim();
const appUrl = (process.env.APP_URL?.trim() || 'https://arcanum-fate.vercel.app').replace(
	/\/+$/,
	'',
);
const explicitSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();

if (!arcanumToken && !aureliumToken) {
	console.error(
		'✖ Missing ARCANUM_TELEGRAM_BOT_TOKEN and/or AURELIUM_TELEGRAM_BOT_TOKEN environment variables.',
	);
	process.exit(1);
}

function deriveWebhookSecret(botToken) {
	return createHmac('sha256', 'ArcanumTelegramWebhookV2')
		.update(botToken)
		.digest('hex')
		.slice(0, 48);
}

async function callBotApi(token, method, payload) {
	const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
		method: 'POST',
		headers: {'Content-Type': 'application/json'},
		body: JSON.stringify(payload),
	});
	const data = await res.json();
	if (!data.ok) {
		throw new Error(`${method} failed: ${JSON.stringify(data)}`);
	}
	return data.result;
}

if (arcanumToken) {
	const me = await callBotApi(arcanumToken, 'getMe', {});
	console.log(`✦ [Arcanum App Bot] Connected to @${me.username} (${me.first_name})`);

	await callBotApi(arcanumToken, 'setMyCommands', {
		language_code: 'ru',
		commands: [
			{command: 'start', description: 'Открыть Алтарь Таро (Mini App)'},
			{command: 'altar', description: 'Запустить Mini App «Арканум»'},
			{command: 'daily', description: 'Расклад «Карта Дня» в приложении'},
			{command: 'fate', description: 'Расклад «Триада Судьбы» в приложении'},
			{command: 'crossroads', description: 'Расклад «Перекрёсток» (5 карт)'},
			{command: 'deck', description: 'Открыть Кодекс 78 Арканов'},
			{command: 'grimoire', description: 'Открыть Личный Гримуар'},
			{command: 'help', description: 'Навигация по приложению и ботам'},
		],
	});

	await callBotApi(arcanumToken, 'setMyCommands', {
		language_code: 'be',
		commands: [
			{command: 'start', description: 'Адкрыць Алтар Таро (Mini App)'},
			{command: 'altar', description: 'Запусціць Mini App «Арканум»'},
			{command: 'daily', description: 'Расклад «Карта Дня» ў праграме'},
			{command: 'fate', description: 'Расклад «Трыяда Лёсу» ў праграме'},
			{command: 'crossroads', description: 'Расклад «Ростані» (5 карт)'},
			{command: 'deck', description: 'Адкрыць Кодэкс 78 Арканаў'},
			{command: 'grimoire', description: 'Адкрыць Асабісты Грымуар'},
			{command: 'help', description: 'Навігацыя па праграме і ботах'},
		],
	});

	await callBotApi(arcanumToken, 'setMyCommands', {
		commands: [
			{command: 'start', description: 'Open the Tarot Altar (Mini App)'},
			{command: 'altar', description: 'Launch Arcanum Mini App'},
			{command: 'daily', description: 'Card of the Day spread in app'},
			{command: 'fate', description: 'Triad of Fate spread in app'},
			{command: 'crossroads', description: 'Crossroads 5-card spread'},
			{command: 'deck', description: 'Browse the 78 Arcana Codex'},
			{command: 'grimoire', description: 'Open Personal Grimoire'},
			{command: 'help', description: 'App & bot navigation'},
		],
	});

	await callBotApi(arcanumToken, 'setChatMenuButton', {
		menu_button: {
			type: 'web_app',
			text: '✦ Алтарь',
			web_app: {url: `${appUrl}/ru`},
		},
	});
	console.log(`✔ [Arcanum App Bot] Menu Button pointed to ${appUrl}/ru`);

	if (process.env.SET_WEBHOOK === '1') {
		await callBotApi(arcanumToken, 'setWebhook', {
			url: `${appUrl}/api/telegram/arcanum`,
			secret_token: explicitSecret || deriveWebhookSecret(arcanumToken),
			allowed_updates: ['message'],
			drop_pending_updates: false,
		});
		console.log(`✔ [Arcanum App Bot] Webhook pointed to ${appUrl}/api/telegram/arcanum`);
	}
}

if (aureliumToken) {
	const me = await callBotApi(aureliumToken, 'getMe', {});
	console.log(`✦ [Stargazer Aurelius Bot] Connected to @${me.username} (${me.first_name})`);

	await callBotApi(aureliumToken, 'setMyCommands', {
		language_code: 'ru',
		commands: [
			{command: 'start', description: 'Начать беседу со Звездочётом Аурелием'},
			{command: 'card', description: 'Вытянуть живую карту Таро прямо в чате'},
			{command: 'daily', description: 'Карта дня и вопрос от Аурелия'},
			{command: 'fate', description: 'Малый расклад «Триада Судьбы» (3 карты) в чате'},
			{command: 'topic', description: 'Предложить тему о Таро для беседы'},
			{command: 'about', description: 'О проекте «Арканум» и колоде 1909 года'},
			{command: 'help', description: 'Что умеет Звездочёт Аурелий'},
		],
	});

	await callBotApi(aureliumToken, 'setMyCommands', {
		language_code: 'be',
		commands: [
			{command: 'start', description: 'Пачаць гутарку са Звездаром Аўрэліем'},
			{command: 'card', description: 'Выцягнуць жывую карту Таро проста ў чаце'},
			{command: 'daily', description: 'Карта дня і пытанне ад Аўрэлія'},
			{command: 'fate', description: 'Малы расклад «Трыяда Лёсу» (3 карты) у чаце'},
			{command: 'topic', description: 'Прапанаваць тэму пра Таро для размовы'},
			{command: 'about', description: 'Пра праект «Арканум» і калоду 1909 года'},
			{command: 'help', description: 'Што ўмее Звездар Аўрэлій'},
		],
	});

	await callBotApi(aureliumToken, 'setMyCommands', {
		commands: [
			{command: 'start', description: 'Begin conversing with Stargazer Aurelius'},
			{command: 'card', description: 'Draw a live Tarot card directly in chat'},
			{command: 'daily', description: 'Card of the Day & question from Aurelius'},
			{command: 'fate', description: 'Quick 3-card Triad of Fate reading in chat'},
			{command: 'topic', description: 'Spark a Tarot discussion prompt'},
			{command: 'about', description: 'About Arcanum & the 1909 engraved deck'},
			{command: 'help', description: 'How to talk with Stargazer Aurelius'},
		],
	});

	await callBotApi(aureliumToken, 'setChatMenuButton', {
		menu_button: {type: 'commands'},
	});
	console.log('✔ [Stargazer Aurelius Bot] Commands & menu configured');

	if (process.env.SET_WEBHOOK === '1') {
		await callBotApi(aureliumToken, 'setWebhook', {
			url: `${appUrl}/api/telegram/aurelium`,
			secret_token: explicitSecret || deriveWebhookSecret(aureliumToken),
			allowed_updates: ['message'],
			drop_pending_updates: false,
		});
		console.log(
			`✔ [Stargazer Aurelius Bot] Webhook pointed to ${appUrl}/api/telegram/aurelium`,
		);
	}
}
