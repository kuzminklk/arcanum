import {describe, expect, it} from 'vitest';
import {
	deriveWebhookSecret,
	detectChatLocale,
	drawQuickChatCard,
	findMentionedCards,
	shouldBotRespondInChat,
	synthesizeFallbackChatReply,
	verifyWebhookSecret,
} from '@/lib/telegram-chat';

describe('Telegram conversational Stargazer Aurelius logic', () => {
	const baseCtx = {
		botUsername: 'arcanum_fate_bot',
		botId: 9044476017,
	};

	it('replies to all human messages in private chat and ignores bots/automatic forwards', () => {
		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatType: 'private',
				text: 'Привет! Расскажи о проекте',
			}),
		).toBe(true);

		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatType: 'supergroup',
				text: 'Канал опубликовал запись',
				isAutomaticForward: true,
			}),
		).toBe(false);

		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatType: 'supergroup',
				text: 'Я другой бот',
				fromIsBot: true,
			}),
		).toBe(false);
	});

	it('engages in group chat on mentions, replies to Aurelius, channel post comments, and Tarot/project questions without interrupting human-to-human replies', () => {
		// Comment on a forwarded @arcanum_fate channel post
		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatType: 'supergroup',
				text: 'Очень красивый офорт у Звезды!',
				replyToFromId: 777000,
				replyToIsAutomaticForward: true,
			}),
		).toBe(true);

		// Human replying directly to another human without mentioning Aurelius
		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatType: 'supergroup',
				text: 'Согласен с тобой, интересная карта?',
				replyToFromId: 123456,
			}),
		).toBe(false);

		// Human replying to another human AND calling Aurelius by name
		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatType: 'supergroup',
				text: 'Аурелий, а что ты думаешь про Башню?',
				replyToFromId: 123456,
			}),
		).toBe(true);

		// Standalone Tarot / project message in group
		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatType: 'supergroup',
				text: 'Как работает расклад Перекрёсток в приложении?',
			}),
		).toBe(true);
	});

	it('detects mentioned Tarot cards across Russian, Belarusian and English and ends replies with a question', () => {
		const foundRu = findMentionedCards('Что означает карта Отшельник в раскладе?', 'ru');
		expect(foundRu.some((c) => c.slug === '09-the-hermit')).toBe(true);

		const foundBe = findMentionedCards('Мне сёння выпаў Блазан', 'be');
		expect(foundBe.some((c) => c.slug === '00-the-fool')).toBe(true);

		const reply = synthesizeFallbackChatReply({
			text: 'Расскажи про Аркан Звезда и ваш проект',
			locale: 'ru',
			senderName: 'Даниил',
			isGroup: true,
		});
		expect(reply).toContain('Звезда');
		expect(reply.trim().endsWith('?')).toBe(true);
	});

	it('draws a valid quick chat card and verifies deterministic webhook secrets', () => {
		expect(detectChatLocale('Прывітанне, раскажы пра Таро')).toBe('be');
		const drawn = drawQuickChatCard('ru');
		expect(drawn.captionHtml).toContain('<b>');
		expect(drawn.captionHtml).toContain('?');
		expect(drawn.photoUrl).toContain('/cards-jpg/');

		const secret = deriveWebhookSecret('9044476017:TEST_TOKEN');
		expect(verifyWebhookSecret(secret, '9044476017:TEST_TOKEN')).toBe(true);
		expect(verifyWebhookSecret('wrong-secret', '9044476017:TEST_TOKEN')).toBe(false);
	});
});
