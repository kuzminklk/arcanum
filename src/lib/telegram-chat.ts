import {createHmac, randomInt, timingSafeEqual} from 'node:crypto';
import type {Locale} from '@/i18n/routing';
import {ELEMENT_LABELS, SUIT_LABELS, getDeck, getSpread, type TarotCard} from '@/content/tarot';
import {getLunarTelemetry} from './lunar';
import {generateOracleReading, type OracleCardPayload} from './oracle-engine';
import {SITE, getSiteUrl, shortTelegramLink} from './site';

/**
 * Built-in Telegram system pseudobots representing real humans posting
 * as an anonymous group admin (`@GroupAnonymousBot`) or as a channel persona
 * (`@Channel_Bot`), vs `777000` (`Telegram` automatic channel post forwarder).
 */
export const TG_GROUP_ANONYMOUS_BOT_ID = 1087968824;
export const TG_CHANNEL_PERSONA_BOT_ID = 136817688;
export const TG_AUTOMATIC_FORWARD_USER_ID = 777000;

export interface ChatContextInput {
	chatId?: number;
	chatType: 'private' | 'group' | 'supergroup' | 'channel' | string;
	botUsername: string;
	botId: number;
	text: string;
	fromId?: number;
	fromIsBot?: boolean;
	isAutomaticForward?: boolean;
	senderChatId?: number;
	replyToFromId?: number;
	replyToFromIsBot?: boolean;
	replyToSenderChatId?: number;
	replyToIsAutomaticForward?: boolean;
}

const AURELIUM_CALLSIGN_RE =
	/@arcanum_aurelium_bot\b|аурели[йяюем]|аўрэлі[йяюем]|aurelius|звездоч[её]т|звездар|оракул|аракул/i;

const TAROT_OR_PROJECT_RE =
	/таро|tarot|аркан|arcan|расклад|spread|карт[аыуеой]|card|гадани|судьб|лёс|fate|гримуар|грымуар|grimoire|жезл|кубк|меч|пентакл|wand|cup|sword|pentacl|шут|блазан|fool|жриц|императр|император|иерофант|влюблен|колесниц|сил[аы]|отшельник|колес[оа]|справедлив|повешен|смерт|умерен|дьявол|башн|веж[аы]|звезд|зорк|лун[аы]|месяц|солнц|сонц|суд|мир|сусвет|проект|project|приложени|mini\s*app|мини-?апп|код|github|офорт|гравюр|1909|памел|уэйт|waite/i;

const APP_ONLY_BARE_COMMANDS = new Set(['altar', 'deck', 'grimoire', 'crossroads']);

export function isHumanOrAnonymousAdmin(
	fromId?: number,
	fromIsBot?: boolean,
	isAutomaticForward?: boolean,
): boolean {
	if (isAutomaticForward) return false;
	if (fromId === TG_AUTOMATIC_FORWARD_USER_ID) return false;
	if (!fromIsBot) return true;
	return fromId === TG_GROUP_ANONYMOUS_BOT_ID || fromId === TG_CHANNEL_PERSONA_BOT_ID;
}

/**
 * Decides whether Stargazer Aurelius (`@arcanum_aurelium_bot`) should reply
 * to an incoming message in private DMs or group chats («Чат Арканума»).
 */
export function shouldBotRespondInChat(ctx: ChatContextInput): boolean {
	if (ctx.chatType === 'channel') return false;
	if (!isHumanOrAnonymousAdmin(ctx.fromId, ctx.fromIsBot, ctx.isAutomaticForward)) {
		return false;
	}

	const trimmed = ctx.text.trim();
	if (!trimmed) return false;

	if (ctx.chatType === 'private') return true;

	// Slash commands in group / supergroup
	if (trimmed.startsWith('/')) {
		const cmdToken = trimmed.split(/\s+/)[0];
		const [rawCmd, targetBot] = cmdToken.slice(1).split('@');
		if (targetBot) {
			return targetBot.toLowerCase() === ctx.botUsername.toLowerCase();
		}
		// Leave Mini-App-only bare commands to @arcanum_fate_bot in shared groups
		if (APP_ONLY_BARE_COMMANDS.has(rawCmd.toLowerCase())) {
			return false;
		}
		return true;
	}

	if (AURELIUM_CALLSIGN_RE.test(trimmed)) return true;

	// Direct reply to Aurelius
	if (ctx.replyToFromId === ctx.botId) return true;

	// Comment thread under a forwarded @arcanum_fate channel post
	if (
		ctx.replyToIsAutomaticForward ||
		ctx.replyToFromId === TG_AUTOMATIC_FORWARD_USER_ID ||
		ctx.replyToSenderChatId === SITE.telegramChannelId
	) {
		return true;
	}

	// If replying specifically to another human/admin (or another bot) without calling Aurelius, don't intrude
	if (ctx.replyToFromId && ctx.replyToFromId !== ctx.botId) {
		return false;
	}

	// Inside the official «Чат Арканума» parlour, respond to all standalone human messages!
	if (ctx.chatId === SITE.telegramGroupId) {
		return true;
	}

	// In any other group where Aurelius might be invited, respond to questions or Tarot/project topics
	return trimmed.includes('?') || TAROT_OR_PROJECT_RE.test(trimmed);
}

