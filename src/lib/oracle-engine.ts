import type {Locale} from '@/i18n/routing';
import type {
	ArcanaKind,
	SpreadId,
	TarotElement,
	TarotSuit,
	VerdictPolarity,
} from '@/content/tarot/types';
import {formatAstrology} from '@/content/tarot/astrology';
import {getLunarTelemetry} from './lunar';
import {SITE} from './site';

export interface OracleCardPayload {
	slug: string;
	name: string;
	epithet: string;
	roman: string;
	arcana: ArcanaKind;
	suit: TarotSuit;
	number: number;
	element: TarotElement;
	astrology: string;
	polarity: VerdictPolarity;
	reversed: boolean;
	keywords: [string, string, string];
	upright: string;
	reversedMeaning: string;
	counsel: string;
	symbolism: string;
	positionLabel: string;
	positionPrompt: string;
}

export interface OracleReadingRequest {
	kind: 'reading';
	locale: Locale;
	spreadId: SpreadId;
	spreadTitle: string;
	question: string;
	seekerName?: string;
	cards: OracleCardPayload[];
}

export interface OracleFollowUpTurn {
	role: 'user' | 'wizard';
	text: string;
}

export interface OracleFollowUpRequest {
	kind: 'followup';
	locale: Locale;
	spreadId: SpreadId;
	spreadTitle: string;
	question: string;
	seekerName?: string;
	cards: OracleCardPayload[];
	priorSynthesis: string;
	history: OracleFollowUpTurn[];
	followUpQuestion: string;
}

export interface OracleAskRequest {
	kind: 'ask';
	locale: Locale;
	question: string;
	seekerName?: string;
	history?: OracleFollowUpTurn[];
}

export interface ElementalSummary {
	dominant: TarotElement;
	counts: Record<TarotElement, number>;
	harmonyNote: string;
}

export interface OracleReadingResponse {
	engineMode: 'llm' | 'symbolic';
	providerLabel: string;
	lunarLabel: string;
	lunarGlyph: string;
	/** Single cohesive monologue from Wizard Aurelius (replaces 4 fragmented blocks in UI). */
	unifiedMessage: string;
	/** Primary mood / element emoji matching the reading. */
	moodEmoji: string;
	/** Compact contextual emoji trio for Aurelius's reaction strip. */
	reactions: [string, string, string];
	invocation: string;
	positions: Array<{
		positionLabel: string;
		cardTitle: string;
		reading: string;
	}>;
	synthesis: string;
	counsel: string;
	verdict?: VerdictPolarity;
	verdictExplanation?: string;
	elemental: ElementalSummary;
}

export interface OracleFollowUpResponse {
	engineMode: 'llm' | 'symbolic';
	providerLabel: string;
	answer: string;
	moodEmoji: string;
}

type QuestionDomain = 'love' | 'craft' | 'choice' | 'shadow' | 'horizon' | 'general';

const ELEMENT_EMOJI: Record<TarotElement, string> = {
	fire: '🔥',
	water: '💧',
	air: '💨',
	earth: '🌿',
	spirit: '✨',
};

const DOMAIN_EMOJI: Record<QuestionDomain, string> = {
	love: '💞',
	craft: '⚒️',
	choice: '⚖️',
	shadow: '🕯️',
	horizon: '🌙',
	general: '🔮',
};

function detectQuestionDomain(question: string): QuestionDomain {
	const q = question.toLowerCase();
	if (!q.trim()) return 'general';
	if (
		/любов|отношен|сердц|чувств|парн|девуш|муж|жен|брак|сім'я|кахан|сэрц|пачуцц|адносін|love|heart|partner|relationship|marri|crush|trust/.test(
			q,
		)
	) {
		return 'love';
	}
	if (
		/работ|карьер|деньг|бизнес|проект|доход|финанс|должн|прац|кар'ер|грош|бізнес|праект|даход|work|career|job|money|business|project|wealth|craft/.test(
			q,
		)
	) {
		return 'craft';
	}
	if (
		/выбор|решен|стоит ли|или|путь|переезд|менят|выбар|рашэн|ці варта|альбо|шлях|пеoli|choice|decide|should i|whether|path|move|switch/.test(
			q,
		)
	) {
		return 'choice';
	}
	if (
		/страх|тревог|смысл|душ|внутрен|тен[ьи]|устал|отпуст|этап|настроен|трывог|сэнс|цень|унутр|адпуст|настрой|fear|anxiet|shadow|soul|meaning|inner|heal|purpose|release|chapter|mood/.test(
			q,
		)
	) {
		return 'shadow';
	}
	if (
		/будущ|месяц|год|скоро|когда|недел|день|будуч|хутка|калі|тыдз|future|month|year|when|soon|week|ahead|fate/.test(
			q,
		)
	) {
		return 'horizon';
	}
	return 'general';
}

