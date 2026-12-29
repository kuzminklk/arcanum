import {readFile} from 'node:fs/promises';
import {join} from 'node:path';

export interface TelegramUserObj {
	id: number;
	is_bot?: boolean;
	first_name?: string;
	username?: string;
	language_code?: string;
}

export interface TelegramMessageObj {
	message_id: number;
	chat: {
		id: number;
		type: 'private' | 'group' | 'supergroup' | 'channel' | string;
		title?: string;
		username?: string;
	};
	from?: TelegramUserObj;
	sender_chat?: {id: number; type: string; title?: string; username?: string};
	is_automatic_forward?: boolean;
	text?: string;
	caption?: string;
	new_chat_members?: TelegramUserObj[];
	reply_to_message?: {
		message_id: number;
		from?: TelegramUserObj;
		sender_chat?: {id: number; type: string; title?: string};
		is_automatic_forward?: boolean;
		text?: string;
		caption?: string;
	};
}

export interface TelegramUpdate {
	update_id?: number;
	message?: TelegramMessageObj;
}

export function getArcanumBotToken(): string {
	return (
		process.env.ARCANUM_TELEGRAM_BOT_TOKEN?.trim() ||
		process.env.TELEGRAM_BOT_TOKEN?.trim() ||
		''
	);
}

export function getAureliumBotToken(): string {
	return process.env.AURELIUM_TELEGRAM_BOT_TOKEN?.trim() || '';
}

export async function callBotJson(
	botToken: string,
	method: string,
	payload: Record<string, unknown>,
): Promise<{ok: boolean; description?: string; result?: unknown}> {
	const res = await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
		method: 'POST',
		headers: {'Content-Type': 'application/json'},
		body: JSON.stringify(payload),
	});
	return (await res.json()) as {ok: boolean; description?: string; result?: unknown};
}

export async function uploadChatPhotoFromDisk(
	botToken: string,
	chatId: number,
	relativePublicPath: string,
): Promise<{ok: boolean; description?: string}> {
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

export async function uploadBotProfilePhotoFromDisk(
	botToken: string,
	relativePublicJpgPath: string,
): Promise<{ok: boolean; description?: string}> {
	const bytes = await readFile(join(process.cwd(), 'public', relativePublicJpgPath));
	const form = new FormData();
	form.append('photo', JSON.stringify({type: 'static', photo: 'attach://profile_photo'}));
	form.append('profile_photo', new Blob([bytes], {type: 'image/jpeg'}), 'bot-profile.jpg');
	const res = await fetch(`https://api.telegram.org/bot${botToken}/setMyProfilePhoto`, {
		method: 'POST',
		body: form,
	});
	return (await res.json()) as {ok: boolean; description?: string};
}

export async function editMessagePhotoFromDisk(
	botToken: string,
	chatId: number,
	messageId: number,
	relativePublicPngPath: string,
	options?: {
		captionHtml?: string;
		replyMarkup?: Record<string, unknown>;
	},
): Promise<{ok: boolean; description?: string}> {
	const bytes = await readFile(join(process.cwd(), 'public', relativePublicPngPath));
	const isJpg = /\.jpe?g$/i.test(relativePublicPngPath);
	const form = new FormData();
	form.append('chat_id', String(chatId));
	form.append('message_id', String(messageId));
	const mediaPayload: Record<string, unknown> = {
		type: 'photo',
		media: 'attach://cover',
	};
	if (options?.captionHtml) {
		mediaPayload.caption = options.captionHtml;
		mediaPayload.parse_mode = 'HTML';
	}
	form.append('media', JSON.stringify(mediaPayload));
	if (options?.replyMarkup) {
		form.append('reply_markup', JSON.stringify(options.replyMarkup));
	}
	form.append(
		'cover',
		new Blob([bytes], {type: isJpg ? 'image/jpeg' : 'image/png'}),
		isJpg ? 'cover.jpg' : 'cover.png',
	);
	const res = await fetch(`https://api.telegram.org/bot${botToken}/editMessageMedia`, {
		method: 'POST',
		body: form,
	});
	return (await res.json()) as {ok: boolean; description?: string};
}
