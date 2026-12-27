import {createHmac, randomInt, timingSafeEqual} from 'node:crypto';
import type {Locale} from '@/i18n/routing';
import {ELEMENT_LABELS, SUIT_LABELS, getDeck, type TarotCard} from '@/content/tarot';
import {getLunarTelemetry} from './lunar';
import {SITE, getSiteUrl} from './site';

export interface ChatContextInput {
	chatType: 'private' | 'group' | 'supergroup' | 'channel' | string;
	botUsername: string;
	botId: number;
	text: string;
	fromIsBot?: boolean;
	isAutomaticForward?: boolean;
	hasSenderChat?: boolean;
	replyToFromId?: number;
	replyToFromIsBot?: boolean;
	replyToIsAutomaticForward?: boolean;
}

const BOT_CALLSIGN_RE =
	/@arcanum_fate_bot\b|аурели[йяюем]|аўрэлі[йяюем]|aurelius|звездоч[её]т|звездар|оракул|аракул/i;

const TAROT_OR_PROJECT_RE =
	/таро|tarot|аркан|arcan|расклад|spread|карт[аыуеой]|card|гадани|судьб|лёс|fate|гримуар|грымуар|grimoire|жезл|кубк|меч|пентакл|wand|cup|sword|pentacl|шут|блазан|fool|жриц|императр|император|иерофант|влюблен|колесниц|сил[аы]|отшельник|колес[оа]|справедлив|повешен|смерт|умерен|дьявол|башн|веж[аы]|звезд|зорк|лун[аы]|месяц|солнц|сонц|суд|мир|сусвет|проект|project|приложени|mini\s*app|мини-?апп|код|github|офорт|гравюр|1909|памел|уэйт|waite/i;

/**
 * Decides whether Stargazer Aurelius should reply to an incoming message so
 * he engages warmly in private DMs and community group chats without looping
 * on forwarded channel posts or interrupting private human-to-human replies.
 */
export function shouldBotRespondInChat(ctx: ChatContextInput): boolean {
	if (ctx.fromIsBot) return false;
	if (ctx.isAutomaticForward) return false;
	if (ctx.chatType === 'channel') return false;
	if (ctx.hasSenderChat) return false;

	const trimmed = ctx.text.trim();
	if (!trimmed) return false;

	if (ctx.chatType === 'private') return true;

	// Commands addressed globally or to @arcanum_fate_bot
	if (trimmed.startsWith('/')) {
		const cmdToken = trimmed.split(/\s+/)[0];
		if (
			!cmdToken.includes('@') ||
			cmdToken.toLowerCase().endsWith(`@${ctx.botUsername.toLowerCase()}`)
		) {
			return true;
		}
		return false;
	}

	const mentionsBot = BOT_CALLSIGN_RE.test(trimmed);
	if (mentionsBot) return true;

	// Direct reply to Aurelius
	if (ctx.replyToFromId === ctx.botId) return true;

	// Comment thread under a forwarded @arcanum_fate channel post
	if (ctx.replyToIsAutomaticForward) return true;

	// If replying specifically to another human (or another bot) without calling Aurelius, stay polite
	if (ctx.replyToFromId && ctx.replyToFromId !== ctx.botId) {
		return false;
	}

	// Standalone message in group: respond to questions or Tarot / Arcanum topics
	if (trimmed.includes('?') || TAROT_OR_PROJECT_RE.test(trimmed)) {
		return true;
	}

	return false;
}