const DOMAIN_LENS: Record<QuestionDomain, Record<Locale, string>> = {
	love: {
		ru: 'Нить вопроса ведёт к зеркалу близости, доверия и сердечного резонанса.',
		be: 'Нітка пытання вядзе да люстэрка блізкасці, даверу і сардэчнага рэзанансу.',
		en: 'The thread of your inquiry turns toward intimacy, reciprocity, and truth of heart.',
	},
	craft: {
		ru: 'Вопрос обращён к ремеслу, созидательному труду и материальной опоре.',
		be: 'Пытанне скіравана да рамяства, стваральнай працы і матэрыяльнай апоры.',
		en: 'Your question strikes the anvil of craft, livelihood, and tangible stewardship.',
	},
	choice: {
		ru: 'Вы стоите на развилке: карты взвешивают цену колебания и вектор решимости.',
		be: 'Вы стаіце на ростанях: карты ўзважваюць цану вагання і вектар рашучасці.',
		en: 'You stand at a fork in the road: the plates weigh hesitation against decisive motion.',
	},
	shadow: {
		ru: 'Взор обращён внутрь — туда, где тревога скрывает ещё не названную силу.',
		be: 'Позірк скіраваны ўнутр — туды, дзе трывога хавае яшчэ не названую сілу.',
		en: 'The gaze turns inward, where unspoken unease guards an unclaimed reservoir of strength.',
	},
	horizon: {
		ru: 'Вы всматриваетесь в ритм грядущего цикла и созревание времени.',
		be: 'Вы ўглядаецеся ў рытм наступнага цыкла і выспяванне часу.',
		en: 'You peer along the arc of approaching time and the ripening of the current cycle.',
	},
	general: {
		ru: 'Алтарь открыт без узких рамок — значит, Арканы назовут главный узел сами.',
		be: 'Алтар адкрыты без вузкіх межаў — значыць, Арканы назавуць галоўны вузел самі.',
		en: 'You approach the altar with an open palm, allowing the Arcana to name the central knot themselves.',
	},
};

export function computeElementalSummary(
	cards: OracleCardPayload[],
	locale: Locale,
): ElementalSummary {
	const counts: Record<TarotElement, number> = {
		spirit: 0,
		fire: 0,
		water: 0,
		air: 0,
		earth: 0,
	};

	for (const card of cards) {
		counts[card.element] += 1;
		if (card.arcana === 'major') {
			counts.spirit += 1;
		}
	}

	const ordered: TarotElement[] = ['fire', 'water', 'air', 'earth', 'spirit'];
	let dominant: TarotElement = cards[0]?.element ?? 'spirit';
	let best = -1;
	for (const el of ordered) {
		if (counts[el] > best) {
			best = counts[el];
			dominant = el;
		}
	}

	let harmonyNote: string;
	if (counts.fire > 0 && counts.air > 0 && counts.water === 0) {
		harmonyNote =
			locale === 'ru'
				? 'Союз Огня и Воздуха ускоряет события: мысль мгновенно переходит в действие, но берегитесь поспешности.'
				: locale === 'be'
					? 'Саюз Агню і Паветра паскарае падзеі: думка імгненна пераходзіць у дзеянне, але сцеражыцеся паспешлівасці.'
					: 'Fire and Air feed one another: insight kindles swift motion, though haste must be tempered.';
	} else if (counts.water > 0 && counts.earth > 0 && counts.fire === 0) {
		harmonyNote =
			locale === 'ru'
				? 'Вода и Земля дают глубокое, плодородное созревание: доверяйте тихим процессам и живым фактам.'
				: locale === 'be'
					? 'Вада і Зямля даюць глыбокае, урадлівае выспяванне: давярайце ціхім працэсам і жывым фактам.'
					: 'Water upon Earth yields slow, fertile grounding: trust steady craft and quiet feeling.';
	} else if (counts.fire > 0 && counts.water > 0) {
		harmonyNote =
			locale === 'ru'
				? 'В раскладе встречаются Огонь и Вода — алхимический пар между волей и чувством; не подавляйте ни одну из сторон.'
				: locale === 'be'
					? 'У раскладзе сустракаюцца Агонь і Вада — алхімічная пара паміж воляй і пачуццём; не тлуміце ніводны з бакоў.'
					: 'Fire meets Water in alchemical tension between will and emotion; honour both before acting.';
	} else if (counts.air > 0 && counts.earth > 0) {
		harmonyNote =
			locale === 'ru'
				? 'Воздух и Земля требуют соединить трезвый расчёт с конкретной проверкой на деле.'
				: locale === 'be'
					? 'Паветра і Зямля патрабуюць спалучыць цвярозы разлік з канкрэтнай праверкай на справе.'
					: 'Air and Earth ask you to anchor clear analysis in concrete, verifiable steps.';
	} else {
		const singleNotes: Record<TarotElement, Record<Locale, string>> = {
			fire: {
				ru: 'Преобладает стихия Огня: ведущая сила сейчас — смелость, воля и личный импульс.',
				be: 'Пераважае стыхія Агню: вядучая сіла цяпер — смеласць, воля і асабісты імпульс.',
				en: 'Fire dominates the altar: courage, personal agency, and creative will lead the hour.',
			},
			water: {
				ru: 'Преобладает стихия Воды: ответ скрыт в интуиции, эмпатии и невысказанных оттенках.',
				be: 'Пераважае стыхія Вады: адказ схаваны ў інтуіцыі, эмпатыі і нявыказаных адценнях.',
				en: 'Water rules this spread: intuition, emotional honesty, and subtle undercurrents hold the key.',
			},
			air: {
				ru: 'Преобладает стихия Воздуха: ясность слова, честный взгляд и отсечение иллюзий решают исход.',
				be: 'Пераважае стыхія Паветра: яснасць слова, сумленны погляд і адсячэнне ілюзій вырашаюць зыход.',
				en: 'Air governs the plates: sharp discernment, candid speech, and clarity cut through fog.',
			},
			earth: {
				ru: 'Преобладает стихия Земли: время терпения, дисциплины, ресурсов и осязаемой формы.',
				be: 'Пераважае стыхія Зямлі: час цярпення, дысцыпліны, рэсурсаў і адчувальнай формы.',
				en: 'Earth anchors the reading: patience, craft, resources, and measurable form prevail.',
			},
			spirit: {
				ru: 'Печать Старших Арканов указывает на поворотный узел, выходящий за рамки бытовой суеты.',
				be: 'Пячатка Старэйшых Арканаў паказвае на паваротны вузел па-за межамі будзённай мітусні.',
				en: 'The seal of the Major Arcana marks a threshold moment larger than routine circumstance.',
			},
		};
		harmonyNote = singleNotes[dominant][locale];
	}

	return {dominant, counts, harmonyNote};
}