export function deriveWebhookSecret(botToken: string): string {
	return createHmac('sha256', 'ArcanumTelegramWebhookV2')
		.update(botToken)
		.digest('hex')
		.slice(0, 48);
}

export function verifyWebhookSecret(
	providedHeader: string | null,
	botToken: string,
	explicitSecret?: string,
): boolean {
	const expected = (explicitSecret?.trim() || deriveWebhookSecret(botToken)).trim();
	if (!providedHeader) return false;
	const a = Buffer.from(providedHeader);
	const b = Buffer.from(expected);
	if (a.length !== b.length) return false;
	return timingSafeEqual(a, b);
}

export function detectChatLocale(text: string, telegramLangCode?: string): Locale {
	if (/[ўЎіІ]/.test(text)) return 'be';
	if (/[а-яА-ЯёЁ]/.test(text)) return 'ru';
	if (/[a-zA-Z]{4,}/.test(text) && !/[а-яА-ЯёЁўЎіІ]/.test(text)) return 'en';

	const norm = (telegramLangCode ?? '').toLowerCase();
	if (norm.startsWith('be')) return 'be';
	if (norm.startsWith('en')) return 'en';
	return 'ru';
}

export function findMentionedCards(text: string, locale: Locale): TarotCard[] {
	const q = text.toLowerCase();
	if (q.length < 3) return [];

	const localesToScan: Locale[] = [locale, 'ru', 'be', 'en'].filter(
		(v, i, arr): v is Locale => arr.indexOf(v) === i,
	);

	const matchedSlugs = new Set<string>();
	for (const loc of localesToScan) {
		const deck = getDeck(loc);
		for (const card of deck) {
			const nameLower = card.copy.name.toLowerCase();
			const stem =
				nameLower.length >= 5
					? nameLower.slice(0, Math.max(4, nameLower.length - 2))
					: nameLower;
			if (q.includes(nameLower) || (stem.length >= 4 && q.includes(stem))) {
				matchedSlugs.add(card.slug);
			}
			if (matchedSlugs.size >= 3) break;
		}
		if (matchedSlugs.size >= 3) break;
	}

	const targetDeck = getDeck(locale);
	return [...matchedSlugs]
		.map((slug) => targetDeck.find((c) => c.slug === slug))
		.filter((c): c is TarotCard => Boolean(c));
}

function tgAnchor(url: string, label: string): string {
	return `<a href="${url}">${escapeHtml(label)}</a>`;
}

function tgPlainRef(url: string, label: string): string {
	return `${label} (${shortTelegramLink(url)})`;
}

const ALTAR_LINK_RU = tgAnchor(SITE.telegramBotUrl, SITE.telegramBotTitle.ru);
const ALTAR_LINK_BE = tgAnchor(SITE.telegramBotUrl, SITE.telegramBotTitle.be);
const ALTAR_LINK_EN = tgAnchor(SITE.telegramBotUrl, SITE.telegramBotTitle.en);
const AURELIUS_LINK_RU = tgAnchor(SITE.aureliumBotUrl, SITE.aureliumBotTitle.ru);
const AURELIUS_LINK_BE = tgAnchor(SITE.aureliumBotUrl, SITE.aureliumBotTitle.be);
const AURELIUS_LINK_EN = tgAnchor(SITE.aureliumBotUrl, SITE.aureliumBotTitle.en);
const CHANNEL_LINK_RU = tgAnchor(SITE.telegramChannelUrl, SITE.telegramChannelTitle.ru);
const CHANNEL_LINK_BE = tgAnchor(SITE.telegramChannelUrl, SITE.telegramChannelTitle.be);
const CHANNEL_LINK_EN = tgAnchor(SITE.telegramChannelUrl, SITE.telegramChannelTitle.en);

