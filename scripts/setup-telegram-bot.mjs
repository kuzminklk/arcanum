#!/usr/bin/env node
/**
 * Configures a dedicated Telegram Bot's commands, Menu Button (Web App), and
 * optional webhook for Arcanum.
 *
 * Usage:
 *   TELEGRAM_BOT_TOKEN="..." APP_URL="https://tarot-kuzminklk-projects.vercel.app" node scripts/setup-telegram-bot.mjs
 */

const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
const appUrl = (
	process.env.APP_URL?.trim() || 'https://tarot-kuzminklk-projects.vercel.app'
).replace(/\/+$/, '');
const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();

if (!token) {
	console.error('✖ Missing TELEGRAM_BOT_TOKEN environment variable.');
	process.exit(1);
}

async function callBotApi(method, payload) {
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

const me = await callBotApi('getMe', {});
console.log(`✦ Connected to @${me.username} (${me.first_name})`);

await callBotApi('setMyCommands', {
	language_code: 'ru',
	commands: [
		{command: 'start', description: 'Открыть Алтарь Таро и Звездочёта'},
		{command: 'daily', description: 'Вытянуть Карту Дня'},
		{command: 'fate', description: 'Расклад Триада Судьбы'},
		{command: 'help', description: 'Справка по Аркануму'},
	],
});

await callBotApi('setMyCommands', {
	language_code: 'be',
	commands: [
		{command: 'start', description: 'Адкрыць Алтар Таро і Звездара'},
		{command: 'daily', description: 'Выцягнуць Карту Дня'},
		{command: 'fate', description: 'Расклад Трыяда Лёсу'},
		{command: 'help', description: 'Даведка па Аркануме'},
	],
});

await callBotApi('setMyCommands', {
	commands: [
		{command: 'start', description: 'Open the Tarot Altar & AI Stargazer'},
		{command: 'daily', description: 'Draw Card of the Day'},
		{command: 'fate', description: 'Triad of Fate Spread'},
		{command: 'help', description: 'About Arcanum'},
	],
});

await callBotApi('setChatMenuButton', {
	menu_button: {
		type: 'web_app',
		text: '✦ Arcanum',
		web_app: {url: `${appUrl}/ru`},
	},
});
console.log(`✔ Menu Button pointed to ${appUrl}/ru`);

if (process.env.SET_WEBHOOK === '1') {
	await callBotApi('setWebhook', {
		url: `${appUrl}/api/telegram`,
		...(webhookSecret ? {secret_token: webhookSecret} : {}),
	});
	console.log(`✔ Webhook pointed to ${appUrl}/api/telegram`);
}