export function computeSpreadVerdict(cards: OracleCardPayload[]): VerdictPolarity {
	let score = 0;
	for (const card of cards) {
		const base = card.polarity === 'yes' ? 2 : card.polarity === 'no' ? -2 : 0;
		const adjusted = card.reversed ? (base > 0 ? 0 : base < 0 ? -2 : -1) : base;
		score += adjusted;
	}
	if (score >= 1) return 'yes';
	if (score <= -1) return 'no';
	return 'conditional';
}

function buildUnifiedMonologue(opts: {
	locale: Locale;
	invocation: string;
	positions: Array<{positionLabel: string; cardTitle: string; reading: string}>;
	cards: OracleCardPayload[];
	synthesis: string;
	counsel: string;
	verdict?: VerdictPolarity;
	verdictExplanation?: string;
}): string {
	const {locale, invocation, positions, cards, synthesis, counsel, verdict, verdictExplanation} =
		opts;

	const opening =
		verdict && verdictExplanation ? `${verdictExplanation} ${invocation}` : invocation;

	let cardThread: string;
	if (cards.length === 1) {
		const p = positions[0];
		const mark = cards[0]?.reversed ? '↻' : '✦';
		cardThread = `${mark} ${p.cardTitle} — ${p.reading}`;
	} else {
		const woven = positions.map((p, i) => {
			const c = cards[i];
			const mark = c?.reversed ? '↻' : '✦';
			return `${mark} ${p.positionLabel} · ${p.cardTitle}: ${p.reading}`;
		});
		cardThread = woven.join('\n');
	}

	const closingLabel =
		locale === 'ru' ? 'Мой совет:' : locale === 'be' ? 'Мая парада:' : 'My counsel:';

	return `${opening}\n\n${cardThread}\n\n◈ ${synthesis}\n\n✦ ${closingLabel} ${counsel}`;
}

