import type {Locale} from '@/i18n/routing';
import type {SpreadId} from './types';

export interface SpreadPositionDef {
	id: string;
	label: string;
	prompt: string;
}

export interface SpreadDefinition {
	id: SpreadId;
	cardCount: number;
	numeral: string;
	title: string;
	subtitle: string;
	description: string;
	positions: SpreadPositionDef[];
}

const SPREADS_BY_LOCALE: Record<Locale, SpreadDefinition[]> = {
	ru: [
		{
			id: 'daily',
			cardCount: 1,
			numeral: 'I',
			title: 'Карта Дня',
			subtitle: 'Один Аркан на ближайший оборот солнца',
			description:
				'Сфокусированный знак утреннего или вечернего созерцания: ведущий мотив дня и тихий совет Звездочёта.',
			positions: [
				{
					id: 'focus',
					label: 'Фокус Дня',
					prompt: 'Ведущий поток и внутренний ориентир сегодняшнего дня',
				},
			],
		},
		{
			id: 'triad',
			cardCount: 3,
			numeral: 'III',
			title: 'Триада Судьбы',
			subtitle: 'Исток · Настоящее · Грядущий горизонт',
			description:
				'Классический расклад из трёх пластин, связывающий корни ситуации, точку нынешнего выбора и созревающий вектор.',
			positions: [
				{
					id: 'past',
					label: 'Исток Прошлого',
					prompt: 'Корни и предпосылки, сформировавшие нынешний узел',
				},
				{
					id: 'present',
					label: 'Горнило Настоящего',
					prompt: 'Живая сила и вызов текущего момента',
				},
				{
					id: 'future',
					label: 'Грядущий Горизонт',
					prompt: 'Куда склоняется траектория при сохранении курса',
				},
			],
		},
		{
			id: 'crossroads',
			cardCount: 5,
			numeral: 'V',
			title: 'Перекрёсток Пяти Путей',
			subtitle: 'Глубокий алхимический разбор развилки',
			description:
				'Пять гравюр для сложных решений: суть вопроса, незримый ветер, узел сопротивления, совет Аурелия и вероятный исход.',
			positions: [
				{
					id: 'core',
					label: 'Сердцевина',
					prompt: 'Подлинная суть положения без внешних декораций',
				},
				{
					id: 'unseen',
					label: 'Незримый Ветер',
					prompt: 'Скрытый фактор или внутренний мотив, влияющий из тени',
				},
				{
					id: 'obstacle',
					label: 'Узел Трения',
					prompt: 'Главное препятствие или иллюзия, требующая ясности',
				},
				{
					id: 'counsel',
					label: 'Ключ Действия',
					prompt: 'На какое качество опереться ради верного шага',
				},
				{
					id: 'horizon',
					label: 'Дальний Берег',
					prompt: 'Зрелый плод и перспектива этого выбора',
				},
			],
		},
		{
			id: 'verdict',
			cardCount: 1,
			numeral: '±',
			title: 'Вердикт Оракула · Да / Нет',
			subtitle: 'Весы полярности и условие судьбы',
			description:
				'Один прицельный Аркан для закрытого вопроса: взвешивает согласие потока, прямое предостережение или скрытое условие.',
			positions: [
				{
					id: 'scale',
					label: 'Чаша Весов',
					prompt: 'Полярность ответа и условие, от которого зависит исход',
				},
			],
		},
	],
	be: [
		{
			id: 'daily',
			cardCount: 1,
			numeral: 'I',
			title: 'Карта Дня',
			subtitle: 'Адзін Аркан на бліжэйшы абарот сонца',
			description:
				'Сфакусаваны знак ранішняга ці вячэрняга сузірання: вядучы матыў дня і ціхая парада Звездара.',
			positions: [
				{
					id: 'focus',
					label: 'Фокус Дня',
					prompt: 'Вядучая плынь і ўнутраны арыенцір сённяшняга дня',
				},
			],
		},
		{
			id: 'triad',
			cardCount: 3,
			numeral: 'III',
			title: 'Трыяда Лёсу',
			subtitle: 'Выток · Сучаснасць · Наступны далягляд',
			description:
				'Класічны расклад з трох пласцін, што злучае карані сітуацыі, кропку цяперашняга выбару і вектар выспявання.',
			positions: [
				{
					id: 'past',
					label: 'Выток Мінулага',
					prompt: 'Карані і перадумовы, якія сфармавалі цяперашні вузел',
				},
				{
					id: 'present',
					label: 'Гарніла Цяперашняга',
					prompt: 'Жывая сіла і выклік бягучага моманту',
				},
				{
					id: 'future',
					label: 'Наступны Далягляд',
					prompt: 'Куды схіляецца траекторыя пры захаванні курсу',
				},
			],
		},
		{
			id: 'crossroads',
			cardCount: 5,
			numeral: 'V',
			title: 'Ростані Пяці Шляхоў',
			subtitle: 'Глыбокі алхімічны разбор развілкі',
			description:
				'Пяць гравюр для складаных рашэнняў: сутнасць пытання, нябачны вецер, вузел супраціву, парада Аўрэлія і імаверны зыход.',
			positions: [
				{
					id: 'core',
					label: 'Сарцавіна',
					prompt: 'Сапраўдная сутнасць становішча без знешніх дэкарацый',
				},
				{
					id: 'unseen',
					label: 'Нябачны Вецер',
					prompt: 'Схаваны чыннік ці ўнутраны матыў, што ўплывае з ценю',
				},
				{
					id: 'obstacle',
					label: 'Вузел Трэння',
					prompt: 'Галоўная перашкода альбо ілюзія, якая патрабуе яснасці',
				},
				{
					id: 'counsel',
					label: 'Ключ Дзеяння',
					prompt: 'На якую якасць абаперціся дзеля дакладнага кроку',
				},
				{
					id: 'horizon',
					label: 'Далёкі Бераг',
					prompt: 'Спелы плён і перспектыва гэтага выбару',
				},
			],
		},
		{
			id: 'verdict',
			cardCount: 1,
			numeral: '±',
			title: 'Вердыкт Аракула · Так / Не',
			subtitle: 'Шалі палярнасці і ўмова лёсу',
			description:
				'Адзін прыцэльны Аркан для закрытага пытання: узважвае згоду плыні, прамую засцярогу альбо схаваную ўмову.',
			positions: [
				{
					id: 'scale',
					label: 'Чаша Шаляў',
					prompt: 'Палярнасць адказу і ўмова, ад якой залежыць зыход',
				},
			],
		},
	],
	en: [
		{
			id: 'daily',
			cardCount: 1,
			numeral: 'I',
			title: 'Card of the Day',
			subtitle: 'One Arcana for the turning of the sun',
			description:
				'A single plate for morning or evening contemplation: the ruling current of your day and a quiet watchword from the Stargazer.',
			positions: [
				{
					id: 'focus',
					label: 'Focus of the Day',
					prompt: 'The guiding current and inner compass of today',
				},
			],
		},
		{
			id: 'triad',
			cardCount: 3,
			numeral: 'III',
			title: 'Triad of Fate',
			subtitle: 'Roots · Crucible · Emerging Horizon',
			description:
				'The classical three-plate arc linking inherited foundations, the live threshold of choice, and the ripening trajectory.',
			positions: [
				{
					id: 'past',
					label: 'Roots of the Past',
					prompt: 'Foundations and prior forces shaping the present knot',
				},
				{
					id: 'present',
					label: 'Crucible of the Present',
					prompt: 'The live force and immediate demand of this hour',
				},
				{
					id: 'future',
					label: 'Emerging Horizon',
					prompt: 'Where momentum leads if your current bearing holds',
				},
			],
		},
		{
			id: 'crossroads',
			cardCount: 5,
			numeral: 'V',
			title: 'Crossroads of Five Paths',
			subtitle: 'Deep alchemical reading for major forks',
			description:
				'Five engraved plates for consequential decisions: core truth, unseen wind, knot of friction, Aurelius’s key, and distant shore.',
			positions: [
				{
					id: 'core',
					label: 'Heart of the Matter',
					prompt: 'The unadorned truth beneath surface noise',
				},
				{
					id: 'unseen',
					label: 'Unseen Wind',
					prompt: 'Hidden influence or unspoken motive moving from shadow',
				},
				{
					id: 'obstacle',
					label: 'Knot of Friction',
					prompt: 'Chief hindrance or illusion asking for clear sight',
				},
				{
					id: 'counsel',
					label: 'Key of Action',
					prompt: 'The virtue and practical stance that unlocks motion',
				},
				{
					id: 'horizon',
					label: 'Distant Shore',
					prompt: 'The mature harvest and horizon of this path',
				},
			],
		},
		{
			id: 'verdict',
			cardCount: 1,
			numeral: '±',
			title: 'Oracle’s Verdict · Yes / No',
			subtitle: 'Scales of polarity and condition of fate',
			description:
				'One pointed Arcana for a closed inquiry: weighs favourable momentum, direct caution, or the condition required to open the door.',
			positions: [
				{
					id: 'scale',
					label: 'Pan of the Scales',
					prompt: 'Polarity of the answer and the condition governing it',
				},
			],
		},
	],
};