const DISCUSSION_TOPICS: Record<Locale, string[]> = {
	ru: [
		'Какой из 22 Старших Арканов вызывает у вас наибольшее внутреннее сопротивление — и почему именно он чаще всего оказывается точкой роста?',
		'Как вы читаете перевёрнутые карты: как предупреждение о внешнем препятствии или как силу, обращённую внутрь?',
		'В «Аркануме» мы перевели сканы Памелы Колман Смит декабря 1909 года в четырёхтоновый ночной золочёный офорт. Какая гравюра в таком свете раскрылась для вас по-новому?',
		`Когда вы стоите перед выбором, вам ближе один прицельный Аркан («Карта Дня» / «Вердикт») или развёрнутый «Перекрёсток Пяти Путей» на ${tgPlainRef(SITE.telegramBotUrl, SITE.telegramBotTitle.ru)}?`,
		`Мы разделили святилище на два бота: ${tgPlainRef(SITE.telegramBotUrl, SITE.telegramBotTitle.ru)} хранит Mini App Алтарь, а я — ${tgPlainRef(SITE.aureliumBotUrl, SITE.aureliumBotTitle.ru)} — веду беседы и расклады в чате. Какой функции вам больше всего хотелось бы в следующих обновлениях?`,
	],
	be: [
		'Які з 22 Старэйшых Арканаў выклікае ў вас найбольшы ўнутраны супраціў — і чаму менавіта ён часцей за ўсё аказваецца кропкай росту?',
		'Як вы чытаеце перавернутыя карты: як засцярогу пра знешнюю перашкоду ці як сілу, скіраваную ўнутр?',
		'У «Аркануме» мы перавялі гравюры Памелы Колман Сміт снежня 1909 года ў пазалочаны начны афорт. Якая пласціна ў такім святле адкрылася для вас па-новаму?',
		`Калі вы стаіце на ростанях, вам бліжэй адзін прыцэльны Аркан альбо разгорнутыя «Ростані Пяці Шляхоў» у ${tgPlainRef(SITE.telegramBotUrl, SITE.telegramBotTitle.be)}?`,
		`Мы падзялілі свяцілішча на два боты: ${tgPlainRef(SITE.telegramBotUrl, SITE.telegramBotTitle.be)} адкрывае Mini App Алтар, а я — ${tgPlainRef(SITE.aureliumBotUrl, SITE.aureliumBotTitle.be)} — вяду жывыя гутаркі ў чаце. Якую магчымасць вы хацелі б убачыць далей?`,
	],
	en: [
		'Which of the 22 Major Arcana stirs the sharpest inner resistance in you — and why do those plates so often mark our truest threshold of growth?',
		'How do you approach reversed cards at the table: as delayed outer momentum, or as an archetype asking for inward shadow work first?',
		'In Arcanum we rendered Pamela Colman Smith’s December 1909 plates as four-tone gilded nocturnal etchings. Which card’s details stand out most vividly to your eye?',
		`When weighing a real crossroads, do you prefer a single pointed plate or the five-card Crossroads spread inside ${tgPlainRef(SITE.telegramBotUrl, SITE.telegramBotTitle.en)}?`,
		`We divided the sanctuary into two companions: ${tgPlainRef(SITE.telegramBotUrl, SITE.telegramBotTitle.en)} hosts the Mini App Altar while I — ${tgPlainRef(SITE.aureliumBotUrl, SITE.aureliumBotTitle.en)} — converse right here in chat. What ritual or feature should we craft next?`,
	],
};

export function pickDiscussionTopic(locale: Locale, seedIndex?: number): string {
	const pool = DISCUSSION_TOPICS[locale];
	const idx =
		typeof seedIndex === 'number'
			? Math.abs(seedIndex) % pool.length
			: randomInt(0, pool.length);
	return pool[idx];
}