export function synthesizeSymbolicReading(
	req: OracleReadingRequest,
	now: Date = new Date(),
): OracleReadingResponse {
	const {locale, cards, question, seekerName, spreadId} = req;
	const lunar = getLunarTelemetry(now, locale);
	const domain = detectQuestionDomain(question);
	const elemental = computeElementalSummary(cards, locale);
	const verdict = computeSpreadVerdict(cards);

	const majorCount = cards.filter((c) => c.arcana === 'major').length;
	const reversedCount = cards.filter((c) => c.reversed).length;

	const greeting = seekerName?.trim()
		? locale === 'ru'
			? `Приветствую у зеркала, ${seekerName.trim()}.`
			: locale === 'be'
				? `Вітаю каля люстэрка, ${seekerName.trim()}.`
				: `Welcome before the mirror, ${seekerName.trim()}.`
		: locale === 'ru'
			? 'Свеча зажжена, и пиксельные гравюры легли на сукно.'
			: locale === 'be'
				? 'Свечка запалена, і піксельныя гравюры ляглі на сукно.'
				: 'The taper is lit, and the pixel-etched plates rest upon the cloth.';

	const invocation =
		locale === 'ru'
			? `${greeting} Над Минском сейчас ${lunar.label.toLowerCase()} (${lunar.illumination}% света) — ${lunar.omen.charAt(0).toLowerCase()}${lunar.omen.slice(1)} ${DOMAIN_LENS[domain].ru}`
			: locale === 'be'
				? `${greeting} Над Мінскам цяпер ${lunar.label.toLowerCase()} (${lunar.illumination}% святла) — ${lunar.omen.charAt(0).toLowerCase()}${lunar.omen.slice(1)} ${DOMAIN_LENS[domain].be}`
				: `${greeting} Above the observatory hangs the ${lunar.label} (${lunar.illumination}% lit) — ${lunar.omen.charAt(0).toLowerCase()}${lunar.omen.slice(1)} ${DOMAIN_LENS[domain].en}`;

	const positions = cards.map((card, idx) => {
		const orientLabel = card.reversed
			? locale === 'ru'
				? 'перевёрнутая'
				: locale === 'be'
					? 'перавернутая'
					: 'reversed'
			: locale === 'ru'
				? 'прямая'
				: locale === 'be'
					? 'прамая'
					: 'upright';

		const coreMeaning = card.reversed ? card.reversedMeaning : card.upright;
		const prevCard = idx > 0 ? cards[idx - 1] : null;
		const promptText = card.positionPrompt.trim();
		const bridge = prevCard
			? locale === 'ru'
				? ` В перекличке с картой «${prevCard.name}» этот Аркан подсвечивает позицию «${card.positionLabel}» — ${promptText.charAt(0).toLowerCase()}${promptText.slice(1)}.`
				: locale === 'be'
					? ` У пераклічцы з картай «${prevCard.name}» гэты Аркан падсвечвае пазіцыю «${card.positionLabel}» — ${promptText.charAt(0).toLowerCase()}${promptText.slice(1)}.`
					: ` Answering ${prevCard.name}, this plate illuminates “${card.positionLabel}” — ${promptText.charAt(0).toLowerCase()}${promptText.slice(1)}.`
			: ` ${card.symbolism}`;

		return {
			positionLabel: card.positionLabel,
			cardTitle: `${card.roman} · ${card.name} · ${orientLabel}`,
			reading: `${coreMeaning}${bridge}`,
		};
	});

	const arcanaWeightNote =
		majorCount >= Math.ceil(cards.length / 2)
			? locale === 'ru'
				? `Старшие Арканы (${majorCount} из ${cards.length}) задают высокий масштаб: это поворотная глава, а не случайный эпизод.`
				: locale === 'be'
					? `Старэйшыя Арканы (${majorCount} з ${cards.length}) задаюць высокі маштаб: гэта паваротны раздзел, а не выпадковы эпізод.`
					: `Major Arcana (${majorCount} of ${cards.length}) set a macrocosmic scale: this marks a chapter shift rather than passing noise.`
			: locale === 'ru'
				? 'Младшие Арканы держат штурвал в ваших руках: исход решают точные ежедневные шаги.'
				: locale === 'be'
					? 'Малодшыя Арканы трымаюць штурвал у вашых руках: зыход вырашаюць дакладныя штодзённыя крокі.'
					: 'The Minor Arcana keep the helm in your hands: deliberate daily craft shapes what comes next.';

	const reversalNote =
		reversedCount === 0
			? locale === 'ru'
				? 'Все пластины легли прямо — поток открыт и движется свободно.'
				: locale === 'be'
					? 'Усе пласціны ляглі прама — плынь адкрытая і рухаецца свабодна.'
					: 'Every plate fell upright — the current moves openly without hidden blockages.'
			: reversedCount === cards.length
				? locale === 'ru'
					? 'Все карты перевёрнуты: сначала созревает внутренний сдвиг, и лишь потом — внешний.'
					: locale === 'be'
						? 'Усе карты перавернуты: спачатку выспявае ўнутраны зрух, і толькі потым — знешні.'
						: 'With every plate inverted, inner alignment must precede outer action.'
				: locale === 'ru'
					? `Перевёрнутые карты (${reversedCount}) подсказывают, где старая привычка просит пересмотра.`
					: locale === 'be'
						? `Перавернутыя карты (${reversedCount}) падказваюць, дзе старая звычка просіць перагляду.`
						: `Inverted plates (${reversedCount}) highlight where an old habit asks to be revised.`;

	const synthesis = `${elemental.harmonyNote} ${arcanaWeightNote} ${reversalNote}`;

	const anchorCard = cards[cards.length - 1];
	const leadCard = cards[0];
	const counsel =
		cards.length > 1
			? locale === 'ru'
				? `${anchorCard.counsel} Держите рядом два знака этого расклада: ${leadCard.keywords[0].toLowerCase()} и ${anchorCard.keywords[0].toLowerCase()}.`
				: locale === 'be'
					? `${anchorCard.counsel} Трымайце побач два знакі гэтага раскладу: ${leadCard.keywords[0].toLowerCase()} і ${anchorCard.keywords[0].toLowerCase()}.`
					: `${anchorCard.counsel} Carry the twin watchwords of this spread: ${leadCard.keywords[0].toLowerCase()} and ${anchorCard.keywords[0].toLowerCase()}.`
			: anchorCard.counsel;

	const includeVerdict = spreadId === 'verdict' || domain === 'choice';
	const verdictExplanation = includeVerdict
		? verdict === 'yes'
			? locale === 'ru'
				? 'Весы склоняются к «Да»: поток благоприятствует замыслу при осознанном шаге.'
				: locale === 'be'
					? 'Шалі схіляюцца да «Так»: плынь спрыяе задуме пры свядомым кроку.'
					: 'The scales tilt toward Yes: momentum supports your intent with deliberate action.'
			: verdict === 'no'
				? locale === 'ru'
					? 'Весы показывают «Нет» или «Не сейчас»: прежний курс ведёт к лишним потерям.'
					: locale === 'be'
						? 'Шалі паказваюць «Не» альбо «Не цяпер»: ранейшы курс вядзе да лішніх страт.'
						: 'The scales answer No — or Not under current terms: pause before pressing unchanged.'
				: locale === 'ru'
					? 'Вердикт условен: дверь откроется после прояснения скрытого условия.'
					: locale === 'be'
						? 'Вердыкт умоўны: дзверы адчыняцца пасля праяснення схаванай умовы.'
						: 'The verdict is Conditional: the threshold opens once you resolve the qualification.'
		: undefined;

	const moodEmoji = includeVerdict
		? verdict === 'yes'
			? '✨'
			: verdict === 'no'
				? '🌑'
				: '⚖️'
		: ELEMENT_EMOJI[elemental.dominant];

	const reactions: [string, string, string] = [
		ELEMENT_EMOJI[elemental.dominant],
		DOMAIN_EMOJI[domain],
		majorCount > 0 ? '⭐' : '🃏',
	];

	const unifiedMessage = buildUnifiedMonologue({
		locale,
		invocation,
		positions,
		cards,
		synthesis,
		counsel,
		verdict: includeVerdict ? verdict : undefined,
		verdictExplanation,
	});

	return {
		engineMode: 'symbolic',
		providerLabel: `${SITE.wizard[locale]} · Symbolic Arcana Engine`,
		lunarLabel: `${lunar.label} · ${lunar.illumination}%`,
		lunarGlyph: lunar.glyph,
		unifiedMessage,
		moodEmoji,
		reactions,
		invocation,
		positions,
		synthesis,
		counsel,
		verdict: includeVerdict ? verdict : undefined,
		verdictExplanation,
		elemental,
	};
}

