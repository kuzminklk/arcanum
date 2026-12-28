import {describe, expect, it} from 'vitest';
import {SITE} from '@/lib/site';
import {
	TG_AUTOMATIC_FORWARD_USER_ID,
	TG_GROUP_ANONYMOUS_BOT_ID,
	deriveWebhookSecret,
	detectChatLocale,
	drawQuickChatCard,
	findMentionedCards,
	formatProjectOverview,
	pickDiscussionTopic,
	shouldBotRespondInChat,
	synthesizeFallbackChatReply,
	verifyWebhookSecret,
} from '@/lib/telegram-chat';

describe('Telegram conversational Stargazer Aurelius (@arcanum_aurelium_bot) logic', () => {
	const baseCtx = {
		botUsername: 'arcanum_aurelium_bot',
		botId: 9103043568,
	};

	it('replies to all human messages in private chat and ignores bots and automatic forwards', () => {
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
				chatId: SITE.telegramGroupId,
				chatType: 'supergroup',
				text: 'Канал опубликовал запись',
				fromId: TG_AUTOMATIC_FORWARD_USER_ID,
				isAutomaticForward: true,
			}),
		).toBe(false);

		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatId: SITE.telegramGroupId,
				chatType: 'supergroup',
				text: '✦ Святилище Арканум',
				fromId: SITE.telegramBotId,
				fromIsBot: true,
			}),
		).toBe(false);
	});

	it('replies to anonymous group administrators (@GroupAnonymousBot) for both commands and chat messages', () => {
		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatId: SITE.telegramGroupId,
				chatType: 'supergroup',
				text: '/card',
				fromId: TG_GROUP_ANONYMOUS_BOT_ID,
				fromIsBot: true,
				senderChatId: SITE.telegramGroupId,
			}),
		).toBe(true);

		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatId: SITE.telegramGroupId,
				chatType: 'supergroup',
				text: 'Привет! Что сегодня говорят звёзды и карты',
				fromId: TG_GROUP_ANONYMOUS_BOT_ID,
				fromIsBot: true,
				senderChatId: SITE.telegramGroupId,
			}),
		).toBe(true);
	});

	it('partitions group slash commands cleanly between @arcanum_fate_bot and @arcanum_aurelium_bot', () => {
		// Bare conversational & quick-draw commands belong to Aurelius
		for (const cmd of ['/card', '/daily', '/fate', '/topic', '/about', '/start', '/help']) {
			expect(
				shouldBotRespondInChat({
					...baseCtx,
					chatId: SITE.telegramGroupId,
					chatType: 'supergroup',
					text: cmd,
				}),
			).toBe(true);
		}

		// Bare Mini-App navigation commands are yielded to @arcanum_fate_bot in shared groups
		for (const cmd of ['/altar', '/deck', '/grimoire', '/crossroads']) {
			expect(
				shouldBotRespondInChat({
					...baseCtx,
					chatId: SITE.telegramGroupId,
					chatType: 'supergroup',
					text: cmd,
				}),
			).toBe(false);
		}

		// Explicit @username suffix overrides bare command routing
		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatId: SITE.telegramGroupId,
				chatType: 'supergroup',
				text: '/altar@arcanum_aurelium_bot',
			}),
		).toBe(true);

		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatId: SITE.telegramGroupId,
				chatType: 'supergroup',
				text: '/card@arcanum_fate_bot',
			}),
		).toBe(false);
	});

	it('engages in Чат Арканума on standalone messages, mentions, replies to Aurelius, and channel post comments without interrupting human-to-human replies', () => {
		// Standalone casual message inside official «Чат Арканума»
		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatId: SITE.telegramGroupId,
				chatType: 'supergroup',
				text: 'Добрый вечер всем у костра',
			}),
		).toBe(true);

		// Comment on a forwarded @arcanum_fate channel post
		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatId: SITE.telegramGroupId,
				chatType: 'supergroup',
				text: 'Очень красивый офорт у Звезды!',
				replyToFromId: TG_AUTOMATIC_FORWARD_USER_ID,
				replyToIsAutomaticForward: true,
			}),
		).toBe(true);

		// Human replying directly to another human without mentioning Aurelius
		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatId: SITE.telegramGroupId,
				chatType: 'supergroup',
				text: 'Согласен с тобой, интересная карта?',
				replyToFromId: 123456,
			}),
		).toBe(false);

		// Human replying to another human AND calling Aurelius by name
		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatId: SITE.telegramGroupId,
				chatType: 'supergroup',
				text: 'Аурелий, а что ты думаешь про Башню?',
				replyToFromId: 123456,
			}),
		).toBe(true);

		// Standalone message in an external group: only responds to questions or Tarot/project topics
		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatId: -1009999999999,
				chatType: 'supergroup',
				text: 'Пойду заварю чай',
			}),
		).toBe(false);

		expect(
			shouldBotRespondInChat({
				...baseCtx,
				chatId: -1009999999999,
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
		expect(reply).not.toMatch(/@arcanum_/);

		const projectReply = synthesizeFallbackChatReply({
			text: 'Расскажи про ваш проект и ботов',
			locale: 'ru',
			senderName: 'Даниил',
			isGroup: true,
		});
		expect(projectReply).toContain('t.me/arcanum_fate_bot');
		expect(projectReply).toContain('t.me/arcanum_aurelium_bot');
		expect(projectReply).not.toMatch(/@arcanum_/);

		const overview = formatProjectOverview('en');
		expect(overview).toContain('<a href="https://t.me/arcanum_fate_bot">Arcanum Altar</a>');
		expect(overview).toContain('github.com/kuzminklk/arcanum');
		expect(overview).not.toMatch(/@arcanum_/);

		for (let i = 0; i < 5; i += 1) {
			expect(pickDiscussionTopic('ru', i)).not.toMatch(/@arcanum_/);
		}
	});

	it('draws a valid quick chat card and verifies deterministic webhook secrets', () => {
		expect(detectChatLocale('Прывітанне, раскажы пра Таро')).toBe('be');
		const drawn = drawQuickChatCard('ru');
		expect(drawn.captionHtml).toContain('<b>');
		expect(drawn.captionHtml).toContain('?');
		expect(drawn.photoUrl).toContain('/cards-jpg/');

		const secret = deriveWebhookSecret('9103043568:TEST_TOKEN');
		expect(verifyWebhookSecret(secret, '9103043568:TEST_TOKEN')).toBe(true);
		expect(verifyWebhookSecret('wrong-secret', '9103043568:TEST_TOKEN')).toBe(false);
	});
});
