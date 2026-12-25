import type {Locale} from '@/i18n/routing';
import type {
	ArcanaKind,
	SpreadId,
	TarotElement,
	TarotSuit,
	VerdictPolarity,
} from '@/content/tarot/types';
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
	personalApiKey?: string;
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
	personalApiKey?: string;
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
}

type QuestionDomain = 'love' | 'craft' | 'choice' | 'shadow' | 'horizon' | 'general';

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
		/страх|тревог|смысл|душ|внутрен|тен[ьи]|устал|трывог|сэнс|цень|унутр|fear|anxiet|shadow|soul|meaning|inner|heal|purpose/.test(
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
			? 'Свеча зажжена, и гравюры легли на сукно.'
			: locale === 'be'
				? 'Свечка запалена, і гравюры ляглі на сукно.'
				: 'The taper is lit, and the engraved plates rest upon the cloth.';

	const invocation =
		locale === 'ru'
			? `${greeting} Над Минском сейчас ${lunar.label.toLowerCase()} (${lunar.illumination}% света) — ${lunar.omen.charAt(0).toLowerCase()}${lunar.omen.slice(1)} ${DOMAIN_LENS[domain].ru}`
			: locale === 'be'
				? `${greeting} Над Мінскам цяпер ${lunar.label.toLowerCase()} (${lunar.illumination}% святла) — ${lunar.omen.charAt(0).toLowerCase()}${lunar.omen.slice(1)} ${DOMAIN_LENS[domain].be}`
				: `${greeting} Above the observatory hangs the ${lunar.label} (${lunar.illumination}% lit) — ${lunar.omen.charAt(0).toLowerCase()}${lunar.omen.slice(1)} ${DOMAIN_LENS[domain].en}`;

	const positions = cards.map((card, idx) => {
		const orientLabel = card.reversed
			? locale === 'ru'
				? 'перевёрнутое положение'
				: locale === 'be'
					? 'перавернутае становішча'
					: 'reversed'
			: locale === 'ru'
				? 'прямое положение'
				: locale === 'be'
					? 'прамое становішча'
					: 'upright';

		const coreMeaning = card.reversed ? card.reversedMeaning : card.upright;
		const prevCard = idx > 0 ? cards[idx - 1] : null;
		const bridge = prevCard
			? locale === 'ru'
				? ` В диалоге с картой «${prevCard.name}» этот Аркан уточняет, через какой внутренний поворот раскрывается ${card.positionPrompt.toLowerCase()}.`
				: locale === 'be'
					? ` У дыялогу з картай «${prevCard.name}» гэты Аркан удакладняе, праз які ўнутраны паварот раскрываецца ${card.positionPrompt.toLowerCase()}.`
					: ` Answering ${prevCard.name}, this plate clarifies how ${card.positionPrompt.toLowerCase()} unfolds in practice.`
			: ` ${card.symbolism}`;

		return {
			positionLabel: card.positionLabel,
			cardTitle: `${card.roman} · ${card.name} (${orientLabel})`,
			reading: `${coreMeaning}${bridge}`,
		};
	});

	const arcanaWeightNote =
		majorCount >= Math.ceil(cards.length / 2)
			? locale === 'ru'
				? `Старшие Арканы (${majorCount} из ${cards.length}) задают высокий масштаб: речь не о случайном эпизоде, а о взрослении и смене жизненной главы.`
				: locale === 'be'
					? `Старэйшыя Арканы (${majorCount} з ${cards.length}) задаюць высокі маштаб: гаворка не пра выпадковы эпізод, а пра сталенне і змену жыццёвага раздзела.`
					: `Major Arcana (${majorCount} of ${cards.length}) set a macrocosmic scale: this concerns a structural chapter shift rather than passing noise.`
			: locale === 'ru'
				? 'Младшие Арканы держат фокус в ваших руках: исход зависит от ежедневных решений, мастерства и точности шагов.'
				: locale === 'be'
					? 'Малодшыя Арканы трымаюць фокус у вашых руках: зыход залежыць ад штодзённых рашэнняў, майстэрства і дакладнасці крокаў.'
					: 'The Minor Arcana place authorship squarely in your hands: daily craft and deliberate choices shape the outcome.';

	const reversalNote =
		reversedCount === 0
			? locale === 'ru'
				? 'Все пластины легли прямо — энергия течёт открыто, без скрытых заторов.'
				: locale === 'be'
					? 'Усе пласціны ляглі прама — энергія цячэ адкрыта, без схаваных затораў.'
					: 'Every plate fell upright — the current moves openly without hidden blockages.'
			: reversedCount === cards.length
				? locale === 'ru'
					? 'Перевёрнутый строй всех карт указывает, что работа сначала должна совершиться внутри, прежде чем менять внешние декорации.'
					: locale === 'be'
						? 'Перавернуты строй усіх карт паказвае, што праца спачатку мусіць адбыцца ўнутры, перш чым мяняць знешнія дэкарацыі.'
						: 'With every plate inverted, the true work is internal first; do not force outer scenery before inner alignment.'
				: locale === 'ru'
					? `Перевёрнутые карты (${reversedCount}) отмечают точки трения, где привычный сценарий просит пересмотра.`
					: locale === 'be'
						? `Перавернутыя карты (${reversedCount}) адзначаюць кропкі трэння, дзе звыклы сцэнар просіць перагляду.`
						: `Inverted plates (${reversedCount}) mark healthy friction points where old habits ask to be revised.`;

	const synthesis = `${elemental.harmonyNote} ${arcanaWeightNote} ${reversalNote}`;

	const anchorCard = cards[cards.length - 1];
	const leadCard = cards[0];
	const counsel =
		cards.length > 1
			? locale === 'ru'
				? `${anchorCard.counsel} Держите в памяти ключевые знаки расклада — ${leadCard.keywords[0].toLowerCase()} и ${anchorCard.keywords[0].toLowerCase()}.`
				: locale === 'be'
					? `${anchorCard.counsel} Трымайце ў памяці ключавыя знакі раскладу — ${leadCard.keywords[0].toLowerCase()} і ${anchorCard.keywords[0].toLowerCase()}.`
					: `${anchorCard.counsel} Carry the twin watchwords of this spread: ${leadCard.keywords[0].toLowerCase()} and ${anchorCard.keywords[0].toLowerCase()}.`
			: anchorCard.counsel;

	const includeVerdict = spreadId === 'verdict' || domain === 'choice';
	const verdictExplanation = includeVerdict
		? verdict === 'yes'
			? locale === 'ru'
				? 'Весы склоняются к «Да»: поток благоприятствует замыслу при условии осознанного действия.'
				: locale === 'be'
					? 'Шалі схіляюцца да «Так»: плынь спрыяе задуме пры ўмове свядомага дзеяння.'
					: 'The scales tilt toward Yes: momentum supports your intent provided you act deliberately.'
			: verdict === 'no'
				? locale === 'ru'
					? 'Весы указывают «Нет» или «Не сейчас»: прежний путь ведёт к лишним потерям, нужен пересмотр условий.'
					: locale === 'be'
						? 'Шалі паказваюць «Не» альбо «Не цяпер»: ранейшы шлях вядзе да лішніх страт, патрэбны перагляд умоў.'
						: 'The scales answer No — or Not under current terms: pressing ahead unchanged invites avoidable strain.'
				: locale === 'ru'
					? 'Вердикт условен: дверь откроется только после прояснения скрытого условия расклада.'
					: locale === 'be'
						? 'Вердыкт умоўны: дзверы адчыняцца толькі пасля праяснення схаванай умовы раскладу.'
						: 'The verdict is Conditional: the threshold opens only once you resolve the qualification shown above.'
		: undefined;

	return {
		engineMode: 'symbolic',
		providerLabel: `${SITE.wizard[locale]} · Symbolic Arcana Engine`,
		lunarLabel: `${lunar.label} · ${lunar.illumination}%`,
		lunarGlyph: lunar.glyph,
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

	// Match a specific drawn card if mentioned by name, roman numeral, or ordinal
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
	if (isTiming) {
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
				ru: `Старший Аркан «${focus.name}» (${focus.astrology}) отмечает не дату, а зрелость урока: сдвиг наступит, как только вы воплотите совет карты.`,
				be: `Старэйшы Аркан «${focus.name}» (${focus.astrology}) адзначае не дату, а сталасць урока: зрух надыдзе, як толькі вы ўвасобіце параду карты.`,
				en: `Major Arcana ${focus.name} (${focus.astrology}) measures readiness rather than dates: the hinge turns once its lesson is embodied.`,
			},
		};
		const reversalDelay = focus.reversed
			? locale === 'ru'
				? ' Перевёрнутая позиция добавляет небольшую паузу на внутреннюю подготовку.'
				: locale === 'be'
					? ' Перавернутая пазіцыя дадае невялікую паўзу на ўнутраную падрыхтоўку.'
					: ' Its inverted stance adds a brief pause for inner preparation before outer movement.'
			: '';
		answer = `${suitPace[focus.suit][locale]}${reversalDelay} ${focus.counsel}`;
	} else if (isWarning) {
		const shadowCard = cards.find((c) => c.reversed) ?? focus;
		answer =
			locale === 'ru'
				? `Главная тень расклада проходит через Аркан «${shadowCard.name}» на позиции «${shadowCard.positionLabel}»: ${shadowCard.reversedMeaning} Чтобы не попасть в эту ловушку, опирайтесь на ${shadowCard.keywords[0].toLowerCase()} и помните: ${shadowCard.counsel.charAt(0).toLowerCase()}${shadowCard.counsel.slice(1)}`
				: locale === 'be'
					? `Галоўны цень раскладу праходзіць праз Аркан «${shadowCard.name}» на пазіцыі «${shadowCard.positionLabel}»: ${shadowCard.reversedMeaning} Каб не трапіць у гэтую пастку, абапірайцеся на ${shadowCard.keywords[0].toLowerCase()} і памятайце: ${shadowCard.counsel.charAt(0).toLowerCase()}${shadowCard.counsel.slice(1)}`
					: `The chief shadow warns through ${shadowCard.name} in "${shadowCard.positionLabel}": ${shadowCard.reversedMeaning} Guard your footing through ${shadowCard.keywords[0].toLowerCase()} — ${shadowCard.counsel}`;
	} else if (matchedCard) {
		answer =
			locale === 'ru'
				? `Вглядимся пристальнее в пластину «${matchedCard.name}» (${matchedCard.epithet}, ${matchedCard.astrology}) на месте «${matchedCard.positionLabel}». ${matchedCard.symbolism} ${matchedCard.reversed ? matchedCard.reversedMeaning : matchedCard.upright} Мой совет здесь прост: ${matchedCard.counsel.charAt(0).toLowerCase()}${matchedCard.counsel.slice(1)}`
				: locale === 'be'
					? `Угледзімся больш пільна ў пласціну «${matchedCard.name}» (${matchedCard.epithet}, ${matchedCard.astrology}) на месцы «${matchedCard.positionLabel}». ${matchedCard.symbolism} ${matchedCard.reversed ? matchedCard.reversedMeaning : matchedCard.upright} Мая парада тут простая: ${matchedCard.counsel.charAt(0).toLowerCase()}${matchedCard.counsel.slice(1)}`
					: `Let us hold the lantern closer to ${matchedCard.name} (${matchedCard.epithet}, ${matchedCard.astrology}) in "${matchedCard.positionLabel}". ${matchedCard.symbolism} ${matchedCard.reversed ? matchedCard.reversedMeaning : matchedCard.upright} ${matchedCard.counsel}`;
	} else {
		answer =
			locale === 'ru'
				? `Если свести ваш вопрос к самому практичному шагу между «${anchor.name}» и «${focus.name}»: отделите то, чем вы управляете сегодня (${focus.keywords[0].toLowerCase()}, ${focus.keywords[1].toLowerCase()}), от чужих ожиданий. ${focus.counsel}`
				: locale === 'be'
					? `Калі звесці ваша пытанне да самага практычнага кроку паміж «${anchor.name}» і «${focus.name}»: аддзяліце тое, чым вы кіруеце сёння (${focus.keywords[0].toLowerCase()}, ${focus.keywords[1].toLowerCase()}), ад чужых чаканняў. ${focus.counsel}`
					: `Distilling your inquiry between ${anchor.name} and ${focus.name}: separate what lies within your direct stewardship today (${focus.keywords[0].toLowerCase()}, ${focus.keywords[1].toLowerCase()}) from outside noise. ${focus.counsel}`;
	}

	return {
		engineMode: 'symbolic',
		providerLabel: `${SITE.wizard[locale]} · Symbolic Arcana Engine`,
		answer,
	};
}