export function synthesizeSymbolicFollowUp(req: OracleFollowUpRequest): OracleFollowUpResponse {
	const {locale, cards, followUpQuestion} = req;
	const q = followUpQuestion.toLowerCase();

	let matchedCard = cards.find(
		(c) =>
			q.includes(c.name.toLowerCase()) ||
			(c.roman.length > 0 && new RegExp(`\\b${c.roman.toLowerCase()}\\b`).test(q)),
	);
	if (!matchedCard) {
		if (/перв|перш|first|1/.test(q) && cards[0]) matchedCard = cards[0];
		else if (/втор|друг|second|2/.test(q) && cards[1]) matchedCard = cards[1];
		else if (/трет|трэц|third|3/.test(q) && cards[2]) matchedCard = cards[2];
		else if (/четв|чацв|fourth|4/.test(q) && cards[3]) matchedCard = cards[3];
		else if (/пят|пяц|последн|апошн|fifth|last|5/.test(q))
			matchedCard = cards[cards.length - 1];
	}

	const isTiming =
		/когд|скор|срок|время|месяц|недел|калі|хутк|тэрмін|when|soon|time|timing|how long/.test(q);
	const isWarning =
		/опасн|ошибк|боят|тень|риск|предупр|небяспек|памылк|цень|рызык|warn|risk|avoid|shadow|danger/.test(
			q,
		);

	const focus = matchedCard ?? cards[cards.length - 1];
	const anchor = cards[0];

	let answer: string;
	let moodEmoji = '🔮';
	if (isTiming) {
		moodEmoji = '⏳';
		const suitPace: Record<TarotSuit, Record<Locale, string>> = {
			wands: {
				ru: 'Масть Жезлов указывает на быстрый, огненный ритм — счёт идёт на дни или ближайшие пару недель.',
				be: 'Масць Жэзлаў паказвае на хуткі, вогненны рытм — лік ідзе на дні альбо бліжэйшыя пару тыдняў.',
				en: 'The fiery cadence of Wands points to swift motion — measured in days to a fortnight.',
			},
			swords: {
				ru: 'Воздушная природа Мечей связывает срок не с календарём, а с моментом честного разговора или решения.',
				be: 'Паветраная прырода Мячоў звязвае тэрмін не з календаром, а з момантам сумленнай размовы ці рашэння.',
				en: 'Airy Swords tie timing not to the calendar, but to the exact hour you speak or decide clearly.',
			},
			cups: {
				ru: 'Водный ритм Кубков созревает плавно, в такт лунному циклу — дайте процессу около месяца.',
				be: 'Водны рытм Кубкаў выспявае плаўна, у такт месяцоваму цыклу — дайце працэсу каля месяца.',
				en: 'Watery Cups ripen along a lunar cycle — allow roughly one full moon for feelings to settle.',
			},
			pentacles: {
				ru: 'Земная поступь Пентаклей основательна: устойчивый плод проявится через сезон терпеливого труда.',
				be: 'Зямная хада Пентакляў грунтоўная: устойлівы плён праявіцца праз сезон цярплівай працы.',
				en: 'Earthy Pentacles build for endurance: expect tangible harvest across a steady season of craft.',
			},
			major: {
				ru: `Старший Аркан «${focus.name}» (${formatAstrology(focus.astrology, 'ru')}) отмечает не дату, а зрелость урока: сдвиг наступит, как только вы воплотите совет карты.`,
				be: `Старэйшы Аркан «${focus.name}» (${formatAstrology(focus.astrology, 'be')}) адзначае не дату, а сталасць урока: зрух надыдзе, як толькі вы ўвасобіце параду карты.`,
				en: `Major Arcana ${focus.name} (${formatAstrology(focus.astrology, 'en')}) measures readiness rather than dates: the hinge turns once its lesson is embodied.`,
			},
		};
		const reversalDelay = focus.reversed
			? locale === 'ru'
				? ' Перевёрнутая позиция добавляет небольшую паузу на внутреннюю подготовку.'
				: locale === 'be'
					? ' Перавернутая пазіцыя дадае невялікую паўзу на ўнутраную падрыхтоўку.'
					: ' Its inverted stance adds a brief pause for inner preparation before outer movement.'
			: '';
		answer = `◈ ${suitPace[focus.suit][locale]}${reversalDelay} ${focus.counsel}`;
	} else if (isWarning) {
		moodEmoji = '⚠️';
		const shadowCard = cards.find((c) => c.reversed) ?? focus;
		answer =
			locale === 'ru'
				? `◈ Главная тень расклада проходит через Аркан «${shadowCard.name}» на позиции «${shadowCard.positionLabel}»: ${shadowCard.reversedMeaning} Опирайтесь на ${shadowCard.keywords[0].toLowerCase()} — ${shadowCard.counsel.charAt(0).toLowerCase()}${shadowCard.counsel.slice(1)}`
				: locale === 'be'
					? `◈ Галоўны цень раскладу праходзіць праз Аркан «${shadowCard.name}» на пазіцыі «${shadowCard.positionLabel}»: ${shadowCard.reversedMeaning} Абапірайцеся на ${shadowCard.keywords[0].toLowerCase()} — ${shadowCard.counsel.charAt(0).toLowerCase()}${shadowCard.counsel.slice(1)}`
					: `◈ The chief shadow warns through ${shadowCard.name} in "${shadowCard.positionLabel}": ${shadowCard.reversedMeaning} Guard your footing through ${shadowCard.keywords[0].toLowerCase()} — ${shadowCard.counsel}`;
	} else if (matchedCard) {
		moodEmoji = '🃏';
		answer =
			locale === 'ru'
				? `✦ Подношу фонарь ближе к карте «${matchedCard.name}» (${matchedCard.epithet}, ${formatAstrology(matchedCard.astrology, 'ru')}). ${matchedCard.symbolism} ${matchedCard.reversed ? matchedCard.reversedMeaning : matchedCard.upright} Мой совет: ${matchedCard.counsel.charAt(0).toLowerCase()}${matchedCard.counsel.slice(1)}`
				: locale === 'be'
					? `✦ Падношу ліхтар бліжэй да карты «${matchedCard.name}» (${matchedCard.epithet}, ${formatAstrology(matchedCard.astrology, 'be')}). ${matchedCard.symbolism} ${matchedCard.reversed ? matchedCard.reversedMeaning : matchedCard.upright} Мая парада: ${matchedCard.counsel.charAt(0).toLowerCase()}${matchedCard.counsel.slice(1)}`
					: `✦ Holding the lantern closer to ${matchedCard.name} (${matchedCard.epithet}, ${formatAstrology(matchedCard.astrology, 'en')}): ${matchedCard.symbolism} ${matchedCard.reversed ? matchedCard.reversedMeaning : matchedCard.upright} ${matchedCard.counsel}`;
	} else {
		moodEmoji = '✨';
		answer =
			locale === 'ru'
				? `✦ Если свести ваш вопрос к самому практичному шагу между «${anchor.name}» и «${focus.name}»: отделите то, чем вы управляете сегодня (${focus.keywords[0].toLowerCase()}, ${focus.keywords[1].toLowerCase()}), от чужих ожиданий. ${focus.counsel}`
				: locale === 'be'
					? `✦ Калі звесці ваша пытанне да самага практычнага кроку паміж «${anchor.name}» і «${focus.name}»: аддзяліце тое, чым вы кіруеце сёння (${focus.keywords[0].toLowerCase()}, ${focus.keywords[1].toLowerCase()}), ад чужых чаканняў. ${focus.counsel}`
					: `✦ Distilling your inquiry between ${anchor.name} and ${focus.name}: separate what lies within your direct stewardship today (${focus.keywords[0].toLowerCase()}, ${focus.keywords[1].toLowerCase()}) from outside noise. ${focus.counsel}`;
	}

	return {
		engineMode: 'symbolic',
		providerLabel: `${SITE.wizard[locale]} · Symbolic Arcana Engine`,
		answer,
		moodEmoji,
	};
}