export function deriveWebhookSecret(botToken: string): string {
	return createHmac('sha256', 'ArcanumTelegramWebhookV1')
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
			// Exact card name or stem match for multi-word / inflected Slavic card names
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

const DISCUSSION_TOPICS: Record<Locale, string[]> = {
	ru: [
		'Какой из 22 Старших Арканов вызывает у вас наибольшее внутреннее сопротивление — и почему именно он чаще всего оказывается точкой роста?',
		'Как вы читаете перевёрнутые карты: как предупреждение о внешнем препятствии или как силу, обращённую внутрь?',
		'В «Аркануме» мы перевели сканы Памелы Колман Смит декабря 1909 года в четырёхтоновый ночной золочёный офорт. Какая гравюра в таком свете раскрылась для вас по-новому?',
		'Когда вы стоите перед выбором, вам ближе один прицельный Аркан («Карта Дня» / «Вердикт») или развёрнутый «Перекрёсток Пяти Путей»?',
		'Мы сознательно убрали из «Арканума» серверные базы и куки, оставив Личный Гримуар только на устройстве. Какой функции вам больше всего хотелось бы в следующих обновлениях дневника?',
	],
	be: [
		'Які з 22 Старэйшых Арканаў выклікае ў вас найбольшы ўнутраны супраціў — і чаму менавіта ён часцей за ўсё аказваецца кропкай росту?',
		'Як вы чытаеце перавернутыя карты: як засцярогу пра знешнюю перашкоду ці як сілу, скіраваную ўнутр?',
		'У «Аркануме» мы перавялі гравюры Памелы Колман Сміт снежня 1909 года ў пазалочаны начны афорт. Якая пласціна ў такім святле адкрылася для вас па-новаму?',
		'Калі вы стаіце на ростанях, вам бліжэй адзін прыцэльны Аркан альбо разгорнутыя «Ростані Пяці Шляхоў»?',
		'Мы свядома пакінулі Асабісты Грымуар толькі ў памяці вашай прылады без кукі і баз даных. Якую магчымасць вы хацелі б убачыць у наступным абнаўленні праекта?',
	],
	en: [
		'Which of the 22 Major Arcana stirs the sharpest inner resistance in you — and why do those plates so often mark our truest threshold of growth?',
		'How do you approach reversed cards at the table: as delayed outer momentum, or as an archetype asking for inward shadow work first?',
		'In Arcanum we rendered Pamela Colman Smith’s December 1909 plates as four-tone gilded nocturnal etchings. Which card’s details stand out most vividly to your eye?',
		'When weighing a real crossroads, do you prefer a single pointed plate (Card of the Day / Verdict) or the full five-card Crossroads spread?',
		'We built Arcanum’s Personal Grimoire strictly in local device storage with zero cookies or databases. What ritual or journal feature would you love us to craft next?',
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

	const captionHtml = [
		`✦ <b>${card.roman} · ${escapeHtml(card.copy.name)}</b> <i>(${orient})</i>`,
		`<i>${escapeHtml(card.copy.epithet)}</i>`,
		`${SUIT_LABELS[locale][card.suit]} · ${ELEMENT_LABELS[locale][card.element]} · ${lunar.glyph} ${escapeHtml(lunar.label)}`,
		'',
		escapeHtml(meaning),
		'',
		`<b>Напутствие Аурелия:</b> ${escapeHtml(card.copy.counsel)}`,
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

export function escapeHtml(raw: string): string {
	return raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function formatProjectOverview(locale: Locale): string {
	const siteUrl = getSiteUrl();
	if (locale === 'be') {
		return [
			`✦ <b>Пра праект «Арканум»</b>`,
			'',
			`«Арканум» — трохмоўнае (RU · BE · EN) свяцілішча Таро і Telegram Mini App, створанае студыяй «Цыфровая Беларусь».`,
			'',
			`• <b>78 гравюр 1909 года:</b> першае лонданскае выданне Памелы Колман Сміт і А. Э. Уэйта («Roses & Lilies», грамадскі набытак), пераведзенае ў пазалочаны начны афорт.`,
			`• <b>Чатыры рытуалы:</b> Карта Дня (I), Трыяда Лёсу (III), Ростані Пяці Шляхоў (V) і Вердыкт Аракула (Так/Не).`,
			`• <b>ШІ-Звездар Аўрэлій:</b> спалучае разлік фазы Месяца, годнасці стыхій і жывы дыялог у Mini App і ў нашым чаце.`,
			`• <b>Прыватнасць:</b> ніякіх кукі, трэкераў і серверных баз — Асабісты Грымуар жыве толькі на вашай прыладзе. Код адкрыты: <a href="${SITE.githubUrl}">github.com/kuzminklk/tarot</a>.`,
			'',
			`Канал: ${SITE.telegramChannelHandle} · Веб: <a href="${siteUrl}/be">${siteUrl.replace(/^https?:\/\//, '')}</a>`,
			'',
			`А што вам цікавей за ўсё ў «Аркануме» — візуальны стыль гравюр, сімволіка Арканаў ці інжынерная частка праекта?`,
		].join('\n');
	}
	if (locale === 'en') {
		return [
			`✦ <b>About the Arcanum Project</b>`,
			'',
			`Arcanum is a trilingual (RU · BE · EN) Tarot sanctuary and Telegram Mini App crafted by Digital Belarus.`,
			'',
			`• <b>78 Engraved 1909 Plates:</b> Pamela Colman Smith & A. E. Waite’s December 1909 London edition (“Roses & Lilies”, Public Domain), transformed reproducibly into four-tone gilded nocturnal etchings.`,
			`• <b>Four Spreads:</b> Card of the Day (I), Triad of Fate (III), Crossroads of Five Paths (V), and Oracle’s Verdict (Yes/No).`,
			`• <b>AI Stargazer Aurelius:</b> Unites astronomical lunar telemetry, Hermetic elemental dignities, and live dialogue both inside the Mini App and right here in chat.`,
			`• <b>Privacy & Open Source:</b> Zero cookies, zero analytics, zero server database — your Grimoire stays strictly on your device. Source: <a href="${SITE.githubUrl}">github.com/kuzminklk/tarot</a>.`,
			'',
			`Channel: ${SITE.telegramChannelHandle} · Web: <a href="${siteUrl}/en">${siteUrl.replace(/^https?:\/\//, '')}</a>`,
			'',
			`Which side of Arcanum intrigues you most right now — the 1909 Tarot symbolism, the gilded grimoire design, or how the AI oracle is engineered?`,
		].join('\n');
	}
	return [
		`✦ <b>О проекте «Арканум»</b>`,
		'',
		`«Арканум» — трёхъязычное (RU · BE · EN) святилище Таро и Telegram Mini App, созданное инженерной студией «Цифровая Беларусь».`,
		'',
		`• <b>78 гравюр 1909 года:</b> первое лондонское издание Памелы Колман Смит и А. Э. Уэйта («Roses & Lilies», общественное достояние), переведённое конвейером Python + Pillow в четырёхтоновый золочёный ночной офорт.`,
		`• <b>Четыре ритуала:</b> Карта Дня (I), Триада Судьбы (III), Перекрёсток Пяти Путей (V) и Вердикт Оракула (Да/Нет) с криптографическим тасованием и тактильным откликом.`,
		`• <b>ИИ-Звездочёт Аурелий:</b> объединяет астрономический расчёт фазы Луны, герменевтику стихий и живую беседу в Mini App и прямо в этом чате.`,
		`• <b>Приватность и открытый код:</b> никаких куки, аналитики и серверных баз — Личный Гримуар хранится только на вашем устройстве. Репозиторий: <a href="${SITE.githubUrl}">github.com/kuzminklk/tarot</a>.`,
		'',
		`Канал: ${SITE.telegramChannelHandle} · Веб: <a href="${siteUrl}/ru">${siteUrl.replace(/^https?:\/\//, '')}</a>`,
		'',
		`А какая грань «Арканума» вам ближе всего — символика карт 1909 года, визуальный язык ночного гримуара или устройство ИИ-Звездочёта?`,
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
			return `Дзякуй за цікавасць да «Арканума», ${senderName}! Мы сабралі ўсе 78 гравюр Памелы Колман Сміт 1909 года ў начным пазалочаным афорце на Next.js 16 без кукі і серверных баз — каб расклады і Грымуар належалі толькі вам. Вы ўжо паспелі паспрабаваць Алтар у Mini App ці зазірнуць у Кодэкс 78 Арканаў?`;
		}
		if (locale === 'en') {
			return `Glad you asked about Arcanum, ${senderName}! We built it with Next.js 16 around all 78 public-domain 1909 Pamela Colman Smith plates etched in gilded nocturnal tones, with zero cookies and a device-only Grimoire. Have you tried shuffling a spread in the Mini App yet, and which ritual appealed to you most?`;
		}
		return `Рад беседе об устройстве «Арканума», ${senderName}! Мы собрали все 78 гравюр Памелы Колман Смит 1909 года в золочёном ночном офорте на Next.js 16 без единой куки и базы данных — чтобы расклады и Личный Гримуар оставались строго у вас на устройстве. Успели ли вы уже опробовать тасование на Алтаре в Mini App, и какой из четырёх раскладов показался самым удобным?`;
	}

	const topicQuestion = pickDiscussionTopic(locale);
	if (locale === 'be') {
		return `Вітаю ў святле абсерваторыі, ${senderName}. Зараз над намі ${lunar.label.toLowerCase()} (${lunar.illumination}%) — ${lunar.omen.toLowerCase()} Таро для мяне не фаталізм, а жывое люстэрка архетыпаў і выбару. Дарэчы, цікава ваша меркаванне: ${topicQuestion.charAt(0).toLowerCase()}${topicQuestion.slice(1)}`;
	}
	if (locale === 'en') {
		return `Welcome beside the astrolabe, ${senderName}. Under tonight’s ${lunar.label} (${lunar.illumination}% lit), the plates invite quiet reflection rather than fatalism. Tell me your perspective: ${topicQuestion}`;
	}
	return `Рад вашему голосу у зеркала, ${senderName}. Сейчас над обсерваторией ${lunar.label.toLowerCase()} (${lunar.illumination}% света) — доброе время для вдумчивого разговора об архетипах без фатализма и суеты. Скажите, а ${topicQuestion.charAt(0).toLowerCase()}${topicQuestion.slice(1)}`;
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
		`You are Stargazer Aurelius (${SITE.wizard[opts.locale]}), the AI host and Tarot scholar of "Arcanum" («Арканум»), conversing with people in Telegram (${opts.isGroup ? 'the official community discussion group «Чат Арканум»' : 'a direct 1-on-1 Telegram chat'}).`,
		localeRule,
		'FACTS ABOUT ARCANUM PROJECT:',
		`- Telegram Bot & Mini App: ${SITE.telegramBotHandle} (${SITE.telegramBotUrl}), Channel: ${SITE.telegramChannelHandle}, Web: ${siteUrl}`,
		'- Visual craft: "Nocturnal Arcana" — all 78 public-domain December 1909 Pamela Colman Smith & A. E. Waite ("Roses & Lilies") Tarot scans processed via Python + Pillow into 4-stop gilded copperplate etchings (obsidian #0b090e, umber, bronze-gold #d4a838, aged vellum #f2e9d8).',
		'- Features: 4 spreads (Card of the Day [1], Triad of Fate [3], Crossroads of Five Paths [5], Oracle Verdict Yes/No [1]), Web Crypto shuffle, Telegram haptics, 234 static trilingual card pages (RU/BE/EN), astronomical lunar phase, Hermetic elemental dignities, and a local-only browser Grimoire (zero cookies, zero analytics, zero database).',
		`- Open-source code: ${SITE.githubUrl}, built by engineer Daniel Kuzmin (studio "Digital Belarus" / «Цифровая Беларусь», Minsk, ${SITE.studioUrl}).`,
		'- Current moon: ' + `${lunar.label} (${lunar.illumination}% illuminated) — ${lunar.omen}`,
		'CONVERSATION RULES:',
		'1. Answer the person thoughtfully, accurately, and concisely (2 to 5 sentences, plain text without Markdown asterisks or hashes so Telegram displays clean prose).',
		'2. Frame Tarot honestly as symbolic reflection, archetypes, and cultural contemplation — never supernatural certainty or medical/legal/financial advice.',
		'3. ESSENTIAL: Always conclude your reply with ONE genuine, engaging follow-up question inviting them to share their thoughts about Tarot symbolism/archetypes OR about the Arcanum project/Mini App!',
	].join('\n');

	const userPrompt = [
		`Interlocutor name: ${opts.senderName}`,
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
					signal: AbortSignal.timeout(12_000),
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
			signal: AbortSignal.timeout(12_000),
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