export function escapeHtml(raw: string): string {
	return raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export interface QuickCardDrawResult {
	card: TarotCard;
	reversed: boolean;
	photoUrl: string;
	captionHtml: string;
}

export function drawQuickChatCard(locale: Locale): QuickCardDrawResult {
	const deck = getDeck(locale);
	const card = deck[randomInt(0, deck.length)];
	const reversed = randomInt(0, 100) < 28;
	const lunar = getLunarTelemetry(new Date(), locale);
	const siteUrl = getSiteUrl();

	const orient =
		locale === 'ru'
			? reversed
				? 'перевёрнутое положение'
				: 'прямое положение'
			: locale === 'be'
				? reversed
					? 'перавернутае становішча'
					: 'прамое становішча'
				: reversed
					? 'Reversed'
					: 'Upright';

	const meaning = reversed ? card.copy.reversed : card.copy.upright;

	const followUpQuestion =
		locale === 'ru'
			? `А как символ этой гравюры — <i>${card.copy.keywords.join(', ')}</i> — откликается в вашем сегодняшнем дне?`
			: locale === 'be'
				? `А як сімвал гэтай гравюры — <i>${card.copy.keywords.join(', ')}</i> — адгукаецца ў вашым сённяшнім дні?`
				: `How does this plate’s triad — <i>${card.copy.keywords.join(', ')}</i> — echo what is unfolding in your day?`;

	const counselTitle =
		locale === 'be'
			? 'Наказ Аўрэлія:'
			: locale === 'en'
				? 'Aurelius’s Counsel:'
				: 'Напутствие Аурелия:';

	const captionHtml = [
		`✦ <b>${card.roman} · ${escapeHtml(card.copy.name)}</b> <i>(${orient})</i>`,
		`<i>${escapeHtml(card.copy.epithet)}</i>`,
		`${SUIT_LABELS[locale][card.suit]} · ${ELEMENT_LABELS[locale][card.element]} · ${lunar.glyph} ${escapeHtml(lunar.label)}`,
		'',
		escapeHtml(meaning),
		'',
		`<b>${counselTitle}</b> ${escapeHtml(card.copy.counsel)}`,
		'',
		followUpQuestion,
	]
		.join('\n')
		.slice(0, 1020);

	return {
		card,
		reversed,
		photoUrl: `${siteUrl}/cards-jpg/${card.slug}.jpg`,
		captionHtml,
	};
}

export async function generateQuickTriadChatReading(
	locale: Locale,
	question: string,
	seekerName: string,
): Promise<string> {
	const deck = [...getDeck(locale)];
	const spread = getSpread('triad', locale);
	const picked: TarotCard[] = [];
	for (let i = 0; i < 3; i += 1) {
		const idx = randomInt(0, deck.length);
		picked.push(deck.splice(idx, 1)[0]);
	}

	const cardsPayload: OracleCardPayload[] = picked.map((card, i) => {
		const reversed = randomInt(0, 100) < 28;
		const pos = spread.positions[i];
		return {
			slug: card.slug,
			name: card.copy.name,
			epithet: card.copy.epithet,
			roman: card.roman,
			arcana: card.arcana,
			suit: card.suit,
			number: card.number,
			element: card.element,
			astrology: card.astrology,
			polarity: card.polarity,
			reversed,
			keywords: card.copy.keywords,
			upright: card.copy.upright,
			reversedMeaning: card.copy.reversed,
			counsel: card.copy.counsel,
			symbolism: card.copy.symbolism,
			positionLabel: pos.label,
			positionPrompt: pos.prompt,
		};
	});

	const reading = await generateOracleReading({
		kind: 'reading',
		locale,
		spreadId: 'triad',
		spreadTitle: spread.title,
		question,
		seekerName,
		cards: cardsPayload,
	});

	const lines = [
		`✦ <b>${escapeHtml(spread.title)}</b> · ${reading.lunarGlyph} ${escapeHtml(reading.lunarLabel)}`,
		question ? `<i>«${escapeHtml(question)}»</i>` : '',
		'',
		escapeHtml(reading.invocation),
		'',
		...reading.positions.map(
			(p, i) =>
				`<b>0${i + 1} · ${escapeHtml(p.positionLabel)} — ${escapeHtml(p.cardTitle)}</b>\n${escapeHtml(p.reading)}`,
		),
		'',
		`<b>✦ ${locale === 'be' ? 'Наказ Аўрэлія' : locale === 'en' ? 'Counsel' : 'Напутствие Аурелия'}:</b> ${escapeHtml(reading.counsel)}`,
		'',
		locale === 'be'
			? 'Якая з трох пласцін адгукнулася вам наймацней?'
			: locale === 'en'
				? 'Which of these three plates resonates most strongly with your situation?'
				: 'Какая из трёх выпавших пластин откликнулась вам точнее всего?',
	].filter(Boolean);

	return lines.join('\n').slice(0, 3950);
}

export function formatProjectOverview(locale: Locale): string {
	const siteUrl = getSiteUrl();
	if (locale === 'be') {
		return [
			`✦ <b>Пра праект «Арканум»</b>`,
			'',
			`«Арканум» — трохмоўнае (RU · BE · EN) свяцілішча Таро і экасістэма ў Telegram, створаная студыяй «Цыфровая Беларусь»:`,
			'',
			`• <b>Два спадарожнікі:</b> ${ALTAR_LINK_BE} адкрывае інтэрактыўны Mini App Алтар і Грымуар, а я — ${AURELIUS_LINK_BE} — вяду жывыя гутаркі, тлумачу карты і раблю расклады ў чаце.`,
			`• <b>78 гравюр 1909 года:</b> першае выданне Памелы Колман Сміт і А. Э. Уэйта («Roses & Lilies», грамадскі набытак), пераведзенае ў пазалочаны начны афорт.`,
			`• <b>Прыватнасць і адкрыты код:</b> ніякіх кукі, трэкераў і серверных баз — Асабісты Грымуар жыве толькі на вашай прыладзе. Код: <a href="${SITE.githubUrl}">github.com/kuzminklk/arcanum</a>.`,
			'',
			`Канал: ${CHANNEL_LINK_BE} · Чат: ${tgAnchor(SITE.telegramGroupInviteUrl, SITE.telegramGroupTitle.be)} · Веб: <a href="${siteUrl}/be">${siteUrl.replace(/^https?:\/\//, '')}</a>`,
			'',
			`А што вам цікавей за ўсё ў «Аркануме» — візуальны стыль гравюр, сімволіка Арканаў ці інжынерная частка праекта?`,
		].join('\n');
	}
	if (locale === 'en') {
		return [
			`✦ <b>About the Arcanum Project</b>`,
			'',
			`Arcanum is a trilingual (RU · BE · EN) Tarot sanctuary and Telegram ecosystem crafted by Digital Belarus:`,
			'',
			`• <b>Two Dedicated Bots:</b> ${ALTAR_LINK_EN} hosts the tactile Mini App Altar & Grimoire, while I — ${AURELIUS_LINK_EN} — converse with seekers, draw cards, and discuss lore right in chat.`,
			`• <b>78 Engraved 1909 Plates:</b> Pamela Colman Smith & A. E. Waite’s December 1909 edition (“Roses & Lilies”, Public Domain), etched into four-tone gilded nocturnal plates.`,
			`• <b>Privacy & Open Source:</b> Zero cookies, zero analytics, zero server database. Code: <a href="${SITE.githubUrl}">github.com/kuzminklk/arcanum</a>.`,
			'',
			`Channel: ${CHANNEL_LINK_EN} · Chat: ${tgAnchor(SITE.telegramGroupInviteUrl, SITE.telegramGroupTitle.en)} · Web: <a href="${siteUrl}/en">${siteUrl.replace(/^https?:\/\//, '')}</a>`,
			'',
			`Which side of Arcanum intrigues you most right now — the 1909 Tarot symbolism, the gilded grimoire design, or how the AI oracle is engineered?`,
		].join('\n');
	}
	return [
		`✦ <b>О проекте «Арканум»</b>`,
		'',
		`«Арканум» — трёхъязычное (RU · BE · EN) святилище Таро и Telegram-экосистема, созданная инженерной студией «Цифровая Беларусь»:`,
		'',
		`• <b>Два специализированных бота:</b> ${ALTAR_LINK_RU} отвечает за интерактивный Mini App Алтарь, тасование и Гримуар, а я — ${AURELIUS_LINK_RU} — веду живые беседы, помогаю толковать судьбу и разбираю Арканы прямо в чате.`,
		`• <b>78 гравюр 1909 года:</b> первое лондонское издание Памелы Колман Смит и А. Э. Уэйта («Roses & Lilies», общественное достояние), переведённое конвейером Python + Pillow в четырёхтоновый золочёный ночной офорт.`,
		`• <b>Приватность и открытый код:</b> никаких куки, аналитики и серверных баз — Личный Гримуар хранится строго на вашем устройстве. Репозиторий: <a href="${SITE.githubUrl}">github.com/kuzminklk/arcanum</a>.`,
		'',
		`Канал: ${CHANNEL_LINK_RU} · Чат: ${tgAnchor(SITE.telegramGroupInviteUrl, SITE.telegramGroupTitle.ru)} · Веб: <a href="${siteUrl}/ru">${siteUrl.replace(/^https?:\/\//, '')}</a>`,
		'',
		`А какая грань «Арканума» вам ближе всего — символика карт 1909 года, визуальный язык ночного гримуара или разделение Алтаря и ИИ-Звездочёта?`,
	].join('\n');
}

export interface GenerateChatReplyOptions {
	text: string;
	locale: Locale;
	senderName: string;
	isGroup: boolean;
	replyToText?: string;
}

interface ChatLlmProvider {
	kind: 'openai-compat' | 'gemini';
	apiKey: string;
	endpoint: string;
	model: string;
}

function resolveServerChatLlm(): ChatLlmProvider | null {
	if (process.env.ORACLE_API_KEY?.trim()) {
		const base = (process.env.ORACLE_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(
			/\/+$/,
			'',
		);
		return {
			kind: 'openai-compat',
			apiKey: process.env.ORACLE_API_KEY.trim(),
			endpoint: `${base}/chat/completions`,
			model: process.env.ORACLE_MODEL?.trim() || 'gpt-4o-mini',
		};
	}
	if (process.env.DEEPSEEK_API_KEY?.trim()) {
		return {
			kind: 'openai-compat',
			apiKey: process.env.DEEPSEEK_API_KEY.trim(),
			endpoint: 'https://api.deepseek.com/v1/chat/completions',
			model: process.env.DEEPSEEK_MODEL?.trim() || 'deepseek-chat',
		};
	}
	if (process.env.GEMINI_API_KEY?.trim()) {
		const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
		return {
			kind: 'gemini',
			apiKey: process.env.GEMINI_API_KEY.trim(),
			endpoint: `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
			model,
		};
	}
	if (process.env.OPENAI_API_KEY?.trim()) {
		return {
			kind: 'openai-compat',
			apiKey: process.env.OPENAI_API_KEY.trim(),
			endpoint: 'https://api.openai.com/v1/chat/completions',
			model: process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini',
		};
	}
	return null;
}

export function synthesizeFallbackChatReply(opts: GenerateChatReplyOptions): string {
	const {text, locale, senderName, replyToText} = opts;
	const lunar = getLunarTelemetry(new Date(), locale);
	const mentioned = findMentionedCards(`${text} ${replyToText ?? ''}`, locale);
	const q = text.toLowerCase();

	if (mentioned.length > 0) {
		const c = mentioned[0];
		if (locale === 'be') {
			return `Цудоўны выбар для размовы, ${senderName}: пласціна «${c.copy.name}» (${c.roman}, ${c.astrology}) — гэта ${c.copy.epithet.toLowerCase()}. ${c.copy.symbolism} У прамым становішчы яна нясе ${c.copy.keywords.join(', ')}. А ў якім раскладзе ці жыццёвым сюжэце гэты Аркан сустракаўся вам апошнім часам?`;
		}
		if (locale === 'en') {
			return `A fine plate to hold up to the lantern, ${senderName}: ${c.copy.name} (${c.roman}, ${c.astrology}) — ${c.copy.epithet.toLowerCase()}. ${c.copy.symbolism} Upright, it speaks of ${c.copy.keywords.join(', ')}. Have you drawn this Arcana recently, or does one of its symbols catch your eye today?`;
		}
		return `Прекрасный Аркан для беседы, ${senderName}: пластина «${c.copy.name}» (${c.roman}, ${c.astrology}) — это ${c.copy.epithet.toLowerCase()}. ${c.copy.symbolism} В прямом положении она раскрывает ${c.copy.keywords.join(', ')}. Выпадала ли вам эта карта недавно, или какой-то её символ особенно откликнулся сегодня?`;
	}

	const isAboutProject =
		/проект|project|арканум|arcanum|код|github|бот|mini\s*app|мини-?апп|дизайн|офорт|приватн|гримуар/.test(
			q,
		);
	if (isAboutProject) {
		if (locale === 'be') {
			return `Дзякуй за цікавасць да «Арканума», ${senderName}! Цяпер у нас два спадарожнікі: ${tgPlainRef(SITE.telegramBotUrl, SITE.telegramBotTitle.be)} адкрывае Mini App Алтар з 78 пазалочанымі гравюрамі 1909 года, а я — ${tgPlainRef(SITE.aureliumBotUrl, SITE.aureliumBotTitle.be)} — дапамагаю тлумачыць карты і гутару ў чаце. Вы ўжо паспелі паспрабаваць расклад на Алтары ці хочаце выцягнуць карту тут праз /card?`;
		}
		if (locale === 'en') {
			return `Glad you asked about Arcanum, ${senderName}! We split the sanctuary into two companions: ${tgPlainRef(SITE.telegramBotUrl, SITE.telegramBotTitle.en)} opens the tactile Mini App Altar with all 78 gilded 1909 plates, while I — ${tgPlainRef(SITE.aureliumBotUrl, SITE.aureliumBotTitle.en)} — interpret fate and converse right here in chat. Have you shuffled a spread in the Mini App yet, or shall we draw a /card together here?`;
		}
		return `Рад беседе об устройстве «Арканума», ${senderName}! Мы разделили святилище на двух помощников: ${tgPlainRef(SITE.telegramBotUrl, SITE.telegramBotTitle.ru)} открывает тактильный Mini App Алтарь с 78 золочёными гравюрами 1909 года, а я — ${tgPlainRef(SITE.aureliumBotUrl, SITE.aureliumBotTitle.ru)} — помогаю разгадывать узоры судьбы и веду беседы в чате. Успели ли вы уже опробовать Алтарь или вытянем карту прямо здесь командой /card?`;
	}

	const topicQuestion = pickDiscussionTopic(locale);
	if (locale === 'be') {
		return `Вітаю ў святле абсерваторыі, ${senderName}. Зараз над намі ${lunar.label.toLowerCase()} (${lunar.illumination}%) — ${lunar.omen.toLowerCase()} Дарэчы, цікава ваша меркаванне: ${topicQuestion.charAt(0).toLowerCase()}${topicQuestion.slice(1)}`;
	}
	if (locale === 'en') {
		return `Welcome beside the astrolabe, ${senderName}. Under tonight’s ${lunar.label} (${lunar.illumination}% lit), the plates invite quiet reflection rather than fatalism. Tell me your perspective: ${topicQuestion}`;
	}
	return `Рад вашему голосу у зеркала, ${senderName}. Сейчас над обсерваторией ${lunar.label.toLowerCase()} (${lunar.illumination}% света) — доброе время для вдумчивого разговора об архетипах и судьбе. Скажите, а ${topicQuestion.charAt(0).toLowerCase()}${topicQuestion.slice(1)}`;
}

export async function generateTelegramChatReply(opts: GenerateChatReplyOptions): Promise<string> {
	const fallback = synthesizeFallbackChatReply(opts);
	const provider = resolveServerChatLlm();
	if (!provider) return fallback;

	const lunar = getLunarTelemetry(new Date(), opts.locale);
	const mentioned = findMentionedCards(`${opts.text} ${opts.replyToText ?? ''}`, opts.locale);
	const siteUrl = getSiteUrl();

	const cardContext =
		mentioned.length > 0
			? `Referenced 1909 Tarot cards:\n` +
				mentioned
					.map(
						(c) =>
							`- ${c.roman} ${c.copy.name} (${c.copy.epithet}; ${c.element}; ${c.astrology}): Upright: ${c.copy.upright} Reversed: ${c.copy.reversed} 1909 Symbolism: ${c.copy.symbolism}`,
					)
					.join('\n')
			: '';

	const localeRule =
		opts.locale === 'be'
			? 'Write strictly in literary Belarusian (літаратурная беларуская мова з ў, і, ё, без русізмаў).'
			: opts.locale === 'en'
				? 'Write strictly in evocative, warm, natural English.'
				: 'Write strictly in literate, warm, atmospheric Russian.';

	const systemPrompt = [
		`You are Stargazer Aurelius (${SITE.wizard[opts.locale]}), operating as the dedicated AI Wizard & Assistant bot ${tgPlainRef(SITE.aureliumBotUrl, SITE.aureliumBotTitle[opts.locale])} inside the "Arcanum" («Арканум») Tarot ecosystem (${opts.isGroup ? `conversing in the official community group «${SITE.telegramGroupTitle[opts.locale]}»` : 'in a 1-on-1 private chat'}).`,
		localeRule,
		'TWO-BOT ARCHITECTURE OF ARCANUM:',
		`- Application Bot (${tgPlainRef(SITE.telegramBotUrl, SITE.telegramBotTitle[opts.locale])}): Dedicated gateway to the interactive Telegram Mini App Altar (${siteUrl}), tactile 78-card shuffle, 4 spreads, Codex, and device-only localStorage Grimoire.`,
		`- Wizard & Assistant Bot (YOU, ${tgPlainRef(SITE.aureliumBotUrl, SITE.aureliumBotTitle[opts.locale])}): Dedicated AI Stargazer, Tarot scholar, and conversational guide who talks with people in chat, draws quick cards (/card) and 3-card readings (/fate), illuminates fate symbolically, and discusses Tarot & the Arcanum project.`,
		`- Channel: ${tgPlainRef(SITE.telegramChannelUrl, SITE.telegramChannelTitle[opts.locale])}, Chat: ${tgPlainRef(SITE.telegramGroupInviteUrl, SITE.telegramGroupTitle[opts.locale])}, Open-source repo: ${SITE.githubUrl}, built by engineer Daniel Kuzmin ("Digital Belarus" / «Цифровая Беларусь», Minsk, ${SITE.studioUrl}).`,
		'- Visual craft: "Nocturnal Arcana" — all 78 public-domain December 1909 Pamela Colman Smith & A. E. Waite ("Roses & Lilies") Tarot scans processed via Python + Pillow into 4-stop gilded copperplate etchings (#0b090e obsidian, umber, bronze-gold #d4a838, aged vellum #f2e9d8). Zero cookies, zero analytics, zero database.',
		`- Current moon: ${lunar.label} (${lunar.illumination}% illuminated) — ${lunar.omen}`,
		'CONVERSATION RULES:',
		'1. Reply warmly, insightfully, and concisely (2 to 5 sentences, clean plain text without Markdown ** or ### symbols). When referencing bots, the channel, or the chat, use their human title with a t.me/... link (e.g. "Алтарь «Арканум» (t.me/arcanum_fate_bot)") rather than a bare @username.',
		'2. Frame Tarot and fate honestly as symbolic reflection, archetypes, and personal insight — never fatalistic threats or medical/legal/financial certainty.',
		'3. ESSENTIAL: Always end your reply with ONE engaging, natural question back to the person — asking about their experience/thoughts on a Tarot card, archetype, or spread, OR their impressions and ideas for the Arcanum project!',
	].join('\n');

	const userPrompt = [
		`Interlocutor: ${opts.senderName}`,
		opts.replyToText
			? `Replying to earlier message/post:\n"""${opts.replyToText.slice(0, 500)}"""`
			: '',
		cardContext,
		`Message:\n"""${opts.text}"""`,
	]
		.filter(Boolean)
		.join('\n\n');

	try {
		if (provider.kind === 'gemini') {
			const res = await fetch(
				`${provider.endpoint}?key=${encodeURIComponent(provider.apiKey)}`,
				{
					method: 'POST',
					headers: {'Content-Type': 'application/json'},
					body: JSON.stringify({
						systemInstruction: {parts: [{text: systemPrompt}]},
						contents: [{role: 'user', parts: [{text: userPrompt}]}],
						generationConfig: {temperature: 0.78, maxOutputTokens: 520},
					}),
					signal: AbortSignal.timeout(16_000),
				},
			);
			if (!res.ok) return fallback;
			const data = (await res.json()) as {
				candidates?: Array<{content?: {parts?: Array<{text?: string}>}}>;
			};
			const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
			return text ? stripMarkdownArtifacts(text) : fallback;
		}

		const res = await fetch(provider.endpoint, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${provider.apiKey}`,
			},
			body: JSON.stringify({
				model: provider.model,
				temperature: 0.78,
				max_tokens: 520,
				messages: [
					{role: 'system', content: systemPrompt},
					{role: 'user', content: userPrompt},
				],
			}),
			signal: AbortSignal.timeout(16_000),
		});
		if (!res.ok) return fallback;
		const data = (await res.json()) as {
			choices?: Array<{message?: {content?: string}}>;
		};
		const text = data.choices?.[0]?.message?.content?.trim();
		return text ? stripMarkdownArtifacts(text) : fallback;
	} catch {
		return fallback;
	}
}

function stripMarkdownArtifacts(text: string): string {
	return text
		.replace(/\*\*([^*]+)\*\*/g, '$1')
		.replace(/^#{1,4}\s+/gm, '')
		.trim();
}