export function synthesizeSymbolicAsk(
	req: OracleAskRequest,
	now: Date = new Date(),
): OracleFollowUpResponse {
	const lunar = getLunarTelemetry(now, req.locale);
	const domain = detectQuestionDomain(req.question);
	const name = req.seekerName?.trim();
	const emoji = DOMAIN_EMOJI[domain];

	const answer =
		req.locale === 'ru'
			? `✦ Слышу вас${name ? `, ${name}` : ''}. Сейчас над обсерваторией ${lunar.label.toLowerCase()} (${lunar.illumination}% света). ${DOMAIN_LENS[domain].ru} Нажмите «Разложить карты по вопросу» — и я вытяну пиксельные Арканы 1909 года, чтобы дать точный и цельный ответ.`
			: req.locale === 'be'
				? `✦ Чую вас${name ? `, ${name}` : ''}. Цяпер над абсерваторыяй ${lunar.label.toLowerCase()} (${lunar.illumination}% святла). ${DOMAIN_LENS[domain].be} Націсніце «Раскласці карты па пытанні» — і я выцягну піксельныя Арканы 1909 года, каб даць дакладны і цэльны адказ.`
				: `✦ I hear you${name ? `, ${name}` : ''}. Tonight's sky holds the ${lunar.label} (${lunar.illumination}% lit). ${DOMAIN_LENS[domain].en} Tap "Draw cards for this question" and I will cast the pixel-etched 1909 plates to weave one clear reading for you.`;

	return {
		engineMode: 'symbolic',
		providerLabel: `${SITE.wizard[req.locale]} · Symbolic Arcana Engine`,
		answer,
		moodEmoji: emoji,
	};
}

interface ResolvedProvider {
	kind: 'openai-compat' | 'gemini';
	label: string;
	apiKey: string;
	endpoint: string;
	model: string;
}