export function getSpreads(locale: Locale): SpreadDefinition[] {
	return SPREADS_BY_LOCALE[locale];
}

export function getSpread(id: SpreadId, locale: Locale): SpreadDefinition {
	return SPREADS_BY_LOCALE[locale].find((sp) => sp.id === id) ?? SPREADS_BY_LOCALE[locale][1];
}

export const SAMPLE_QUESTIONS: Record<Locale, string[]> = {
	ru: [
		'На чём сосредоточить силы в работе и ремесле в этот лунный цикл?',
		'Что остаётся невысказанным в важных для меня отношениях?',
		'Стоит ли мне сейчас решиться на новый проект или выждать?',
		'Какой внутренний страх мешает мне увидеть следующий шаг?',
		'Какой главный урок созревает для меня в ближайшие тридцать дней?',
	],
	be: [
		'На чым засяродзіць сілы ў працы і рамястве ў гэты месяцовы цыкл?',
		'Што застаецца нявыказаным у важных для мяне адносінах?',
		'Ці варта мне цяпер наважыцца на новы праект альбо пачакаць?',
		'Які ўнутраны страх замінае мне ўбачыць наступны крок?',
		'Які галоўны ўрок выспявае для мяне ў бліжэйшыя трыццаць дзён?',
	],
	en: [
		'Where should I focus my craft and energy during this lunar cycle?',
		'What remains unspoken beneath the surface of an important bond?',
		'Should I commit to this new venture now or refine my footing first?',
		'Which inner shadow is clouding my view of the next threshold?',
		'What central lesson is ripening for me over the coming thirty days?',
	],
};