interface ResolvedProvider {
	kind: 'openai-compat' | 'gemini';
	label: string;
	apiKey: string;
	endpoint: string;
	model: string;
}

function resolveLlmProvider(personalApiKey?: string): ResolvedProvider | null {
	const byok = personalApiKey?.trim();
	if (byok) {
		if (byok.startsWith('AIza')) {
			return {
				kind: 'gemini',
				label: 'Gemini (Personal Key)',
				apiKey: byok,
				endpoint:
					'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
				model: 'gemini-2.5-flash',
			};
		}
		const isOpenRouter = byok.startsWith('sk-or-');
		return {
			kind: 'openai-compat',
			label: isOpenRouter ? 'OpenRouter (Personal Key)' : 'LLM (Personal Key)',
			apiKey: byok,
			endpoint: isOpenRouter
				? 'https://openrouter.ai/api/v1/chat/completions'
				: 'https://api.openai.com/v1/chat/completions',
			model: isOpenRouter ? 'google/gemini-2.5-flash' : 'gpt-4o-mini',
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

	if (process.env.DEEPSEEK_API_KEY?.trim()) {
		return {
			kind: 'openai-compat',
			label: 'DeepSeek Live Oracle',
			apiKey: process.env.DEEPSEEK_API_KEY.trim(),
			endpoint: 'https://api.deepseek.com/v1/chat/completions',
			model: process.env.DEEPSEEK_MODEL?.trim() || 'deepseek-chat',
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
					maxOutputTokens: 1100,
					...(expectJson ? {responseMimeType: 'application/json'} : {}),
				},
			}),
			signal: AbortSignal.timeout(14_000),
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
			max_tokens: 1100,
			...(expectJson ? {response_format: {type: 'json_object'}} : {}),
			messages: [
				{role: 'system', content: systemPrompt},
				{role: 'user', content: userPrompt},
			],
		}),
		signal: AbortSignal.timeout(14_000),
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
	ru: 'Respond strictly in literate, atmospheric Russian (русский язык).',
	be: 'Respond strictly in literary Belarusian (літаратурная беларуская мова з літарамі ў, і, ё; без русізмаў).',
	en: 'Respond strictly in evocative, dignified English.',
};