function resolveLlmProvider(): ResolvedProvider | null {
	if (process.env.DEEPSEEK_API_KEY?.trim()) {
		return {
			kind: 'openai-compat',
			label: 'DeepSeek Live Oracle',
			apiKey: process.env.DEEPSEEK_API_KEY.trim(),
			endpoint: 'https://api.deepseek.com/v1/chat/completions',
			model: process.env.DEEPSEEK_MODEL?.trim() || 'deepseek-chat',
		};
	}
	if (process.env.ORACLE_API_KEY?.trim()) {
		const base = (process.env.ORACLE_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(
			/\/+$/,
			'',
		);
		return {
			kind: 'openai-compat',
			label: 'Live Oracle LLM',
			apiKey: process.env.ORACLE_API_KEY.trim(),
			endpoint: `${base}/chat/completions`,
			model: process.env.ORACLE_MODEL?.trim() || 'gpt-4o-mini',
		};
	}
	if (process.env.GEMINI_API_KEY?.trim()) {
		const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
		return {
			kind: 'gemini',
			label: 'Gemini Live Oracle',
			apiKey: process.env.GEMINI_API_KEY.trim(),
			endpoint: `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
			model,
		};
	}
	if (process.env.OPENAI_API_KEY?.trim()) {
		return {
			kind: 'openai-compat',
			label: 'OpenAI Live Oracle',
			apiKey: process.env.OPENAI_API_KEY.trim(),
			endpoint: 'https://api.openai.com/v1/chat/completions',
			model: process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini',
		};
	}
	return null;
}

async function callProviderText(
	provider: ResolvedProvider,
	systemPrompt: string,
	userPrompt: string,
	expectJson: boolean,
): Promise<string> {
	if (provider.kind === 'gemini') {
		const res = await fetch(`${provider.endpoint}?key=${encodeURIComponent(provider.apiKey)}`, {
			method: 'POST',
			headers: {'Content-Type': 'application/json'},
			body: JSON.stringify({
				systemInstruction: {parts: [{text: systemPrompt}]},
				contents: [{role: 'user', parts: [{text: userPrompt}]}],
				generationConfig: {
					temperature: 0.78,
					maxOutputTokens: 1000,
					...(expectJson ? {responseMimeType: 'application/json'} : {}),
				},
			}),
			signal: AbortSignal.timeout(28_000),
		});
		if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
		const data = (await res.json()) as {
			candidates?: Array<{content?: {parts?: Array<{text?: string}>}}>;
		};
		const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
		if (!text) throw new Error('Empty Gemini response');
		return text;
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
			max_tokens: 1000,
			...(expectJson ? {response_format: {type: 'json_object'}} : {}),
			messages: [
				{role: 'system', content: systemPrompt},
				{role: 'user', content: userPrompt},
			],
		}),
		signal: AbortSignal.timeout(28_000),
	});
	if (!res.ok) throw new Error(`LLM HTTP ${res.status}`);
	const data = (await res.json()) as {
		choices?: Array<{message?: {content?: string}}>;
	};
	const text = data.choices?.[0]?.message?.content;
	if (!text) throw new Error('Empty LLM response');
	return text;
}

const LOCALE_INSTRUCTION: Record<Locale, string> = {
	ru: 'Respond strictly in warm, literate, atmospheric Russian (русский язык).',
	be: 'Respond strictly in literary Belarusian (літаратурная беларуская мова з літарамі ў, і, ё; без русізмаў).',
	en: 'Respond strictly in warm, evocative, grounded English.',
};

export async function generateOracleReading(
	req: OracleReadingRequest,
): Promise<OracleReadingResponse> {
	const fallback = synthesizeSymbolicReading(req);
	const provider = resolveLlmProvider();
	if (!provider) return fallback;

	try {
		const systemPrompt = [
			`You are ${SITE.wizard[req.locale]}, a warm, wise pixel-observatory Stargazer Wizard reading the 1909 Tarot plates directly to the seeker.`,
			'IMPORTANT: Deliver ONE cohesive, unified, conversational monologue (`unifiedMessage`) — 2 to 3 crisp, flowing paragraphs separated by blank lines, weaving the moon phase, every drawn card in its upright/reversed orientation, their elemental interplay, and clear grounded counsel together in a single living voice. Keep prose free of colour emojis; use refined literary punctuation and occasional monochrome typographic ornaments (✦, ◈) only.',
			'Frame fate honestly as symbolic reflection — never medical, legal, or financial guarantees.',
			LOCALE_INSTRUCTION[req.locale],
			'Return ONLY a valid JSON object matching:',
			'{"unifiedMessage":"string","moodEmoji":"single emoji","counsel":"1-sentence takeaway","verdict":"yes|no|conditional (optional)","verdictExplanation":"string (optional)"}',
		].join(' ');

		const cardsSummary = req.cards
			.map(
				(c, i) =>
					`${i + 1}. [${c.positionLabel} — ${c.positionPrompt}] ${c.roman} ${c.name} (${c.reversed ? 'Reversed' : 'Upright'}, ${c.element}, ${c.astrology}) — keywords: ${c.keywords.join(', ')}`,
			)
			.join('\n');

		const userPrompt = [
			`Seeker: ${req.seekerName?.trim() || 'Seeker'}`,
			`Spread: ${req.spreadTitle} (${req.spreadId})`,
			`Lunar phase: ${fallback.lunarLabel}`,
			`Question: ${req.question.trim() || '(General reading without spoken question)'}`,
			`Cards drawn:\n${cardsSummary}`,
		].join('\n');

		const raw = await callProviderText(provider, systemPrompt, userPrompt, true);
		const cleaned = raw
			.replace(/^```json\s*/i, '')
			.replace(/```\s*$/i, '')
			.trim();
		const parsed = JSON.parse(cleaned) as Partial<OracleReadingResponse>;

		if (typeof parsed.unifiedMessage === 'string' && parsed.unifiedMessage.trim().length > 20) {
			return {
				...fallback,
				engineMode: 'llm',
				providerLabel: `${SITE.wizard[req.locale]} · ${provider.label}`,
				unifiedMessage: parsed.unifiedMessage.trim(),
				moodEmoji:
					typeof parsed.moodEmoji === 'string' && parsed.moodEmoji.trim()
						? parsed.moodEmoji.trim().slice(0, 4)
						: fallback.moodEmoji,
				counsel:
					typeof parsed.counsel === 'string' && parsed.counsel.trim()
						? parsed.counsel.trim()
						: fallback.counsel,
				synthesis: parsed.unifiedMessage.trim(),
				verdict:
					parsed.verdict === 'yes' ||
					parsed.verdict === 'no' ||
					parsed.verdict === 'conditional'
						? parsed.verdict
						: fallback.verdict,
				verdictExplanation:
					typeof parsed.verdictExplanation === 'string'
						? parsed.verdictExplanation
						: fallback.verdictExplanation,
			};
		}
		return fallback;
	} catch {
		return fallback;
	}
}

export async function generateOracleFollowUp(
	req: OracleFollowUpRequest,
): Promise<OracleFollowUpResponse> {
	const fallback = synthesizeSymbolicFollowUp(req);
	const provider = resolveLlmProvider();
	if (!provider) return fallback;

	try {
		const systemPrompt = [
			`You are ${SITE.wizard[req.locale]}, the warm pixel-observatory Stargazer Wizard speaking directly to the seeker about their already drawn Tarot spread.`,
			'Reply in ONE cohesive short paragraph (2–4 vivid sentences) in refined literary prose (no colour emojis), referencing the drawn cards and their upright/reversed orientation.',
			LOCALE_INSTRUCTION[req.locale],
		].join(' ');

		const cardsSummary = req.cards
			.map(
				(c) =>
					`- [${c.positionLabel}] ${c.roman} ${c.name} (${c.reversed ? 'Reversed' : 'Upright'})`,
			)
			.join('\n');

		const historySummary = req.history
			.slice(-4)
			.map((turn) => `${turn.role === 'user' ? 'Seeker' : 'Aurelius'}: ${turn.text}`)
			.join('\n');

		const userPrompt = [
			`Original question: ${req.question || '(General inquiry)'}`,
			`Spread (${req.spreadTitle}):\n${cardsSummary}`,
			`Prior reading: ${req.priorSynthesis}`,
			historySummary ? `Recent dialogue:\n${historySummary}` : '',
			`Follow-up question: ${req.followUpQuestion}`,
		]
			.filter(Boolean)
			.join('\n\n');

		const answer = (await callProviderText(provider, systemPrompt, userPrompt, false)).trim();
		if (!answer) return fallback;

		return {
			engineMode: 'llm',
			providerLabel: `${SITE.wizard[req.locale]} · ${provider.label}`,
			answer,
			moodEmoji: fallback.moodEmoji,
		};
	} catch {
		return fallback;
	}
}

export async function generateOracleAsk(req: OracleAskRequest): Promise<OracleFollowUpResponse> {
	const fallback = synthesizeSymbolicAsk(req);
	const provider = resolveLlmProvider();
	if (!provider) return fallback;

	try {
		const lunar = getLunarTelemetry(new Date(), req.locale);
		const systemPrompt = [
			`You are ${SITE.wizard[req.locale]}, the warm, charismatic Stargazer Wizard of Arcanum speaking directly to a seeker who just approached your pixel observatory.`,
			'Reply briefly (2–3 warm, insightful sentences) in refined literary prose (no colour emojis), addressing their question thoughtfully and gently inviting them to draw Tarot cards together if they want a deeper symbolic reading.',
			`Tonight's moon: ${lunar.label} (${lunar.illumination}%).`,
			'Never give medical, legal, or financial guarantees; frame fate as reflection.',
			LOCALE_INSTRUCTION[req.locale],
		].join(' ');

		const historyText = (req.history ?? [])
			.slice(-4)
			.map((t) => `${t.role === 'user' ? 'Seeker' : 'Aurelius'}: ${t.text}`)
			.join('\n');

		const userPrompt = [
			`Seeker: ${req.seekerName?.trim() || 'Seeker'}`,
			historyText ? `Recent chat:\n${historyText}` : '',
			`Message: ${req.question}`,
		]
			.filter(Boolean)
			.join('\n\n');

		const answer = (await callProviderText(provider, systemPrompt, userPrompt, false)).trim();
		if (!answer) return fallback;

		return {
			engineMode: 'llm',
			providerLabel: `${SITE.wizard[req.locale]} · ${provider.label}`,
			answer,
			moodEmoji: fallback.moodEmoji,
		};
	} catch {
		return fallback;
	}
}
