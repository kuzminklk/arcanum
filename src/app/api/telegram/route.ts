import {NextResponse} from 'next/server';
import {SITE, getSiteUrl} from '@/lib/site';
import {
	callBotJson,
	editMessagePhotoFromDisk,
	getArcanumBotToken,
	getAureliumBotToken,
	uploadBotProfilePhotoFromDisk,
	uploadChatPhotoFromDisk,
} from '@/lib/telegram-bots';
import {deriveWebhookSecret} from '@/lib/telegram-chat';

/**
 * Unified read-only status & idempotent ecosystem configurator for both
 * `@arcanum_fate_bot` (Application Bot) and `@arcanum_aurelium_bot` (Aurelius Wizard Bot),
 * as well as `@arcanum_fate` channel and `Чат Арканума` group.
 */
export async function GET(request: Request) {
	const arcanumToken = getArcanumBotToken();
	const aureliumToken = getAureliumBotToken();
	const llmConfigured = Boolean(
		process.env.DEEPSEEK_API_KEY?.trim() ||
		process.env.GEMINI_API_KEY?.trim() ||
		process.env.OPENAI_API_KEY?.trim() ||
		process.env.ORACLE_API_KEY?.trim(),
	);

	if (!arcanumToken && !aureliumToken) {
		return NextResponse.json(
			{
				ok: false,
				arcanumBotConfigured: false,
				aureliumBotConfigured: false,
				llmConfigured,
			},
			{status: 503},
		);
	}

	const url = new URL(request.url);
	if (url.searchParams.get('sync') !== '1') {
		return NextResponse.json({
			ok: true,
			arcanumBotConfigured: Boolean(arcanumToken),
			aureliumBotConfigured: Boolean(aureliumToken),
			llmConfigured,
			arcanumBot: SITE.telegramBotHandle,
			aureliumBot: SITE.aureliumBotHandle,
			channel: SITE.telegramChannelHandle,
		});
	}

	const forceBotPhotos = url.searchParams.get('bot_photos') === '1';
	const updateChatPhotos = url.searchParams.get('chat_photos') === '1';
	const updatePostCovers = url.searchParams.get('update_post_covers') === '1';
	const cleanPostButtons = url.searchParams.get('clean_post_buttons') === '1';
	const siteUrl = getSiteUrl();
	const results: Record<string, unknown> = {};

	// 1. Configure @arcanum_fate_bot (Application / Mini App Altar Bot)
	if (arcanumToken) {
		const appCmdsRu = [
			{command: 'start', description: 'Открыть приложение Алтарь Таро'},
			{command: 'altar', description: 'Главный Алтарь раскладов (Mini App)'},
			{command: 'daily', description: 'Расклад «Карта Дня» в приложении'},
			{command: 'fate', description: 'Расклад «Триада Судьбы» в приложении'},
			{command: 'crossroads', description: 'Расклад «Перекрёсток Пяти Путей»'},
			{command: 'deck', description: 'Кодекс 78 гравюр 1909 года'},
			{command: 'grimoire', description: 'Личный Гримуар раскладов'},
			{command: 'help', description: 'Навигация по приложению Арканум'},
		];
		const appCmdsBe = [
			{command: 'start', description: 'Адкрыць праграму Алтар Таро'},
			{command: 'altar', description: 'Галоўны Алтар раскладаў (Mini App)'},
			{command: 'daily', description: 'Расклад «Карта Дня» ў праграме'},
			{command: 'fate', description: 'Расклад «Трыяда Лёсу» ў праграме'},
			{command: 'crossroads', description: 'Расклад «Ростані Пяці Шляхоў»'},
			{command: 'deck', description: 'Кодэкс 78 гравюр 1909 года'},
			{command: 'grimoire', description: 'Асабісты Грымуар раскладаў'},
			{command: 'help', description: 'Навігацыя па праграме Арканум'},
		];
		const appCmdsEn = [
			{command: 'start', description: 'Launch the Arcanum Tarot Mini App'},
			{command: 'altar', description: 'Open the Ritual Altar (Mini App)'},
			{command: 'daily', description: 'Card of the Day spread in Mini App'},
			{command: 'fate', description: 'Triad of Fate spread in Mini App'},
			{command: 'crossroads', description: 'Crossroads of Five Paths spread'},
			{command: 'deck', description: '78 Engraved 1909 Arcana Codex'},
			{command: 'grimoire', description: 'Personal Grimoire journal'},
			{command: 'help', description: 'Guide to the Arcanum Mini App'},
		];

		results.arcanumCommandsRu = await callBotJson(arcanumToken, 'setMyCommands', {
			language_code: 'ru',
			commands: appCmdsRu,
		});
		results.arcanumCommandsBe = await callBotJson(arcanumToken, 'setMyCommands', {
			language_code: 'be',
			commands: appCmdsBe,
		});
		results.arcanumCommandsEn = await callBotJson(arcanumToken, 'setMyCommands', {
			commands: appCmdsEn,
		});
		// Keep group command list focused on /altar so Aurelius owns conversational group commands
		results.arcanumCommandsGroup = await callBotJson(arcanumToken, 'setMyCommands', {
			scope: {type: 'all_group_chats'},
			commands: [{command: 'altar', description: 'Открыть приложение Алтарь Арканум'}],
		});

		results.arcanumShortDescRu = await callBotJson(arcanumToken, 'setMyShortDescription', {
			language_code: 'ru',
			short_description:
				'Алтарь «Арканум»: 78 гравюр 1909 года и расклады. Звездочёт: @arcanum_aurelium_bot',
		});
		results.arcanumShortDescBe = await callBotJson(arcanumToken, 'setMyShortDescription', {
			language_code: 'be',
			short_description:
				'Алтар «Арканум»: 78 гравюр 1909 года і расклады. Звездар: @arcanum_aurelium_bot',
		});
		results.arcanumShortDescEn = await callBotJson(arcanumToken, 'setMyShortDescription', {
			short_description:
				'Arcanum Altar: 78 gilded 1909 Tarot plates & Grimoire. Aurelius: @arcanum_aurelium_bot',
		});

		results.arcanumDescRu = await callBotJson(arcanumToken, 'setMyDescription', {
			language_code: 'ru',
			description: [
				'✦ Алтарь «Арканум» · Пиксельное Таро (Mini App)',
				'',
				'78 пиксельных гравюр Памелы Колман Смит (1909), живой волшебник Аурелий, четыре расклада, фаза Луны и приватный Гримуар без куки и трекеров.',
				'',
				'• Нажмите «✦ Алтарь» для запуска приложения',
				'• Живая беседа и толкование: @arcanum_aurelium_bot',
				'• Канал святилища: @arcanum_fate',
			].join('\n'),
		});
		results.arcanumDescBe = await callBotJson(arcanumToken, 'setMyDescription', {
			language_code: 'be',
			description: [
				'✦ Алтар «Арканум» · Інтэрактыўнае Таро (Mini App)',
				'',
				'78 пазалочаных гравюр Памелы Колман Сміт (1909), чатыры расклады, фаза Месяца і прыватны Грымуар без кукі і трэкераў.',
				'',
				'• Націсніце «✦ Алтар» для запуску праграмы',
				'• Жывая гутарка са Звездаром Аўрэліем: @arcanum_aurelium_bot',
				'• Канал свяцілішча: @arcanum_fate',
			].join('\n'),
		});
		results.arcanumDescEn = await callBotJson(arcanumToken, 'setMyDescription', {
			description: [
				'✦ Arcanum Altar · Interactive Tarot Sanctuary (Mini App)',
				'',
				'78 gilded 1909 Pamela Colman Smith Tarot plates, four spreads, lunar telemetry, and a local-only Grimoire.',
				'',
				'• Open the Mini App Altar below',
				'• Live chat with Stargazer Aurelius: @arcanum_aurelium_bot',
				'• Channel: @arcanum_fate',
			].join('\n'),
		});

		results.arcanumMenuButton = await callBotJson(arcanumToken, 'setChatMenuButton', {
			menu_button: {
				type: 'web_app',
				text: '✦ Алтарь',
				web_app: {url: `${siteUrl}/ru`},
			},
		});

		const arcanumPhotos = (await callBotJson(arcanumToken, 'getUserProfilePhotos', {
			user_id: SITE.telegramBotId,
			limit: 1,
		})) as {ok: boolean; result?: {total_count?: number}};
		if (
			forceBotPhotos ||
			(arcanumPhotos.ok && (arcanumPhotos.result?.total_count ?? 0) === 0)
		) {
			results.arcanumProfilePhoto = await uploadBotProfilePhotoFromDisk(
				arcanumToken,
				'brand/arcanum-bot-icon.jpg',
			);
		} else {
			results.arcanumProfilePhoto = {skipped: 'already_set'};
		}

		results.arcanumWebhook = await callBotJson(arcanumToken, 'setWebhook', {
			url: `${siteUrl}/api/telegram/arcanum`,
			secret_token: deriveWebhookSecret(arcanumToken),
			allowed_updates: ['message', 'callback_query'],
			drop_pending_updates: false,
		});

		// Update Channel & Group bios using native Telegram @mentions (no external website URL)
		results.channelDesc = await callBotJson(arcanumToken, 'setChatDescription', {
			chat_id: SITE.telegramChannelId,
			description:
				'Пиксельное святилище Таро «Арканум»: 78 карт 1909 года в стиле 4×4 Bayer и открытый код. Алтарь Mini App: @arcanum_fate_bot · ИИ-Волшебник Аурелий: @arcanum_aurelium_bot',
		});

		results.groupDesc = await callBotJson(arcanumToken, 'setChatDescription', {
			chat_id: SITE.telegramGroupId,
			description:
				'Гостиная канала @arcanum_fate. Обсуждаем 78 Арканов и проект «Арканум». В чате отвечает ИИ-Звездочёт Аурелий (@arcanum_aurelium_bot), а Mini App Алтарь открывается в @arcanum_fate_bot.',
		});

		if (cleanPostButtons) {
			const postMarkups: Array<{
				key: string;
				chatId: number;
				messageId: number;
				buttons: Array<{text: string; url: string}>;
			}> = [
				{
					key: 'channelPost3',
					chatId: SITE.telegramChannelId,
					messageId: 3,
					buttons: [
						{text: '✦ Алтарь «Арканум»', url: `${SITE.telegramBotUrl}?start=altar`},
						{text: '☾ Звездочёт Аурелий', url: SITE.aureliumBotUrl},
					],
				},
				{
					key: 'channelPost4',
					chatId: SITE.telegramChannelId,
					messageId: 4,
					buttons: [
						{text: '✦ Алтарь «Арканум»', url: `${SITE.telegramBotUrl}?start=altar`},
						{text: '☾ Гостиная', url: SITE.telegramGroupInviteUrl},
					],
				},
				{
					key: 'channelPost5',
					chatId: SITE.telegramChannelId,
					messageId: 5,
					buttons: [
						{text: '☾ Звездочёт Аурелий', url: SITE.aureliumBotUrl},
						{text: '✦ Алтарь «Арканум»', url: `${SITE.telegramBotUrl}?start=altar`},
					],
				},
				{
					key: 'channelPost6',
					chatId: SITE.telegramChannelId,
					messageId: 6,
					buttons: [
						{text: '✦ Алтарь «Арканум»', url: `${SITE.telegramBotUrl}?start=triad`},
						{text: '☾ Звездочёт Аурелий', url: SITE.aureliumBotUrl},
					],
				},
				{
					key: 'channelPost7',
					chatId: SITE.telegramChannelId,
					messageId: 7,
					buttons: [
						{text: '✦ Вытянуть карту', url: `${SITE.telegramBotUrl}?start=daily`},
						{text: '☾ Звездочёт Аурелий', url: SITE.aureliumBotUrl},
					],
				},
				{
					key: 'groupPost9',
					chatId: SITE.telegramGroupId,
					messageId: 9,
					buttons: [
						{text: '✦ Алтарь «Арканум»', url: `${SITE.telegramBotUrl}?start=altar`},
						{text: '☾ Звездочёт Аурелий', url: SITE.aureliumBotUrl},
					],
				},
			];

			for (const entry of postMarkups) {
				results[entry.key] = await callBotJson(arcanumToken, 'editMessageReplyMarkup', {
					chat_id: entry.chatId,
					message_id: entry.messageId,
					reply_markup: {
						inline_keyboard: [entry.buttons],
					},
				});
			}
		}

		if (updateChatPhotos) {
			results.channelPhoto = await uploadChatPhotoFromDisk(
				arcanumToken,
				SITE.telegramChannelId,
				'brand/telegram-channel-icon.png',
			);
			results.groupPhoto = await uploadChatPhotoFromDisk(
				arcanumToken,
				SITE.telegramGroupId,
				'brand/telegram-group-icon.png',
			);
		}

		if (updatePostCovers) {
			const coverTargets: Array<{key: string; messageId: number; path: string}> = [
				{key: 'channelCover3', messageId: 3, path: 'og/ru.png'},
				{key: 'channelCover4', messageId: 4, path: 'telegram/post-1909-etching.png'},
				{key: 'channelCover5', messageId: 5, path: 'telegram/post-aurelius-oracle.png'},
				{key: 'channelCover6', messageId: 6, path: 'telegram/post-four-rituals.png'},
				{key: 'channelCover7', messageId: 7, path: 'telegram/post-arcana-star.png'},
			];
			for (const target of coverTargets) {
				results[target.key] = await editMessagePhotoFromDisk(
					arcanumToken,
					SITE.telegramChannelId,
					target.messageId,
					target.path,
				);
			}
		}
	}

	// 2. Configure @arcanum_aurelium_bot (AI Wizard, Stargazer & Community Assistant)
	if (aureliumToken) {
		const wizCmdsRu = [
			{command: 'start', description: 'Начать беседу со Звездочётом Аурелием'},
			{command: 'card', description: 'Вытянуть гравюру 1909 года прямо в чате'},
			{command: 'fate', description: 'Расклад из 3 карт «Триада Судьбы» в чате'},
			{command: 'topic', description: 'Вопрос к размышлению о Таро и проекте'},
			{command: 'about', description: 'Об устройстве святилища «Арканум»'},
			{command: 'help', description: 'Все возможности Звездочёта'},
		];
		const wizCmdsBe = [
			{command: 'start', description: 'Пачаць гутарку са Звездаром Аўрэліем'},
			{command: 'card', description: 'Выцягнуць гравюру 1909 года ў чаце'},
			{command: 'fate', description: 'Расклад з 3 карт «Трыяда Лёсу» ў чаце'},
			{command: 'topic', description: 'Пытанне да размовы пра Таро і праект'},
			{command: 'about', description: 'Пра свяцілішча «Арканум»'},
			{command: 'help', description: 'Усе магчымасці Звездара'},
		];
		const wizCmdsEn = [
			{command: 'start', description: 'Converse with AI Stargazer Aurelius'},
			{command: 'card', description: 'Draw an engraved 1909 plate in chat'},
			{command: 'fate', description: '3-card Triad of Fate reading in chat'},
			{command: 'topic', description: 'Tarot & project discussion prompt'},
			{command: 'about', description: 'About the Arcanum sanctuary'},
			{command: 'help', description: 'Guide to Stargazer Aurelius'},
		];

		results.aureliumCommandsRu = await callBotJson(aureliumToken, 'setMyCommands', {
			language_code: 'ru',
			commands: wizCmdsRu,
		});
		results.aureliumCommandsBe = await callBotJson(aureliumToken, 'setMyCommands', {
			language_code: 'be',
			commands: wizCmdsBe,
		});
		results.aureliumCommandsEn = await callBotJson(aureliumToken, 'setMyCommands', {
			commands: wizCmdsEn,
		});
		results.aureliumCommandsGroupRu = await callBotJson(aureliumToken, 'setMyCommands', {
			scope: {type: 'all_group_chats'},
			language_code: 'ru',
			commands: wizCmdsRu,
		});
		results.aureliumCommandsGroupDefault = await callBotJson(aureliumToken, 'setMyCommands', {
			scope: {type: 'all_group_chats'},
			commands: wizCmdsRu,
		});

		results.aureliumShortDescRu = await callBotJson(aureliumToken, 'setMyShortDescription', {
			language_code: 'ru',
			short_description:
				'ИИ-Звездочёт Аурелий: беседы о Таро и расклады в чате. Алтарь: @arcanum_fate_bot',
		});
		results.aureliumShortDescBe = await callBotJson(aureliumToken, 'setMyShortDescription', {
			language_code: 'be',
			short_description:
				'ШІ-Звездар Аўрэлій: гутаркі пра Таро і расклады ў чаце. Алтар: @arcanum_fate_bot',
		});
		results.aureliumShortDescEn = await callBotJson(aureliumToken, 'setMyShortDescription', {
			short_description:
				'AI Stargazer Aurelius: Tarot dialogue & chat readings. Altar: @arcanum_fate_bot',
		});

		results.aureliumDescRu = await callBotJson(aureliumToken, 'setMyDescription', {
			language_code: 'ru',
			description: [
				'✦ Звездочёт Аурелий · ИИ-Хранитель 78 Пластин',
				'',
				'Я веду живые беседы о символике Таро 1909 года, помогаю увидеть узоры судьбы и рассказываю об устройстве проекта «Арканум».',
				'',
				'• Напишите любой вопрос или назовите интересующий Аркан',
				'• Команды в чате: /card и /fate',
				'• Алтарь Mini App: @arcanum_fate_bot · Канал: @arcanum_fate',
			].join('\n'),
		});
		results.aureliumDescBe = await callBotJson(aureliumToken, 'setMyDescription', {
			language_code: 'be',
			description: [
				'✦ Звездар Аўрэлій · ШІ-Захавальнік 78 Пласцін',
				'',
				'Я вяду жывыя гутаркі пра сімволіку Таро 1909 года, дапамагаю чытаць узоры лёсу і распавядаю пра праект «Арканум».',
				'',
				'• Напішыце сваё пытанне альбо назавіце Аркан',
				'• Каманды: /card і /fate',
				'• Алтар Mini App: @arcanum_fate_bot · Канал: @arcanum_fate',
			].join('\n'),
		});
		results.aureliumDescEn = await callBotJson(aureliumToken, 'setMyDescription', {
			description: [
				'✦ Stargazer Aurelius · AI Wizard & Tarot Companion',
				'',
				'Converse with me about any of the 78 December 1909 Tarot plates, draw /card or /fate readings right in chat, and explore the Arcanum project.',
				'',
				'• Mini App Altar: @arcanum_fate_bot · Channel: @arcanum_fate',
			].join('\n'),
		});

		results.aureliumMenuButton = await callBotJson(aureliumToken, 'setChatMenuButton', {
			menu_button: {type: 'commands'},
		});

		const aureliumPhotos = (await callBotJson(aureliumToken, 'getUserProfilePhotos', {
			user_id: SITE.aureliumBotId,
			limit: 1,
		})) as {ok: boolean; result?: {total_count?: number}};
		if (
			forceBotPhotos ||
			(aureliumPhotos.ok && (aureliumPhotos.result?.total_count ?? 0) === 0)
		) {
			results.aureliumProfilePhoto = await uploadBotProfilePhotoFromDisk(
				aureliumToken,
				'brand/aurelium-bot-icon.jpg',
			);
		} else {
			results.aureliumProfilePhoto = {skipped: 'already_set'};
		}

		results.aureliumWebhook = await callBotJson(aureliumToken, 'setWebhook', {
			url: `${siteUrl}/api/telegram/aurelium`,
			secret_token: deriveWebhookSecret(aureliumToken),
			allowed_updates: ['message', 'edited_message', 'callback_query', 'my_chat_member'],
			drop_pending_updates: false,
		});
	}

	return NextResponse.json({
		ok: true,
		llmConfigured,
		results,
	});
}
