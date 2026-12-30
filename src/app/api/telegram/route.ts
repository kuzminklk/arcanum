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
				'Алтарь «Арканум»: 78 пиксельных Арканов и два ритуала. Маг: @arcanum_aurelium_bot',
		});
		results.arcanumShortDescBe = await callBotJson(arcanumToken, 'setMyShortDescription', {
			language_code: 'be',
			short_description:
				'Алтар «Арканум»: 78 піксельных Арканаў і два рытуалы. Маг: @arcanum_aurelium_bot',
		});
		results.arcanumShortDescEn = await callBotJson(arcanumToken, 'setMyShortDescription', {
			short_description:
				'Arcanum Altar: 78 pixel 1909 plates & two rituals. Magician: @arcanum_aurelium_bot',
		});

		results.arcanumDescRu = await callBotJson(arcanumToken, 'setMyDescription', {
			language_code: 'ru',
			description: [
				'✦ Алтарь «Арканум» · Пиксельное Таро (Mini App)',
				'',
				'Единая система аметиста и золота: 78 пиксельных пластин Памелы Колман Смит (1909, 120×206), анимированный Маг Аурелий и два цельных ритуала — расклад карт (I / III / V / ±) или прямой вопрос.',
				'',
				'• Нажмите «✦ Алтарь» для запуска приложения',
				'• Живая беседа и карты в чате: @arcanum_aurelium_bot',
				'• Канал святилища: @arcanum_fate',
			].join('\n'),
		});
		results.arcanumDescBe = await callBotJson(arcanumToken, 'setMyDescription', {
			language_code: 'be',
			description: [
				'✦ Алтар «Арканум» · Піксельнае Таро (Mini App)',
				'',
				'Адзіная сістэма аметысту і золата: 78 піксельных пласцін Памелы Колман Сміт (1909, 120×206), анімаваны Маг Аўрэлій і два рытуалы — расклад карт (I / III / V / ±) або прамое пытанне.',
				'',
				'• Націсніце «✦ Алтар» для запуску праграмы',
				'• Жывая гутарка са Звездаром Аўрэліем: @arcanum_aurelium_bot',
				'• Канал свяцілішча: @arcanum_fate',
			].join('\n'),
		});
		results.arcanumDescEn = await callBotJson(arcanumToken, 'setMyDescription', {
			description: [
				'✦ Arcanum Altar · Pixel-Art Tarot Sanctuary (Mini App)',
				'',
				'Unified Amethyst & Gold design: 78 December 1909 16-bit plates (120×206), animated Magician Aurelius, and two clean rituals — Card Spread (I / III / V / ±) or Direct Question.',
				'',
				'• Open the Mini App Altar below',
				'• Live chat with Magician Aurelius: @arcanum_aurelium_bot',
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
				'Пиксельное святилище Таро «Арканум» в аметисте и золоте: 78 карт 1909 года (16-bit пиксель-арт) и два ритуала. Алтарь Mini App: @arcanum_fate_bot · ИИ-Маг Аурелий: @arcanum_aurelium_bot',
		});

		results.groupDesc = await callBotJson(arcanumToken, 'setChatDescription', {
			chat_id: SITE.telegramGroupId,
			description:
				'Гостиная канала @arcanum_fate. Обсуждаем 78 Арканов и обновление «Аметист и Золото». В чате отвечает ИИ-Маг Аурелий (@arcanum_aurelium_bot), а Алтарь открывается в @arcanum_fate_bot.',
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
			const coverTargets: Array<{
				key: string;
				messageId: number;
				path: string;
				captionHtml: string;
				buttons: Array<{text: string; url: string}>;
			}> = [
				{
					key: 'channelCover3',
					messageId: 3,
					path: 'og/ru.png',
					captionHtml: [
						'✦ <b>Святилище «Арканум» · Обновление «Аметист и Золото»</b>',
						'',
						'Мы собрали весь проект в единую пиксельную дизайн-систему вокруг нового образа <b>Мага Аурелия</b> — строго два акцента (золото и аметист), обсидиановая ночь и дневной пергамент.',
						'',
						'• 78 карт декабря 1909 года в 16-bit пиксель-арте 120×206 (RU · BE · EN)',
						'• Два цельных ритуала на Алтаре: <b>расклад карт</b> или <b>прямой вопрос</b> Магу',
						'• Без куки, трекеров и серверной базы — Гримуар хранится только у вас',
					].join('\n'),
					buttons: [
						{text: '✦ Алтарь «Арканум»', url: `${SITE.telegramBotUrl}?start=altar`},
						{text: '☾ Маг Аурелий', url: SITE.aureliumBotUrl},
					],
				},
				{
					key: 'channelCover4',
					messageId: 4,
					path: 'telegram/post-1909-etching.png',
					captionHtml: [
						'✦ <b>Единая пиксельная система · Аметист и золото</b>',
						'',
						'Отказ от шума и лишней пестроты: все 78 сканов Памелы Колман Смит (декабрь 1909, Public Domain) очищены от краёв и зерна и переведены в <b>16-bit пиксель-арт</b> (120×206 ×3) в единой палитре обсидиана, аметиста, золота и пергамента.',
						'',
						'Вес всей колоды — всего <b>0,59 МБ</b> без потерь. Каждая пластина чётко читается и в ночной, и в пергаментной теме.',
					].join('\n'),
					buttons: [
						{text: '✦ Алтарь «Арканум»', url: `${SITE.telegramBotUrl}?start=altar`},
						{text: '☾ Гостиная', url: SITE.telegramGroupInviteUrl},
					],
				},
				{
					key: 'channelCover5',
					messageId: 5,
					path: 'telegram/post-aurelius-oracle.png',
					captionHtml: [
						'✦ <b>Маг Аурелий · Один живой голос</b>',
						'',
						'Аурелий теперь в центре обсерватории — в капюшоне, с посохом, знаком бесконечности и живой анимацией произнесения. Вместо четырёх разрозненных карточек вы получаете <b>один связный монолог</b> с кликабельными ссылками на выпавшие Арканы.',
						'',
						'А если хочется просто поговорить — напишите Магу напрямую в @arcanum_aurelium_bot или откройте вкладку «Прямой вопрос» на Алтаре.',
					].join('\n'),
					buttons: [
						{text: '☾ Маг Аурелий', url: SITE.aureliumBotUrl},
						{text: '✦ Алтарь «Арканум»', url: `${SITE.telegramBotUrl}?start=altar`},
					],
				},
				{
					key: 'channelCover6',
					messageId: 6,
					path: 'telegram/post-four-rituals.png',
					captionHtml: [
						'✦ <b>Два ритуала на Алтаре · Без лишнего шума</b>',
						'',
						'Мы убрали дублирующие секции и кнопки. Теперь у зеркала есть ровно две ясные формы обращения:',
						'',
						'<b>01 · Расклад карт</b> — <code>I</code> (Карта Дня), <code>III</code> (Триада), <code>V</code> (Перекрёсток) или <code>±</code> (Да / Нет)',
						'<b>02 · Прямой вопрос</b> — свободная многоходовая беседа с Аурелием, которую в один тап можно перенести на карты.',
					].join('\n'),
					buttons: [
						{text: '✦ Открыть Алтарь', url: `${SITE.telegramBotUrl}?start=triad`},
						{text: '☾ Маг Аурелий', url: SITE.aureliumBotUrl},
					],
				},
				{
					key: 'channelCover7',
					messageId: 7,
					path: 'telegram/post-arcana-star.png',
					captionHtml: [
						'✦ <b>Разбор пластины · XVII Звезда</b>',
						'',
						'Тихий путеводный свет после бури: восьмилучевая звезда надежды, два кувшина живой воды над прудом и сушей, птица мысли на кроне вдали.',
						'',
						'• <b>Прямая:</b> исцеление, дальний ориентир, чистота замысла',
						'• <b>Перевёрнутая:</b> усталость и сомнение, заслонившие родник',
						'',
						'Какая гравюра в новой палитре аметиста и золота откликается вам сильнее всего? Поделитесь в комментариях и «Гостиной».',
					].join('\n'),
					buttons: [
						{text: '✦ Вытянуть карту', url: `${SITE.telegramBotUrl}?start=daily`},
						{text: '☾ Маг Аурелий', url: SITE.aureliumBotUrl},
					],
				},
			];
			for (const target of coverTargets) {
				results[target.key] = await editMessagePhotoFromDisk(
					arcanumToken,
					SITE.telegramChannelId,
					target.messageId,
					target.path,
					{
						captionHtml: target.captionHtml,
						replyMarkup: {inline_keyboard: [target.buttons]},
					},
				);
			}

			results.groupPost9 = await callBotJson(arcanumToken, 'editMessageText', {
				chat_id: SITE.telegramGroupId,
				message_id: 9,
				text: [
					'✦ <b>Добро пожаловать в «Гостиную» канала «Святилище»</b>',
					'',
					'Мы обновили «Арканум» до единой пиксельной системы <b>«Аметист и Золото»</b> вокруг образа Мага Аурелия:',
					'• @arcanum_fate_bot — Mini App Алтарь с двумя ритуалами (<b>расклад карт</b> I/III/V/± или <b>прямой вопрос</b>)',
					'• @arcanum_aurelium_bot — живой ИИ-Маг прямо здесь в чате (<code>/card</code>, <code>/fate</code> или просто пишите)',
					'',
					'Расскажите, как вам новый стиль гравюр и какой Аркан сегодня выпадал вам чаще всего?',
				].join('\n'),
				parse_mode: 'HTML',
				disable_web_page_preview: true,
				reply_markup: {
					inline_keyboard: [
						[
							{text: '✦ Алтарь «Арканум»', url: `${SITE.telegramBotUrl}?start=altar`},
							{text: '☾ Маг Аурелий', url: SITE.aureliumBotUrl},
						],
					],
				},
			});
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
				'ИИ-Маг Аурелий: прямые беседы о Таро и расклады в чате. Алтарь: @arcanum_fate_bot',
		});
		results.aureliumShortDescBe = await callBotJson(aureliumToken, 'setMyShortDescription', {
			language_code: 'be',
			short_description:
				'ШІ-Маг Аўрэлій: прамыя гутаркі пра Таро і расклады ў чаце. Алтар: @arcanum_fate_bot',
		});
		results.aureliumShortDescEn = await callBotJson(aureliumToken, 'setMyShortDescription', {
			short_description:
				'AI Magician Aurelius: direct Tarot chat & draws. Altar: @arcanum_fate_bot',
		});

		results.aureliumDescRu = await callBotJson(aureliumToken, 'setMyDescription', {
			language_code: 'ru',
			description: [
				'✦ Маг Аурелий · ИИ-Хранитель 78 Арканов',
				'',
				'Я отвечаю одним живым голосом в аметисте и золоте: толкование всех 78 пиксельных пластин 1909 года, прямые беседы и быстрые расклады.',
				'',
				'• Напиши любой вопрос прямо сюда',
				'• Команды в чате: /card и /fate',
				'• Алтарь Mini App: @arcanum_fate_bot · Канал: @arcanum_fate',
			].join('\n'),
		});
		results.aureliumDescBe = await callBotJson(aureliumToken, 'setMyDescription', {
			language_code: 'be',
			description: [
				'✦ Маг Аўрэлій · ШІ-Захавальнік 78 Арканаў',
				'',
				'Я адказваю адным жывым голасам у аметысце і золаце: тлумачэнне 78 піксельных пласцін 1909 года, прамыя гутаркі і хуткія расклады.',
				'',
				'• Напішы любое пытанне наўпрост сюды',
				'• Каманды: /card і /fate',
				'• Алтар Mini App: @arcanum_fate_bot · Канал: @arcanum_fate',
			].join('\n'),
		});
		results.aureliumDescEn = await callBotJson(aureliumToken, 'setMyDescription', {
			description: [
				'✦ Magician Aurelius · AI Keeper of the 78 Arcana',
				'',
				'One living voice in Amethyst & Gold: direct Tarot dialogue, all 78 pixel-etched 1909 plates, and instant /card or /fate draws in chat.',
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