export async function generateOracleReading(
	req: OracleReadingRequest,
): Promise<OracleReadingResponse> {
	const fallback = synthesizeSymbolicReading(req);
	const provider = resolveLlmProvider(req.personalApiKey);
	if (!provider) return fallback;

	try {
		const systemPrompt = [
			`You are ${SITE.wizard[req.locale]}, the dignified Stargazer and Keeper of the 1909 Engraved Tarot Arcana.`,
			'Your voice is calm, poetic, psychologically perceptive, and grounded — never theatrical clichés, never medical/legal/financial guarantees.',
			LOCALE_INSTRUCTION[req.locale],
			'Return ONLY a valid JSON object matching:',
			'{"invocation":"string","positions":[{"positionLabel":"string","cardTitle":"string","reading":"string"}],"synthesis":"string","counsel":"string","verdict":"yes|no|conditional (optional)","verdictExplanation":"string (optional)"}',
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

		if (
			typeof parsed.invocation === 'string' &&
			Array.isArray(parsed.positions) &&
			parsed.positions.length === req.cards.length &&
			typeof parsed.synthesis === 'string' &&
			typeof parsed.counsel === 'string'
		) {
			return {
				...fallback,
				engineMode: 'llm',
				providerLabel: `${SITE.wizard[req.locale]} · ${provider.label}`,
				invocation: parsed.invocation,
				positions: parsed.positions.map((pos, idx) => ({
					positionLabel:
						typeof pos?.positionLabel === 'string'
							? pos.positionLabel
							: fallback.positions[idx].positionLabel,
					cardTitle:
						typeof pos?.cardTitle === 'string'
							? pos.cardTitle
							: fallback.positions[idx].cardTitle,
					reading:
						typeof pos?.reading === 'string'
							? pos.reading
							: fallback.positions[idx].reading,
				})),
				synthesis: parsed.synthesis,
				counsel: parsed.counsel,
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
	const provider = resolveLlmProvider(req.personalApiKey);
	if (!provider) return fallback;

	try {
		const systemPrompt = [
			`You are ${SITE.wizard[req.locale]}, the Stargazer interpreting an already drawn Tarot spread.`,
			'Answer the seeker’s follow-up question concisely (3–5 rich sentences), referencing the specific drawn cards and their upright/reversed positions.',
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
			.map((turn) => `${turn.role === 'user' ? 'Seeker' : 'Stargazer'}: ${turn.text}`)
			.join('\n');

		const userPrompt = [
			`Original question: ${req.question || '(General inquiry)'}`,
			`Spread (${req.spreadTitle}):\n${cardsSummary}`,
			`Prior synthesis: ${req.priorSynthesis}`,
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
		};
	} catch {
		return fallback;
	}
}
