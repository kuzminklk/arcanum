import type {Locale} from '@/i18n/routing';
import type {CardLocaleContent} from './types';

export const MINOR_SWORDS_PENTACLES_LOCALES: Record<string, Record<Locale, CardLocaleContent>> = {
	'swords-01-ace': {
		ru: {
			name: 'Туз Мечей',
			epithet: 'Увенчанный клинок беспощадной ясности',
			keywords: ['истина', 'прозрение', 'решимость'],
			upright:
				'Холодный и чистый луч разума рассекает туман полунамёков, обнажая самую суть вопроса без украшений. Настал миг назвать вещи своими именами и принять ясное решение, где честность сама становится вашей короной.',
			reversed:
				'Острота мысли оборачивается словесной резкостью, либо путаница в суждениях мешает отличить правду от упрямого предубеждения. Клинок без меры способен ранить там, где требовалось бережно распутать узел.',
			counsel:
				'Отсеките лишние оговорки одним точным словом, но направляйте лезвие против иллюзий, а не против живых людей. Ясность сильна тогда, когда служит созиданию.',
			symbolism:
				'Сияющая длань из облака возносит обоюдоострый меч, увенчанный золотой короной с ветвями пальмы и оливы над суровыми серыми вершинами.',
		},
		be: {
			name: 'Туз Мячоў',
			epithet: 'Увянчаны клінок бязлітаснай яснасці',
			keywords: ['ісціна', 'празрэнне', 'рашучасць'],
			upright:
				'Халодны і чысты прамень розуму рассякае імглу паўнамёкаў, агаляючы самую сутнасць справы без упрыгожанняў. Надышоў час назваць рэчы сваімі імёнамі і прыняць яснае рашэнне, дзе сумленнасць сама робіцца вашай каронай.',
			reversed:
				'Вастрыня думкі паварочваецца слоўнай рэзкасцю, альбо блытаніна ў меркаваннях замінае адрозніць праўду ад упартага прадузяцця. Клінок без меры здольны параніць там, дзе належала ашчадна развязаць вузел.',
			counsel:
				'Адсячыце лішнія агаворкі адным дакладным словам, але скіроўвайце лязо супраць ілюзіяў, а не супраць жывых людзей. Яснасць моцная тады, калі служыць стварэнню.',
			symbolism:
				'Ззяючая правіца з воблака ўзносіць двухбаковы меч, увянчаны залатой каронай з галінамі пальмы і алівы над суровымі шэрымі вяршынямі.',
		},
		en: {
			name: 'Ace of Swords',
			epithet: 'Crowned Blade of Unsparing Clarity',
			keywords: ['clarity', 'breakthrough', 'truth'],
			upright:
				'A clean shaft of intellect slices through ambiguity and polite evasion, laying bare the exact marrow of your question. Speak plain truth and commit to lucid judgment, for candor itself wears the crown today.',
			reversed:
				'Mental sharpness turns cutting for its own sake, or tangled assumptions cloud the boundary between fact and stubborn bias. An unguarded edge wounds relations where careful discernment would have freed the knot.',
			counsel:
				'Sever confusion with one unambiguous statement, aiming your steel at falsehood rather than human frailty. True clarity liberates before it conquers.',
			symbolism:
				'Issuing from a radiant cloud above jagged grey peaks, a white hand grasps an upright double-edged sword crowned in gold with hanging palm and olive branches.',
		},
	},
	'swords-02-two': {
		ru: {
			name: 'Двойка Мечей',
			epithet: 'Хрупкое перемирие над ночной водой',
			keywords: ['равновесие', 'выбор', 'перемирие'],
			upright:
				'Два равных довода скрестились у самого сердца, и душа замерла в напряжённом нейтралитете, закрыв глаза на внешний шум. Пауза защищает от опрометчивого удара, однако бесконечное откладывание выбора лишь утяжеляет клинки на плечах.',
			reversed:
				'Повязка спадает, вынуждая встретиться с неудобной правдой, которую больше нельзя удерживать за дверью молчания. Тупик распадается либо через честный разговор, либо через усталость от вечного сидения между двух берегов.',
			counsel:
				'Выслушайте тишину внутри себя, а затем снимите повязку и посмотрите на факты открытым взглядом. Непринятое решение утомляет сильнее любой ошибки.',
			symbolism:
				'Женщина с завязанными глазами неподвижно сидит на каменной скамье со скрещёнными на груди мечами на фоне скалистого морского залива и молодого серпа луны.',
		},
		be: {
			name: 'Двойка Мячоў',
			epithet: 'Кволае замірэнне над начной вадой',
			keywords: ['раўнавага', 'выбар', 'замірэнне'],
			upright:
				'Два роўныя довады скрыжаваліся ля самага сэрца, і душа замерла ў напружанай нейтральнасці, заплюшчыўшы вочы на вонкавы гоман. Паўза ратуе ад паспешлівага ўдару, аднак бясконцае адкладанне выбару толькі абцяжарвае клінкі на плячах.',
			reversed:
				'Павязка спадае, вымушаючы сустрэцца з нязручнай праўдай, якую больш нельга трымаць за дзвярыма маўчання. Тупік распадаецца альбо праз шчырую размову, альбо праз стому ад вечнага сядзення паміж двух берагоў.',
			counsel:
				'Выслухайце цішыню ўнутры сябе, а потым зніміце павязку і паглядзіце на факты адкрытым позіркам. Непрынятае рашэнне стамляе мацней за любую памылку.',
			symbolism:
				'Жанчына з завязанымі вачыма нерухома сядзіць на каменнай лаве са скрыжаванымі на грудзях мячамі на фоне скалістай марской затокі і маладога сярпа месяца.',
		},
		en: {
			name: 'Two of Swords',
			epithet: 'Delicate Truce Before Moonlit Waters',
			keywords: ['stalemate', 'poise', 'deliberation'],
			upright:
				'Two equally persuasive claims cross over your chest, holding you in deliberate stillness while outer clamor is shut out. Temporary truce prevents rash action, yet guarding neutrality forever turns protective steel into dead weight.',
			reversed:
				'The blindfold slips as repressed evidence or overdue emotion refuses to stay suspended any longer. Deadlock breaks the moment you tolerate discomfort enough to examine what lies behind you.',
			counsel:
				'Grant yourself a brief, quiet breath to weigh both edges, then uncover your eyes and choose cleanly. Perpetual indecision costs more peace than an imperfect step.',
			symbolism:
				'Blindfolded and robed in white upon a stone bench, a seated figure crosses two heavy swords over her shoulders before a rocky sea sound under a waxing crescent moon.',
		},
	},
	'swords-03-three': {
		ru: {
			name: 'Тройка Мечей',
			epithet: 'Горькая правда под очищающим ливнем',
			keywords: ['скорбь', 'отрезвление', 'разрыв'],
			upright:
				'Резкое слово, утрата иллюзии или болезненное расставание пронзают сердце, не оставляя места утешительному самообману. И всё же этот холодный ливень смывает ложные надежды: прожитая вслух печаль честнее немой сердечной тяжести.',
			reversed:
				'Острое жало боли постепенно отступает, уступая место прощению и заживлению, либо старая обида всё ещё бередится в одиночестве. Не превращайте давнюю рану в постоянное жилище для своих мыслей.',
			counsel:
				'Позвольте слезам и трезвой правде сделать свою очистительную работу, не каменея душой. Когда тучи прольются до конца, воздух станет прозрачным.',
			symbolism:
				'Три стальных меча симметрично пронзают алое сердце, парящее в воздухе на фоне свинцовых грозовых облаков и косых струй дождя.',
		},
		be: {
			name: 'Тройка Мячоў',
			epithet: 'Горкая праўда пад ачышчальнай залевай',
			keywords: ['смутак', 'ацвярэжанне', 'разрыў'],
			upright:
				'Рэзкае слова, страта ілюзіі або балючае расстанне працінаюць сэрца, не пакідаючы месца суцяшальнаму самападману. І ўсё ж гэтая халодная залева змывае фальшывыя спадзяванні: пражыты ўголас смутак сумленнейшы за нямы сардэчны цяжар.',
			reversed:
				'Вострае джала болю паступова адступае, саступаючы месца прабачэнню і ацаленню, альбо даўняя крыўда ўсё яшчэ вярэдзіцца ў самоце. Не ператварайце старую рану ў сталую сялібу для сваіх думак.',
			counsel:
				'Дазвольце слязам і цвярозай праўдзе зрабіць сваю ачышчальную працу, не камянеючы душой. Калі хмары пральюцца да рэшты, паветра стане празрыстым.',
			symbolism:
				'Тры сталёвыя мячы сіметрычна працінаюць пунсовае сэрца, што лунае на фоне свінцовых навальнічных хмараў і касых струменяў дажджу.',
		},
		en: {
			name: 'Three of Swords',
			epithet: 'Piercing Candor Beneath Cleansing Rain',
			keywords: ['sorrow', 'heartbreak', 'disillusionment'],
			upright:
				'Sharp truth, sudden parting, or broken illusion pierces straight to the quick, stripping away comforting pretence. Yet storm rain cleanses what it stings; grief acknowledged plainly heals cleaner than silent denial.',
			reversed:
				'The raw edge of sorrow begins to mend as blades are drawn carefully out, unless rehearsed grievance keeps reopening an old wound. Recovery asks compassion without clinging to the narrative of injury.',
			counsel:
				'Honor honest grief without armoring your heart in bitterness for years to come. After heavy clouds spend their rain, the sky returns clearer than before.',
			symbolism:
				'Three crossed steel blades pierce a suspended crimson heart amid dark storm clouds and slanting sheets of rain, devoid of human figures.',
		},
	},
	'swords-04-four': {
		ru: {
			name: 'Четвёрка Мечей',
			epithet: 'Тишина святилища после долгой битвы',
			keywords: ['покой', 'восстановление', 'уединение'],
			upright:
				'Уставший от споров и тревог ум нуждается в законном перемирии под сводами тихого убежища. Это не бегство с поля боя, а мудрая передышка, в которой складываются в порядок разрозненные мысли и возвращаются силы.',
			reversed:
				'Первые ростки бодрости зовут осторожно вернуться из затворничества к живым делам, либо упорный отказ от отдыха ведёт к нервному истощению. Даже самый крепкий клинок тупится, если не знает ножен.',
			counsel:
				'Отложите мечи хотя бы на один вечер, выключите чужие голоса и дайте тишине собрать вас заново. Спокойный ум увидит выход без суеты.',
			symbolism:
				'Изваяние рыцаря со сложенными в молитве руками покоится на каменном саркофаге под цветным витражом; три меча висят на стене, а четвёртый высечен на ложе.',
		},
		be: {
			name: 'Чацвёрка Мячоў',
			epithet: 'Цішыня свяцілішча пасля доўгай бітвы',
			keywords: ['спакой', 'аднаўленне', 'адасабленне'],
			upright:
				'Стомлены ад спрэчак і трывог розум вымагае законнага замірэння пад скляпеннямі ціхага прытулку. Гэта не ўцёкі з поля бою, а мудрая перадышка, у якой парадкуюцца разрозненыя думкі і вяртаюцца сілы.',
			reversed:
				'Першыя парасткі бадзёрасці клічуць асцярожна вярнуцца з затворніцтва да жывых справаў, альбо ўпартая адмова ад адпачынку вядзе да знясілення. Нават самы моцны клінок тупіцца, калі не ведае похваў.',
			counsel:
				'Адкладзіце мячы хаця б на адзін вечар, сцішце чужыя галасы і дайце цішыні сабраць вас нанова. Спакойны розум убачыць выйсце без мітусні.',
			symbolism:
				'Каменная скульптура рыцара са складзенымі ў малітве далонямі спачывае на саркафагу пад каляровым вітражом; тры мячы вісяць на сцяне, а чацвёрты высечаны знізу.',
		},
		en: {
			name: 'Four of Swords',
			epithet: 'Sanctuary Stillness After Long Contention',
			keywords: ['respite', 'sanctuary', 'recuperation'],
			upright:
				'An overworked mind requires deliberate sanctuary away from argument, deadlines, and relentless vigilance. Stepping back now is strategic convalescence rather than surrender, allowing scattered thoughts to settle into quiet order.',
			reversed:
				'Restored stamina signals a gentle return from seclusion to active life—or else chronic refusal to rest pushes fatigue toward brittle exhaustion. Even tempered steel must occasionally return to its scabbard.',
			counsel:
				'Lay your weapons aside for an unhurried interval and guard your quiet without apology. Clarity returns swiftly to a rested mind.',
			symbolism:
				'Beneath a stained-glass window inscribed with peace, a knight’s stone effigy lies in prayer atop a tomb while three swords hang overhead and one rests carved below.',
		},
	},
	'swords-05-five': {
		ru: {
			name: 'Пятёрка Мечей',
			epithet: 'Пустой трофей на ветру раздора',
			keywords: ['уязвлённость', 'раздор', 'пиррова-победа'],
			upright:
				'Желание доказать свою правоту любой ценой оборачивается холодной пустотой: спор выигран, но доверие между людьми разрушено. Карта предупреждает о нечестных приёмах, колком злорадстве и битвах, где победитель остаётся в одиночестве.',
			reversed:
				'Усталость от вражды пробуждает готовность сложить оружие, признать взаимные перегибы и не мстить за задетое самолюбие. Оставить последнее слово другому порой означает сохранить собственное достоинство.',
			counsel:
				'Спросите себя прежде удара: хотите ли вы оказаться правым или сохранить живую связь и чистую совесть? Не каждый брошенный на землю клинок стоит подбирать.',
			symbolism:
				'Под рваными грозовыми облаками насмешливый воин собирает чужие мечи у бурной воды, пока двое побеждённых уходят прочь, закрывая лицо руками.',
		},
		be: {
			name: 'Пяцёрка Мячоў',
			epithet: 'Пусты трафей на ветры разладу',
			keywords: ['разлад', 'здзек', 'пірава-перамога'],
			upright:
				'Жаданне даказаць сваю слушнасць любым коштам абарочваецца халоднай пустэчай: спрэчка выйграная, але давер паміж людзьмі зруйнаваны. Карта папярэджвае пра нячыстыя прыёмы, з’едлівую злараднасць і сутычкі, дзе пераможца застаецца ў самоце.',
			reversed:
				'Стома ад варожасці абуджае гатоўнасць скласці зброю, прызнаць узаемныя перагіны і не помсціць за закранутае самалюбства. Пакінуць апошняе слова іншаму часам азначае захаваць уласную годнасць.',
			counsel:
				'Спытайце сябе перад ударам: хочаце вы мець рацыю ці захаваць жывую сувязь і чыстае сумленне? Не кожны кінуты на зямлю клінок варта падбіраць.',
			symbolism:
				'Пад ірванымі хмарамі пагардлівы ваяр збірае чужыя мячы ля неспакойнай вады, пакуль двое пераможаных сыходзяць прэч, закрываючы твар рукамі.',
		},
		en: {
			name: 'Five of Swords',
			epithet: 'Hollow Trophy on a Wind-Torn Field',
			keywords: ['discord', 'ego', 'fallout'],
			upright:
				'Winning an argument at all costs leaves a chill, barren aftermath where pride gloats while trust walks away wounded. Beware sharp-elbowed tactics and Pyrrhic triumphs that cost far more goodwill than the prize was worth.',
			reversed:
				'Appetite for rancor subsides, opening a narrow path toward truce, accountability, or quiet withdrawal from unwinnable drama. Yielding the final word often salvages your own integrity.',
			counsel:
				'Before pressing an advantage, ask whether you prize dominance or enduring respect. Leave spiteful blades lying in the grass and walk toward cleaner ground.',
			symbolism:
				'Beneath ragged clouds beside choppy water, a smirking figure clutches three swords with two more fallen at his feet while two dejected figures depart.',
		},
	},
	'swords-06-six': {
		ru: {
			name: 'Шестёрка Мечей',
			epithet: 'Тихая переправа к спокойному берегу',
			keywords: ['переход', 'отплытие', 'облегчение'],
			upright:
				'Буря позади ещё шумит у кормы, но ваша ладья уже вышла на ровную воду, унося вас от изживших себя споров и боли. Переход совершается без фанфар, с лёгкой печалью прощания и трезвым багажом усвоенных уроков.',
			reversed:
				'Незавершённые разговоры или привязанность к прежней драме тянут лодку обратно к неспокойному причалу. Трудно пристать к новому берегу, если в тайне всё ещё споришь с прошлым.',
			counsel:
				'Берите с собой на борт только опыт, а не старую горечь, и доверьтесь ровному течению перемен. Даже медленный гребок уводит дальше от шторма.',
			symbolism:
				'Перевозчик с шестом ведёт лодку с закутанной в плащ женщиной и ребёнком к дальнему берегу; шесть мечей воткнуты в нос ладьи между зыбью и гладью.',
		},
		be: {
			name: 'Шасцёрка Мячоў',
			epithet: 'Ціхая пераправа да спакойнага берага',
			keywords: ['пераход', 'адплыццё', 'палёгка'],
			upright:
				'Бура ззаду яшчэ шуміць ля кармы, але ваш човен ужо выйшаў на роўную ваду, выносячы вас ад спрэчак і болю, што аджылі сваё. Пераход адбываецца ціха, са стрыманым смуткам развітання і цвярозым багажом засвоеных урокаў.',
			reversed:
				'Незавершаныя размовы або прывязанасць да ранейшай драмы цягнуць човен назад да неспакойнай прыстані. Цяжка прыстаць да новага берага, калі ў думках усё яшчэ спрачаешся з мінулым.',
			counsel:
				'Бярыце з сабой на борт толькі досвед, а не даўнюю горыч, і даверцеся роўнай плыні пераменаў. Нават павольны ўзмах вясла адводзіць далей ад шторму.',
			symbolism:
				'Перавозчык з шастом вядзе човен з ахутанай плашчом жанчынай і дзіцем да далёкага берага; шэсць мячоў уторкнутыя ў нос паміж хвалямі і ціхай роўняддзю.',
		},
		en: {
			name: 'Six of Swords',
			epithet: 'Quiet Ferry Across Calming Waters',
			keywords: ['passage', 'transition', 'recovery'],
			upright:
				'Turbulence still ripples astern, yet your vessel glides steadily toward calmer water and a more breathable horizon. Though departure carries wistful gravity, carrying hard-earned lessons forward brings genuine relief.',
			reversed:
				'Unfinished business, reluctant farewells, or heavy emotional cargo slows your crossing from troubled territory. You cannot reach a peaceful shore while rowing backward toward an old quarrel.',
			counsel:
				'Pack wisdom rather than resentment into the prow and allow steady distance to restore perspective. Gentle headway still carries you out of the squall.',
			symbolism:
				'A ferryman poles a small boat bearing a cloaked woman and child toward a distant wooded shore, six upright swords planted in the bow between rough and smooth water.',
		},
	},
	'swords-07-seven': {
		ru: {
			name: 'Семёрка Мечей',
			epithet: 'Крадущийся манёвр в обход открытого боя',
			keywords: ['хитрость', 'манёвр', 'осмотрительность'],
			upright:
				'Там, где лобовой штурм обречён, в ход идут гибкая смекалка, негласный расчёт или одиночный ход в обход чужих ожиданий. Однако карта требует двойной проверки совести: не подменяете ли вы умную стратегию ускользанием от честного разговора — и надёжны ли чужие обещания?',
			reversed:
				'Тайный умысел выходит на свет, а усталость от уловок и синдрома самозванца побуждает вернуть взятое на себя не по праву и говорить начистоту. Прямой путь оказывается куда легче бесконечного заметания следов.',
			counsel:
				'Действуйте тонко, не раскрывая замысел раньше срока перед праздной толпой, но никогда не обманывайте самого себя. Хитрость хороша в тактике, но гибельна для доверия.',
			symbolism:
				'Ловкий лазутчик на цыпочках уходит от пёстрых шатров лагеря, унося пять мечей за клинки и оглядываясь на два оставшихся в земле клинка.',
		},
		be: {
			name: 'Сямёрка Мячоў',
			epithet: 'Патаемны манеўр у абыход адкрытага бою',
			keywords: ['хітрасць', 'манеўр', 'абачлівасць'],
			upright:
				'Там, дзе лабавы штурм марны, у ход ідуць гнуткая кемлівасць, нягучны разлік або самотны крок у абыход чужых чаканняў. Аднак карта патрабуе пільнага сумлення: ці не падмяняеце вы разумную стратэгію ўхіленнем ад шчырай размовы — і ці вартыя даверу чужыя словы?',
			reversed:
				'Таемны намер выходзіць на святло, а стома ад выкрутаў пабуджае адмовіцца ад падвойнай гульні і гаварыць начыстую. Просты шлях выяўляецца куды лягчэйшым за бясконцае замятанне слядоў.',
			counsel:
				'Дзейнічайце тонка, не раскрываючы задуму раней за час перад пустой публікай, але ніколі не падманвайце сябе. Кемлівасць добрая ў тактыцы, але пагібельная для даверу.',
			symbolism:
				'Спрытны выведнік на дыбачках адыходзіць ад стракатых шатроў лагера, несучы пяць мячоў за клінкі і азіраючыся на два пакінутыя ў зямлі мячы.',
		},
		en: {
			name: 'Seven of Swords',
			epithet: 'Stealthy Gambit Around the Encampment',
			keywords: ['strategy', 'stealth', 'cunning'],
			upright:
				'Where frontal assault would fail, nimble wit, quiet autonomy, or unconventional tactics slip past rigid opposition. Yet examine motives closely—both yours and others’—lest cleverness slide into evasion or breach of good faith.',
			reversed:
				'Hidden maneuvers come into plain sight, or exhaustion with pretence prompts an overdue confession and cleaner alignment. Walking upright down the open road proves lighter than guarding a clever alibi.',
			counsel:
				'Keep sensitive plans discreet until ready, yet refuse shortcuts that require betraying your own word. Ingenuity shines brightest when wedded to integrity.',
			symbolism:
				'Tiptoeing away from bright pavilion tents, a sly figure cradles five bare sword blades in his arms while glancing back toward two swords still planted upright.',
		},
	},
	'swords-08-eight': {
		ru: {
			name: 'Восьмёрка Мечей',
			epithet: 'Частокол собственных страхов на топкой тропе',
			keywords: ['скованность', 'самоограничение', 'сомнение'],
			upright:
				'Обстоятельства кажутся безвыходной западнёй, где каждый шаг грозит порезом, а чужие оценки связывают по рукам и ногам. Но присмотритесь: ограда из клинков не замкнута, и главная тюрьма сплетена из тревожных убеждений о собственном бессилии.',
			reversed:
				'Пелена беспомощности спадает с глаз, возвращая способность трезво оценить обстановку и шагнуть между преградами на твёрдую почву. Свобода начинается в тот миг, когда вы перестаёте оправдываться перед собственным страхом.',
			counsel:
				'Распутайте хотя бы один узел привычного «мне нельзя» и нащупайте опору под стопами. Как только снимется повязка, обнаружится проход.',
			symbolism:
				'Босая женщина в алом платье со связанными плечами и завязанными глазами стоит на сырой земле внутри разомкнутого полукруга из восьми мечей под далёким замком на скале.',
		},
		be: {
			name: 'Васьмёрка Мячоў',
			epithet: 'Частакол уласных страхаў на вільготнай сцяжыне',
			keywords: ['скаванасць', 'самаабмежаванне', 'сумнеў'],
			upright:
				'Абставіны здаюцца бязвыйсцевай пасткай, дзе кожны крок пагражае парэзам, а чужыя ацэнкі звязваюць рукі. Але прыгледзьцеся: агароджа з клінкоў не замкнёная, і галоўная вязніца сплецена з трывожных перакананняў ва ўласным бяссіллі.',
			reversed:
				'Заслона бездапаможнасці спадае з вачэй, вяртаючы здольнасць цвяроза ацаніць становішча і ступіць паміж перашкодамі на цвёрды грунт. Свабода пачынаецца ў тую хвіліну, калі вы перастаеце апраўдвацца перад уласным страхам.',
			counsel:
				'Развяжыце хаця б адзін вузел звыклага «мне нельга» і намацайце апору пад ступнямі. Як толькі знімецца павязка, адкрыецца праход.',
			symbolism:
				'Босая жанчына ў пунсовай сукенцы са звязанымі плячыма і завязанымі вачыма стаіць на вільготнай зямлі сярод разамкнёнага паўкола з васьмі мячоў пад замкам на скале.',
		},
		en: {
			name: 'Eight of Swords',
			epithet: 'Palisade of Tangled Fears on Marshy Ground',
			keywords: ['entrapment', 'hesitation', 'self-doubt'],
			upright:
				'Competing pressures and harsh inner commentary make every option look perilous, leaving you frozen inside a ring of perceived impossibilities. Yet the blades neither touch you nor close the circle; mental paralysis binds tighter than outward circumstance.',
			reversed:
				'Limiting narratives loosen their grip as perspective returns, revealing practical exits where yesterday saw only walls. Agency begins the instant you question the voice claiming you have no choice.',
			counsel:
				'Test one small boundary gently with open eyes before assuming the path is barred. Once the blindfold comes off, open ground appears between the blades.',
			symbolism:
				'Bound loosely and blindfolded in a red gown, a barefoot woman stands on puddled earth amid eight upright swords with a fortified castle high on distant cliffs.',
		},
	},
	'swords-09-nine': {
		ru: {
			name: 'Девятка Мечей',
			epithet: 'Полуночная стража неотступных тревог',
			keywords: ['бессонница', 'тревога', 'угрызения'],
			upright:
				'В предрассветной темноте ум многократно увеличивает каждую вину, догадку и возможную беду, превращая тихую спальню в судилище над самим собой. Большинство этих девяти клинков висят не над вашей судьбой, а в воображении, лишённом дневного сострадания.',
			reversed:
				'Ночной морок рассеивается при первом честном разговоре с близким человеком или трезвой проверке фактов при свете утра. Если же тревога затаена слишком глубоко, не стесняйтесь разделить её бремя с тем, кому доверяете.',
			counsel:
				'Не выносите приговоров своей жизни в три часа ночи: дождитесь рассвета и отделите реальную задачу от призраков вины. К себе вы обязаны быть не менее милосердны, чем к другу.',
			symbolism:
				'Проснувшийся во мраке человек сидит на ложе под одеялом с розами и знаками зодиака, закрыв лицо ладонями под девятью горизонтально нависшими мечами.',
		},
		be: {
			name: 'Дзявятка Мячоў',
			epithet: 'Паўночная варта неадступных трывог',
			keywords: ['бяссонніца', 'трывога', 'дакоры'],
			upright:
				'У перадсвітальнай цемры розум шматкроць павялічвае кожную правіну, здагадку і магчымую бяду, ператвараючы ціхую спальню ў судзілішча над самім сабой. Большасць гэтых дзевяці клінкоў вісіць не над вашым лёсам, а ва ўяўленні, пазбаўленым дзённай спагады.',
			reversed:
				'Начны морак рассейваецца пры першай шчырай размове з блізкім чалавекам або цвярозай праверцы фактаў пры ранішнім святле. Калі ж трывога схаваная надта глыбока, не саромейцеся падзяліць яе цяжар з тым, каму давяраеце.',
			counsel:
				'Не выносьце прысудаў свайму жыццю сярод глыбокай ночы: дачакайцеся світання і аддзяліце рэальную задачу ад зданяў віны. Да сябе варта быць не менш міласэрным, чым да сябра.',
			symbolism:
				'Прачнуўшыся ў цемры, чалавек сядзіць на ложку пад коўдрай з ружамі і знакамі задыяка, закрыўшы твар далонямі пад дзевяццю гарызантальна навіслымі мячамі.',
		},
		en: {
			name: 'Nine of Swords',
			epithet: 'Midnight Vigil of Relentless Rumination',
			keywords: ['anguish', 'rumination', 'dread'],
			upright:
				'In the solitary dark before dawn, an overactive mind magnifies regret and worst-case scenarios into a courtroom without mercy. Most of those suspended blades pierce thought rather than reality, thriving only while kept silent in the dark.',
			reversed:
				'Nocturnal dread begins to lift as daylight perspective, self-forgiveness, or candid counsel breaks the echo chamber of worry. Sharing what haunts you halves its power immediately.',
			counsel:
				'Refuse to judge your life by midnight arithmetic; wait for morning light and distinguish solvable facts from phantom guilt. Offer yourself the mercy you would grant a weary friend.',
			symbolism:
				'Sitting upright in pitch darkness beneath a quilt patterned with roses and zodiac glyphs, an anguished figure buries their face in both hands below nine tiered horizontal swords.',
		},
	},
	'swords-10-ten': {
		ru: {
			name: 'Десятка Мечей',
			epithet: 'Последний предел ночи перед полосой зари',
			keywords: ['завершение', 'исчерпанность', 'рассвет'],
			upright:
				'Изжившая себя история, иллюзия или непосильная роль дошла до окончательной точки, за которой уже нечего оборонять и незачем притворяться. Как ни суров этот финал, дальше боль расти не может — а над тихой водой на горизонте уже разгорается чистое золото нового утра.',
			reversed:
				'Самая тёмная полоса миновала, и начинается медленный подъём с холодной земли без прежнего груза ложных ожиданий. Не цепляйтесь за то, что уже завершило свой век: облегчение приходит вместе с принятием конца.',
			counsel:
				'Признайте завершённое завершённым и поверните взгляд от чёрных туч к золотой кромке горизонта. То, что больше не держится на страхе, освобождает место для подлинного рассвета.',
			symbolism:
				'Поверженная фигура в алом плаще лежит ничком на берегу с десятью вонзёнными мечами под чёрным небом, но за спокойным заливом уже встаёт золотая заря.',
		},
		be: {
			name: 'Дзясятка Мячоў',
			epithet: 'Апошняя мяжа ночы перад палоскай світання',
			keywords: ['завяршэнне', 'вычарпанасць', 'світанне'],
			upright:
				'Гісторыя, ілюзія або непасільная роля, што аджыла сваё, дайшла да канчатковай кропкі, за якой ужо няма чаго бараніць і няма нашто прыкідвацца. Як ні суровы гэты фінал, далей боль расці не можа — а над ціхай вадой на даляглядзе ўжо займаецца чыстае золата новай раніцы.',
			reversed:
				'Самая цёмная паласа мінула, і пачынаецца павольны ўздым з халоднай зямлі без ранейшага цяжару марных чаканняў. Не чапляйцеся за тое, што ўжо скончыла свой век: палёгка прыходзіць разам з прыняццем канца.',
			counsel:
				'Прызнайце завершанае завершаным і павярніце позірк ад чорных хмараў да залатога краю далягляду. Тое, што больш не трымаецца на страху, вызваляе месца для сапраўднага світання.',
			symbolism:
				'Постаць у пунсовым плашчы ляжыць доліц на беразе з дзесяццю ўторкнутымі мячамі пад чорным небам, але за спакойнай затокай ужо ўзыходзіць залатая зара.',
		},
		en: {
			name: 'Ten of Swords',
			epithet: 'Final Reach of Night Before the Golden Break',
			keywords: ['culmination', 'exhaustion', 'daybreak'],
			upright:
				'An unsustainable chapter, pretence, or mental strain reaches unmistakable finality where nothing further can fall. Though dramatic, bottoming out ends uncertainty—and across tranquil water, golden dawn already slits the black sky.',
			reversed:
				'Slow recovery stirs after an ordeal as you pull clear of wreckage and refuse unnecessary theatrical martyrdom. Letting dead structures stay ended frees all your breath for rebuilding.',
			counsel:
				'Stop resuscitating what has genuinely run its course and lift your eyes toward the bright band on the horizon. Every definitive ending returns your energy to the living dawn.',
			symbolism:
				'Draped in a red mantle upon a barren shore, a fallen figure lies pierced by ten swords under pitch-black sky while a band of golden sunrise brightens calm water beyond.',
		},
	},
	'swords-11-page': {
		ru: {
			name: 'Паж Мечей',
			epithet: 'Зоркий разведчик на ветреном холме',
			keywords: ['пытливость', 'бдительность', 'остроумие'],
			upright:
				'Живой, цепкий ум жадно ловит свежие сведения, задаёт неудобные вопросы и быстро схватывает скрытые связи. Это прекрасный час для учёбы, проверки документов, смелой дискуссии и честной интеллектуальной разведки.',
			reversed:
				'Острый язык опережает зрелость суждений, скатываясь в пустые споры, колкости или пересказ непроверенных слухов. Блестящая догадка теряет вес, если за ней нет терпеливой проверки фактов.',
			counsel:
				'Держите мысль начеку и проверяйте источники дважды, прежде чем пускать слово на ветер. Любознательность благородна, когда учится слушать не меньше, чем спорить.',
			symbolism:
				'Подтянутый юноша с развевающимися волосами стоит на неровном ветреном пригорке, подняв меч обеими руками под бегущими облаками и стаей птиц.',
		},
		be: {
			name: 'Паж Мячоў',
			epithet: 'Зоркі выведнік на ветраным узгорку',
			keywords: ['дапытлівасць', 'пільнасць', 'дасціпнасць'],
			upright:
				'Жывы, чэпкі розум прагна ловіць свежыя звесткі, ставіць нязручныя пытанні і хутка схоплівае схаваныя сувязі. Гэта выдатны час для навукі, праверкі папераў, смелай дыскусіі і сумленнай інтэлектуальнай выведкі.',
			reversed:
				'Востры язык апярэджвае спеласць меркаванняў, скочваючыся ў пустыя спрэчкі, з’едлівыя заўвагі або пераказ неправераных чутак. Бліскучая здагадка траціць вагу, калі за ёй няма цярплівай праверкі фактаў.',
			counsel:
				'Трымайце думку напагатове і правярайце крыніцы двойчы, перш чым пускаць слова на вецер. Цікаўнасць высакародная, калі вучыцца слухаць не менш, чым спрачацца.',
			symbolism:
				'Падцягнуты юнак з развеянымі на ветры валасамі стаіць на няроўным узгорку, узняўшы меч абедзвюма рукамі пад шпаркімі воблакамі і чарадой птушак.',
		},
		en: {
			name: 'Page of Swords',
			epithet: 'Keen Scout Upon the Windswept Crest',
			keywords: ['inquiry', 'alertness', 'candor'],
			upright:
				'Nimble curiosity gathers fresh intelligence, asks pointed questions, and spots subtle patterns while the air crackles with new ideas. Study, research, lively debate, and vigilant observation thrive under this brisk wind.',
			reversed:
				'Quick wit outruns tact, slipping into defensive snark, rumor-chasing, or all-talk analysis that never touches ground. Sharp perception needs verification before swinging its blade.',
			counsel:
				'Stay observant and double-check your premises before speaking sharp conclusions aloud. An agile mind grows wise by listening twice for every thrust.',
			symbolism:
				'Hair and tunic whipped by brisk wind on uneven ground, an alert youth raises a bare sword in both hands beneath scudding clouds and a distant flock of birds.',
		},
	},
	'swords-12-knight': {
		ru: {
			name: 'Рыцарь Мечей',
			epithet: 'Стремительный натиск бесстрашной мысли',
			keywords: ['напор', 'прямота', 'скорость'],
			upright:
				'Ясная цель превращается в молниеносное действие: сомнения отброшены, и вы мчитесь навстречу задаче наперекор встречному ветру. Аркан даёт редкую силу отстоять правду, прорвать бюрократический затор и решить сложный вопрос одним смелым рывком.',
			reversed:
				'Слепой напор крушит нюансы и человеческие чувства, превращая принципиальность в фанатичную резкость или поспешный промах. Когда скакун летит быстрее рассудка, легко проскочить мимо собственной цели.',
			counsel:
				'Идите в атаку на проблему с полной решимостью, но не рубите сплеча тех, кто просто думает медленнее вас. Скорость ума хороша в союзе с великодушием.',
			symbolism:
				'Закованный в латы всадник в алом плаще мчится во весь опор на белом коне против шквального ветра, гнущего деревья, высоко занеся обнажённый меч.',
		},
		be: {
			name: 'Рыцар Мячоў',
			epithet: 'Імклівы націск бясстрашнай думкі',
			keywords: ['напор', 'прастата', 'хуткасць'],
			upright:
				'Ясная мэта ператвараецца ў маланкавае дзеянне: сумневы адкінутыя, і вы імчыце насустрач задачы насуперак сустрэчнаму ветру. Аркан дае рэдкую моц адстаяць праўду, прарваць застой і вырашыць складанае пытанне адным смелым рыўком.',
			reversed:
				'Сляпы напор нішчыць адценні і чалавечыя пачуцці, ператвараючы прынцыповасць у фанатычную рэзкасць або паспешлівую памылку. Калі скакун ляціць хутчэй за развагу, лёгка праскочыць міма ўласнай мэты.',
			counsel:
				'Ідзіце ў наступ на праблему з поўнай рашучасцю, але не сячыце з пляча тых, хто проста думае павольней за вас. Хуткасць розуму выдатная ў саюзе з велікадушнасцю.',
			symbolism:
				'Закуты ў латы вершнік у пунсовым плашчы імчыць наўскач на белым кані супраць шквальнага ветру, які гне дрэвы, высока ўзняўшы аголены меч.',
		},
		en: {
			name: 'Knight of Swords',
			epithet: 'Headlong Charge of Unflinching Conviction',
			keywords: ['decisiveness', 'momentum', 'candor'],
			upright:
				'Laser-focused conviction vaults straight into action, slicing through red tape and hesitation straight into the teeth of the wind. Championing a clear principle or executing a swift intellectual offensive succeeds through sheer velocity.',
			reversed:
				'Tunnel-visioned intensity tramples nuance and sensitivity, misfiring into abrasive dogmatism or a rash tactical blunder. Speed outrunning empathy leaves needless wreckage along the road.',
			counsel:
				'Charge decisively at the problem itself while sparing people careless collateral cuts. Let precision, not fury, steer the reins at full gallop.',
			symbolism:
				'Cloaked in flying crimson and harnesses adorned with birds and butterflies, an armored knight charges full tilt on a white steed into gale-bent trees with sword aloft.',
		},
	},
	'swords-13-queen': {
		ru: {
			name: 'Королева Мечей',
			epithet: 'Возвышенная ясность проницательного ума',
			keywords: ['проницательность', 'независимость', 'честность'],
			upright:
				'Прожитый опыт и переплавленная печаль подарили этой владычице безупречный слух на фальшь и кристальную прямоту суждений. Её меч поднят для защиты границ, но левая ладонь открыта миру: строгость здесь не от чёрствости, а от уважения к истине.',
			reversed:
				'Оборонительный холод перерастает в едкий сарказм, недоверчивое одиночество или беспощадную критику к себе и окружающим. Острый ум черствеет, когда забывает, какую живую боль когда-то защищал.',
			counsel:
				'Говорите ясно, без реверансов и лести, сохраняя внутри достоинство и человеческое уважение. Подлинная проницательность видит насквозь, но не унижает.',
			symbolism:
				'Венценосная королева в облачной мантии сидит в профиль на каменном троне с херувимом и бабочками, держа меч отвесно и протягивая открытую левую руку.',
		},
		be: {
			name: 'Каралева Мячоў',
			epithet: 'Узвышаная яснасць праніклівага розуму',
			keywords: ['праніклівасць', 'незалежнасць', 'праўдзівасць'],
			upright:
				'Пражыты досвед і пераплаўлены смутак падарылі гэтай уладарцы бездакорны слых на фальш і крыштальную прастату меркаванняў. Яе меч узняты дзеля абароны межаў, але левая далонь адкрытая свету: строгасць тут не ад чэрствасці, а ад павагі да ісціны.',
			reversed:
				'Абарончы холад перарастае ў з’едлівы сарказм, недаверлівую самоту або бязлітасную крытыку да сябе і навакольных. Востры розум чарсцвее, калі забывае, які жывы боль калісьці абараняў.',
			counsel:
				'Гаварыце ясна, без ліслівасці і вакольных намёкаў, захоўваючы ўнутры годнасць і чалавечую павагу. Сапраўдная праніклівасць бачыць навылёт, але не прыніжае.',
			symbolism:
				'Венцаносная каралева ў воблачнай мантыі сядзіць у профіль на каменным троне з херувімам і матылямі, трымаючы меч вертыкальна і працягваючы адкрытую левую далонь.',
		},
		en: {
			name: 'Queen of Swords',
			epithet: 'Sovereign Lucidity Above the Cloud Line',
			keywords: ['discernment', 'autonomy', 'candor'],
			upright:
				'Seasoned experience and transmuted sorrow endow you with an unerring ear for pretence and crystalline independence of thought. Though one hand holds an upright blade to mark firm boundaries, the other extends open in fair-minded welcome.',
			reversed:
				'Protective detachment hardens into icy cynicism, biting wit, or solitary intolerance of human imperfection. Discernment loses nobility whenever past hurt turns every threshold into a tribunal.',
			counsel:
				'State boundaries and assessments plainly without ornament or malice, keeping one hand open to genuine dialogue. Clear sight cuts away illusion while respecting dignity.',
			symbolism:
				'Seated in profile above billowing clouds on a stone throne carved with butterflies and a cherub, a crowned queen holds an upright sword and extends her open left palm.',
		},
	},
	'swords-14-king': {
		ru: {
			name: 'Король Мечей',
			epithet: 'Верховный арбитр закона и трезвого разума',
			keywords: ['объективность', 'авторитет', 'логика'],
			upright:
				'Перед вами вершина интеллектуальной дисциплины: беспристрастный взгляд, выверенная этика и умение рассудить запутанное дело по справедливости, а не по прихоти. Сейчас побеждают холодная логика, точное знание правил и верность высокому стандарту.',
			reversed:
				'Власть разума вырождается в бездушный формализм, словесное подавление слабых или лукавую подгонку правил под собственную выгоду. Закон без совести становится всего лишь хорошо отточенным принуждением.',
			counsel:
				'Поднимитесь над личными симпатиями и судите о деле по строгим фактам и долгому последствию. Высший авторитет держится на честности перед единым мерилом.',
			symbolism:
				'Строгий монарх в синей тунике и алой мантии смотрит прямо с высокого каменного трона, украшенного бабочками и полумесяцами, держа в правой руке обнажённый меч.',
		},
		be: {
			name: 'Кароль Мячоў',
			epithet: 'Вярхоўны арбітр закону і цвярозага розуму',
			keywords: ['аб’ектыўнасць', 'аўтарытэт', 'логіка'],
			upright:
				'Перад вамі вяршыня інтэлектуальнай дысцыпліны: бесстаронні погляд, вывераная этыка і ўменне рассудзіць заблытаную справу па справядлівасці, а не па прыхамаці. Цяпер перамагаюць халодная логіка, дакладнае веданне правілаў і вернасць высокаму мерылу.',
			reversed:
				'Улада розуму выраджаецца ў бяздушны фармалізм, слоўны прыціск слабейшых або хітрае падганянне правілаў пад уласную выгаду. Закон без сумлення робіцца ўсяго толькі добра навостраным прымусам.',
			counsel:
				'Уздыміцеся над асабістымі прыхільнасцямі і мяркуйце пра справу па строгіх фактах і далёкіх наступствах. Найвышэйшы аўтарытэт трымаецца на сумленнасці перад адзіным законам.',
			symbolism:
				'Строгі манарх у сіняй туніцы і пунсовай мантыі глядзіць наўпрост з высокага каменнага трона з матылямі і паўмесяцамі, трымаючы ў правай руцэ аголены меч.',
		},
		en: {
			name: 'King of Swords',
			epithet: 'Supreme Arbiter of Principle and Lucid Law',
			keywords: ['authority', 'impartiality', 'reason'],
			upright:
				'Mastery of intellect meets ethical rigor, calling for dispassionate analysis, structural clarity, and counsel grounded in principle rather than sentiment. Sound architecture of thought and fair standards carry the day.',
			reversed:
				'Rigorous logic calcifies into cold tyranny, pedantic nitpicking, or clever manipulation of rules to silence valid feeling. Intellect divorced from conscience rules an empty court.',
			counsel:
				'Weigh every claim by uniform principle and verifiable evidence, holding yourself to the steepest standard first. True authority commands trust because its measure never bends for convenience.',
			symbolism:
				'Facing squarely forward upon a high throne carved with butterflies, sylphs, and crescents, a stern king in blue and crimson holds an upright double-edged sword.',
		},
	},
	'pentacles-01-ace': {
		ru: {
			name: 'Туз Пентаклей',
			epithet: 'Золотое зерно земного благополучия',
			keywords: ['достаток', 'основание', 'воплощение'],
			upright:
				'Замысел обретает вес, плоть и надёжную почву: в руки идёт реальная возможность укрепить достаток, здоровье или долгосрочное дело. Это не мимолётный выигрыш, а добротное семя, которое при терпеливом уходе вырастет в цветущий сад.',
			reversed:
				'Шанс ускользает из-за промедления и небрежных расчётов, либо тревога о деньгах заслоняет подлинную ценность начинания. Даже самое чистое золото остаётся мёртвым металлом, пока не вложено в живой труд.',
			counsel:
				'Примите земной дар с благодарностью и сразу дайте ему конкретную форму, смету и место в расписании. Великие сады начинаются с одной вовремя возделанной гряды.',
			symbolism:
				'Сияющая длань из облака протягивает золотой пентакль над огороженным садом белых лилий, откуда зелёная тропа ведёт сквозь увитую розами арку к синим горам.',
		},
		be: {
			name: 'Туз Пентакляў',
			epithet: 'Залатое зерне зямнога дабрабыту',
			keywords: ['дастатак', 'падмурак', 'увасабленне'],
			upright:
				'Задума набывае вагу, плоць і надзейную глебу: у рукі ідзе рэальная магчымасць умацаваць дастатак, здароўе або доўгатэрміновую справу. Гэта не мімалётны выйгрыш, а дабротнае насенне, якое пры цярплівым доглядзе вырасце ў квітнеючы сад.',
			reversed:
				'Шанец выслізгвае праз марудлівасць і нядбайныя разлікі, альбо трывога пра грошы засланяе сапраўдную каштоўнасць пачынання. Нават самае чыстае золата застаецца мёртвым металам, пакуль не ўкладзена ў жывую працу.',
			counsel:
				'Прыміце зямны дар з удзячнасцю і адразу дайце яму канкрэтную форму, каштарыс і месца ў штодзённым ладзе. Вялікія сады пачынаюцца з адной своечасова ўпрацаванай грады.',
			symbolism:
				'Ззяючая правіца з воблака працягвае залаты пентакль над абгароджаным садам белых лілеяў, адкуль зялёная сцяжына вядзе праз увітую ружамі арку да сініх гораў.',
		},
		en: {
			name: 'Ace of Pentacles',
			epithet: 'Golden Seed of Tangible Flourishing',
			keywords: ['prosperity', 'foundation', 'embodiment'],
			upright:
				'Vision takes solid weight and fertile soil as a practical opportunity arrives to strengthen livelihood, craft, or physical well-being. More than fleeting luck, this is durable seed-corn ready to root into lasting abundance.',
			reversed:
				'A concrete opening slips by through hesitation or shaky groundwork, or fixation on price obscures genuine worth. Pure gold stays barren until planted in disciplined stewardship.',
			counsel:
				'Ground today’s opportunity immediately in clear numbers, physical care, and steady routine. Enduring gardens begin with one well-tended plot.',
			symbolism:
				'From a luminous cloud above a walled garden of white lilies, an open hand offers a golden pentacle before a rose-twined archway opening onto blue mountain peaks.',
		},
	},
	'pentacles-02-two': {
		ru: {
			name: 'Двойка Пентаклей',
			epithet: 'Лёгкий танец равновесия среди высоких волн',
			keywords: ['гибкость', 'баланс', 'адаптация'],
			upright:
				'Два дела, два бюджета или две жизненные роли требуют непрерывного движения, но лёгкость и чувство ритма позволяют удерживать всё на плаву. Равновесие сейчас достигается не каменной неподвижностью, а живой отзывчивостью к приливам дня.',
			reversed:
				'Жонглирование лишними обязательствами сбивает дыхание: мелкие расходы, спешка и распыление сил грозят уронить обе монеты разом. Невозможно танцевать бесконечно, если ни на что не опираться всерьёз.',
			counsel:
				'Сохраняйте игру и гибкость в переменах, но уберите из рук третий лишний груз прежде, чем устанут запястья. Ритм держится чередованием усилия и выдоха.',
			symbolism:
				'Юноша в высоком красном колпаке пританцовывает на берегу, перебрасывая два пентакля в петле бесконечности на фоне двух кораблей, взлетающих на крутых волнах.',
		},
		be: {
			name: 'Двойка Пентакляў',
			epithet: 'Лёгкі танец раўнавагі сярод высокіх хваляў',
			keywords: ['гнуткасць', 'баланс', 'прыстасаванне'],
			upright:
				'Дзве справы, два рахункі або дзве жыццёвыя ролі вымагаюць няспыннага руху, але лёгкасць і пачуццё рытму дазваляюць утрымліваць усё ў раўнавазе. Гармонія цяпер дасягаецца не каменнай нерухомасцю, а жывой спагадлівасцю да прыліваў дня.',
			reversed:
				'Жангліраванне лішнімі абавязкамі збівае дыханне: дробныя выдаткі, спешка і распыленне сілаў пагражаюць выпусціць абедзве манеты разам. Немагчыма танчыць бясконца, калі ні на што не абапірацца ўсур’ёз.',
			counsel:
				'Захоўвайце гнуткасць у пераменах, але прыбярыце з рук трэці лішні цяжар раней, чым стомяцца запясці. Рытм трымаецца чаргаваннем высілку і выдыху.',
			symbolism:
				'Юнак у высокім чырвоным каўпаку прытанцоўвае на беразе, перакідаючы два пентаклі ў пятлі бясконцасці на фоне двух караблёў на стромкіх марскіх хвалях.',
		},
		en: {
			name: 'Two of Pentacles',
			epithet: 'Nimble Cadence Amid Rolling Swells',
			keywords: ['adaptability', 'juggling', 'rhythm'],
			upright:
				'Competing duties, accounts, or schedules stay aloft through agile footwork and good-humored responsiveness rather than rigid control. Balance is a living motion today—ride the swell instead of bracing stiffly against it.',
			reversed:
				'Overcommitment frays concentration until dropped details, scattered expenses, or sheer busyness threaten to topple the whole act. Perpetual improvisation eventually demands simplified priorities.',
			counsel:
				'Move lightly with shifting demands, yet trim one nonessential obligation before fatigue slips your grip. Sustainable rhythm pairs nimble motion with honest limits.',
			symbolism:
				'Dancing lightly in a tall red cap, a youth juggles two golden pentacles looped inside an infinity ribbon while two vessels crest high sea swells behind him.',
		},
	},
	'pentacles-03-three': {
		ru: {
			name: 'Тройка Пентаклей',
			epithet: 'Согласие мастеров под сводом ремесла',
			keywords: ['мастерство', 'сотрудничество', 'ремесло'],
			upright:
				'Ваша добротная работа замечена знающими людьми, и соединение разных умений рождает постройку, которая простоит долго. Там, где замысел архитектора, опыт наставника и твёрдая рука резчика уважают друг друга, будничный труд возвышается до искусства.',
			reversed:
				'Разлад в команде, пренебрежение чертежом или желание выделиться в ущерб общему делу оставляют свод недостроенным. Посредственность начинается там, где гордыня отказывается учиться у ремесла.',
			counsel:
				'Оттачивайте детали с честностью подмастерья и охотно сверяйте чертёж с теми, кто владеет иным знанием. Истинный почёт приходит через качество камня.',
			symbolism:
				'В каменном соборе под аркой с тремя высеченными пентаклями молодой каменотёс стоит на скамье, обсуждая чертёж с монахом и знатным заказчиком.',
		},
		be: {
			name: 'Тройка Пентакляў',
			epithet: 'Згода майстроў пад скляпеннем рамяства',
			keywords: ['майстэрства', 'супраца', 'рамяство'],
			upright:
				'Ваша дабротная праца заўважаная дасведчанымі людзьмі, і спалучэнне розных уменняў і ведаў нараджае будынак, які прастаіць доўга. Там, дзе задума дойліда, досвед настаўніка і цвёрдая рука разьбяра шануюць адно аднаго, будзённая праца ўзвышаецца да мастацтва.',
			reversed:
				'Разлад у гурце, пагарда да чарцяжа або жаданне вылучыцца на шкоду супольнай справе пакідаюць скляпенне недабудаваным. Пасярэднасць пачынаецца там, дзе пыха адмаўляецца вучыцца ў рамяства.',
			counsel:
				'Адточвайце дэталі з сумленнасцю майстра і ахвотна звярайце план з тымі, хто валодае іншым веданнем. Сапраўдная пашана прыходзіць праз якасць каменя.',
			symbolism:
				'У каменным саборы пад аркай з трыма высечанымі пентаклямі малады муляр стаіць на лаве, абмяркоўваючы чарцёж з манахам і шляхетным заказчыкам.',
		},
		en: {
			name: 'Three of Pentacles',
			epithet: 'Guild Accord Beneath the Vaulted Arch',
			keywords: ['craftsmanship', 'collaboration', 'mastery'],
			upright:
				'Competent craft earns quiet respect as complementary skills unite around a shared blueprint worth building cleanly. When artisan, planner, and patron listen seriously to one another, daily labor rises into enduring architecture.',
			reversed:
				'Siloed egos, cut corners, or muddled specifications undermine promising teamwork and dull pride in workmanship. Mastery stalls whenever contributors stop learning from the guild around them.',
			counsel:
				'Bring exacting care to your corner of the arch and welcome seasoned eyes upon the plan. Excellence carved into unseen stone speaks loudest.',
			symbolism:
				'Standing on a wooden bench beneath a cathedral arch sculpted with three pentacles, a young stonemason reviews parchment plans with a monk and hooded noble.',
		},
	},
	'pentacles-04-four': {
		ru: {
			name: 'Четвёрка Пентаклей',
			epithet: 'Крепость бережливости на страже нажитого',
			keywords: ['сохранность', 'контроль', 'бережливость'],
			upright:
				'Разумная экономия, чёткие границы и защита накопленного ресурса дают прочный тыл посреди переменчивого мира. Однако следите за тонкой гранью: когда оберегаешь имущество или привычный уклад двумя руками и обеими стопами, сам становишься пленником своего сундука.',
			reversed:
				'Мёртвая хватка ослабевает, позволяя пустить средства и чувства в живой оборот — либо, напротив, прореха в бюджете напоминает о пользе трезвого учёта. Надёжность рождается из порядка, а не из страха потери.',
			counsel:
				'Укрепите фундамент и берегите свой запас, но оставьте ладони достаточно свободными, чтобы принимать новое и делиться теплом. То, что не дышит, перестаёт расти.',
			symbolism:
				'Увенчанный короной горожанин сидит на каменном кубе спиной к городским башням, прижимая один пентакль к груди, удерживая второй на темени и попирая два других стопами.',
		},
		be: {
			name: 'Чацвёрка Пентакляў',
			epithet: 'Цвярдыня ашчаднасці на варце нажытага',
			keywords: ['захаванасць', 'кантроль', 'ашчаднасць'],
			upright:
				'Разумная ашчаднасць, выразныя межы і абарона назапашанага рэсурсу даюць трывалы тыл пасярод зменлівага свету. Аднак пільнуйце тонкую мяжу: калі сціскаеш набытак або звыклы ўклад абедзвюма рукамі і ступнямі, сам робішся вязнем уласнага куфра.',
			reversed:
				'Мёртвая хватка слабее, дазваляючы пусціць сродкі і пачуцці ў жывы зварот — альбо, наадварот, пралом у разліках нагадвае пра карысць цвярозага ўліку. Надзейнасць нараджаецца з парадку, а не са страху страты.',
			counsel:
				'Умацуйце падмурак і беражыце свой запас, але пакіньце далоні дастаткова вольнымі, каб прымаць новае і дзяліцца цяплом. Тое, што не дыхае, перастае расці.',
			symbolism:
				'Увянчаны каронай месціч сядзіць на каменным кубе спінай да гарадскіх вежаў, прыціскаючы адзін пентакль да грудзей, трымаючы другі на кароне і прыціскаючы два іншыя ступнямі.',
		},
		en: {
			name: 'Four of Pentacles',
			epithet: 'Walled Bastion of Guarded Reserves',
			keywords: ['stewardship', 'security', 'restraint'],
			upright:
				'Prudent reserves, clear financial boundaries, and careful conservation provide welcome footing in uncertain weather. Yet notice the posture of total defense: clutching every coin leaves neither hand free to build, welcome, or grow.',
			reversed:
				'Tightened knuckles relax toward generous circulation and timely investment—unless impulsive leakage warns that basic order needs shoring up. Security thrives on wise management rather than anxious hoarding.',
			counsel:
				'Protect your essential foundation sensibly, then loosen fear’s grip enough for life and commerce to flow. Wealth held like armor eventually immobilizes its bearer.',
			symbolism:
				'Seated on a stone block outside city walls, a crowned figure hugs one pentacle against his chest, balances another atop his crown, and pins two beneath his boots.',
		},
	},
	'pentacles-05-five': {
		ru: {
			name: 'Пятёрка Пентаклей',
			epithet: 'Тёплый витраж за метелью нужды',
			keywords: ['испытание', 'скудость', 'взаимовыручка'],
			upright:
				'Полоса стеснённых средств, усталости или чувства выброшенности за порог испытывает душу зимним холодом. И всё же прямо над головой путников светится тёплое окно приюта: помощь ближе, чем шепчет уязвлённая гордость, и в стуже вы не совсем одни.',
			reversed:
				'Долгая зима начинает отступать: находятся посильный заработок, человеческое участие и путь к постепенному поправлению дел. Кризис отпускает быстрее, когда перестаёшь отождествлять временную нужду с собственной ценностью.',
			counsel:
				'Поднимите взгляд от заснеженной мостовой к светящемуся окну и не стыдитесь попросить или принять честную подмогу. Вместе переждать метель — уже половина спасения.',
			symbolism:
				'Двое иззябших нищих путников — один на костылях с колокольчиком, другая босиком под шалью — бредут сквозь снегопад мимо ярко освещённого витража с пятью пентаклями.',
		},
		be: {
			name: 'Пяцёрка Пентакляў',
			epithet: 'Цёплы вітраж за завірухай нястачы',
			keywords: ['выпрабаванне', 'нястача', 'узаемадапамога'],
			upright:
				'Паласа сціснутых сродкаў, стомы або пачуцця пакінутасці за парогам выпрабоўвае душу зімовым холадам. І ўсё ж проста над галовамі вандроўнікаў свеціцца цёплае акно прытулку: дапамога бліжэй, чым шэпча параненая гордасць, і ў сцюжы вы не зусім самотныя.',
			reversed:
				'Доўгая зіма пачынае адступаць: знаходзяцца пасільны заробак, чалавечая спагада і шлях да паступовага выпраўлення справаў. Крызіс адпускае хутчэй, калі перастаеш атаясамліваць часовую нястачу з уласнай вартасцю.',
			counsel:
				'Падніміце позірк ад заснежанага бруку да асветленага акна і не саромейцеся папрасіць або прыняць сумленную падмогу. Разам перачакаць мяцеліцу — ужо палова ратунку.',
			symbolism:
				'Двое прамерзлых убогіх падарожнікаў — адзін на мыліцах са званочкам, другая басанож пад хусткай — брыдуць скрозь снегапад міма яркага вітража з пяццю пентаклямі.',
		},
		en: {
			name: 'Five of Pentacles',
			epithet: 'Lit Sanctuary Window Beyond the Snowstorm',
			keywords: ['hardship', 'solidarity', 'shelter'],
			upright:
				'Lean seasons, physical strain, or the sting of exclusion test resilience against a bitter wind. Yet warmth glows directly beside the snowy path—shared loyalty endures through scarcity, and refuge stands closer than downcast pride perceives.',
			reversed:
				'Harsh winter begins to thaw as practical relief, mended livelihood, or renewed fellowship leads back inside from the cold. Scarcity loosens its hold once shame stops barring the sanctuary door.',
			counsel:
				'Look up from the drift beneath your boots toward available warmth, and let pride yield to honest mutual aid. No winter defines your permanent worth.',
			symbolism:
				'Two ragged travelers—one on crutches wearing a neck-bell, one barefoot beneath a shawl—trudge through falling snow past a glowing stained-glass window of five golden pentacles.',
		},
	},
	'pentacles-06-six': {
		ru: {
			name: 'Шестёрка Пентаклей',
			epithet: 'Ровные весы разумной щедрости',
			keywords: ['щедрость', 'взаимность', 'поддержка'],
			upright:
				'Достаток и знания приходят в здоровое движение: вам дано либо великодушно поддержать другого, либо достойно принять своевременное содействие. Весы в левой руке напоминают, что истинная благотворительность зряча, справедлива и не унижает просящего.',
			reversed:
				'Дары оказываются обёрнуты негласным долгом, расчётливым покровительством или перекосом, где один отдаёт последние силы без всякой взаимности. Проверьте, ровны ли чаши обмена в ваших союзах и договорах.',
			counsel:
				'Делитесь от избытка с чистым сердцем и принимайте помощь без самоуничижения, соблюдая честную меру на весах. Здоровый обмен возвышает обе стороны.',
			symbolism:
				'Зажиточный купец в багряном плаще держит ровные весы в левой руке и оделяет монетами двух коленопреклонённых просителей под дугой из шести пентаклей.',
		},
		be: {
			name: 'Шасцёрка Пентакляў',
			epithet: 'Роўныя шалі разумнай шчодрасці',
			keywords: ['шчодрасць', 'узаемнасць', 'падтрымка'],
			upright:
				'Дастатак і веды прыходзяць у здаровы рух: вам выпала альбо велікадушна падтрымаць іншага, альбо годна прыняць своечасовае спрыянне. Шалі ў левай руцэ нагадваюць, што сапраўдная дабрачыннасць відушчая, справядлівая і не прыніжае таго, хто просіць.',
			reversed:
				'Дары аказваюцца абгорнутымі нягучным доўгам, разліковым заступніцтвам або перакосам, дзе адзін аддае апошнія сілы без усялякай узаемнасці. Праверце, ці роўныя чашы абмену ў вашых хаўрусах і пагадненнях.',
			counsel:
				'Дзяліцеся ад лішку з чыстым сэрцам і прымайце дапамогу без самапрыніжэння, трымаючы сумленную меру на шалях. Здаровы абмен узвышае абодва бакі.',
			symbolism:
				'Заможны купец у барвовым плашчы трымае роўныя шалі ў левай руцэ і надзяляе манетамі двух укленчаных прасіцеляў пад дугой з шасці пентакляў.',
		},
		en: {
			name: 'Six of Pentacles',
			epithet: 'Level Scales of Discerning Generosity',
			keywords: ['reciprocity', 'patronage', 'fairness'],
			upright:
				'Resources, mentorship, and practical backing circulate cleanly, placing you either in a position to uplift others or to receive timely support with grace. Held alongside level scales, wise generosity honors dignity as carefully as need.',
			reversed:
				'Strings attached to favors, lopsided obligation, or careless over-giving tilt mutual respect into quiet dependency or resentment. Examine whether every exchange at your table balances fairly.',
			counsel:
				'Give with discerning measure where surplus allows, and accept fair help without surrendering self-respect. Clean reciprocity strengthens the whole commonwealth.',
			symbolism:
				'A crimson-cloaked merchant holds balanced scales in his left hand while dropping coins from his right to two kneeling figures beneath six suspended pentacles.',
		},
	},
	'pentacles-07-seven': {
		ru: {
			name: 'Семёрка Пентаклей',
			epithet: 'Вдумчивая передышка у зреющей лозы',
			keywords: ['терпение', 'оценка', 'вызревание'],
			upright:
				'Немало пота уже вложено в землю, первые всходы наливаются силой, и наступает тихий час опереться на мотыгу и оценить будущий урожай. Земные плоды не терпят понукания: сейчас важнее не удваивать суету, а проверить, туда ли направлены ваши долгие усилия.',
			reversed:
				'Раздражённое нетерпение подбивает выкопать семена раньше срока, либо силы годами уходят в бесплодную грядку по инерции. Трезвая ревизия спасёт сезон лучше слепого упрямства.',
			counsel:
				'Остановитесь на полчаса, подсчитайте реальные плоды своего труда и подрежьте сухие ветви. Долгое дело вознаграждает тех, кто уважает ритм созревания.',
			symbolism:
				'Молодой садовник задумчиво опирается подбородком на рукоять мотыги, разглядывая густой зелёный куст с шестью золотыми пентаклями и седьмым у своих ног.',
		},
		be: {
			name: 'Сямёрка Пентакляў',
			epithet: 'Удумлівая перадышка ля спеючай лазы',
			keywords: ['цярплівасць', 'ацэнка', 'выспяванне'],
			upright:
				'Нямала поту ўжо ўкладзена ў зямлю, першыя ўсходы наліваюцца сілай, і надыходзіць ціхая гадзіна абаперціся на матыку ды ацаніць будучы ўраджай. Зямны плён не трывае пагону: цяпер важней не падвойваць мітусню, а праверыць, ці туды скіраваныя вашыя доўгія высілкі.',
			reversed:
				'Раздражнёная нецярплівасць падбівае выкапаць насенне раней за тэрмін, альбо сілы гадамі сыходзяць у бясплодную граду па звычцы. Цвярозы перагляд уратуе сезон лепей за сляпую ўпартасць.',
			counsel:
				'Спыніцеся на паўгадзіны, падлічыце рэальны плён сваёй працы і падрэжце сухое галлё. Доўгая справа ўзнагароджвае тых, хто шануе рытм выспявання.',
			symbolism:
				'Малады садавод у задуменні абапіраецца падбародкам на тронак матыкі, разглядаючы густы зялёны куст з шасцю залатымі пентаклямі і сёмым ля сваіх ног.',
		},
		en: {
			name: 'Seven of Pentacles',
			epithet: 'Measured Pause Beside the Ripening Vine',
			keywords: ['patience', 'assessment', 'cultivation'],
			upright:
				'Substantial labor has already gone into the soil, calling for an unhurried pause to lean on your hoe and weigh long-term yield. Worthwhile enterprises ripen on seasonal time; calm stocktaking serves growth far better than frantic prodding.',
			reversed:
				'Restless impatience quits just shy of harvest, or sunk-cost inertia keeps watering an unprofitable plot without honest review. Prune what drains the rootstock so viable branches can mature.',
			counsel:
				'Step back to audit where sustained effort truly bears fruit, adjusting your tending without rushing natural seasons. Patience paired with discernment brings the harvest home.',
			symbolism:
				'Resting his chin atop both hands on a wooden hoe, a young cultivator gazes thoughtfully at lush foliage bearing six pentacles while a seventh lies near his foot.',
		},
	},
	'pentacles-08-eight': {
		ru: {
			name: 'Восьмёрка Пентаклей',
			epithet: 'Тихое усердие чеканщика у верстака',
			keywords: ['усердие', 'выучка', 'точность'],
			upright:
				'Секрет успеха сейчас прост и благороден: спокойная сосредоточенность, ежедневная шлифовка навыка и любовь к безупречной детали. Отдалившись от городского шума к своему верстаку, вы превращаете скромное повторение в подлинное мастерство.',
			reversed:
				'Механическая рутина без искры смысла превращает труд в конвейер, либо вязкий перфекционизм не даёт выпустить готовую работу в свет. Проверьте, служит ли ваше старание живому росту или стало способом спрятаться от больших перемен.',
			counsel:
				'Посвятите этот день одному конкретному делу с полной внимательностью рук и ума. Великое ремесло складывается из тысяч честных ударов резца.',
			symbolism:
				'Мастер за деревянным верстаком вдали от городского замка сосредоточенно чеканит золотой пентакль молотком и зубилом рядом с шестью готовыми дисками на столбе и одним у ног.',
		},
		be: {
			name: 'Васьмёрка Пентакляў',
			epithet: 'Ціхая руплівасць чаканшчыка ля варштата',
			keywords: ['руплівасць', 'навука', 'дакладнасць'],
			upright:
				'Сакрэт поспеху цяпер просты і высакародны: спакойная засяроджанасць, штодзённае шліфаванне навыку і любоў да бездакорнай дэталі. Аддаліўшыся ад гарадскога гоману да свайго варштата, вы ператвараеце сціплае паўтарэнне ў сапраўднае майстэрства.',
			reversed:
				'Механічная будзённасць без іскры сэнсу ператварае працу ў нуду, альбо глейкі перфекцыянізм не дае выпусціць гатовую работу ў свет. Праверце, ці служыць ваша стараннасць жывому росту, ці стала спосабам схавацца ад вялікіх крокаў.',
			counsel:
				'Прысвяціце гэты дзень адной канкрэтнай справе з поўнай уважлівасцю рук і розуму. Вялікае рамяство складаецца з тысячаў сумленных удараў разца.',
			symbolism:
				'Майстар за драўляным варштатам удалечыні ад гарадскога замка засяроджана чаканіць залаты пентакль малатком і разцом побач з шасцю гатовымі дыскамі на слупе і адным унізе.',
		},
		en: {
			name: 'Eight of Pentacles',
			epithet: 'Quiet Diligence at the Engraver’s Bench',
			keywords: ['diligence', 'apprenticeship', 'precision'],
			upright:
				'Progress flows from absorbed, unglamorous devotion to craft—refining technique stroke by stroke away from crowd applause. Dedicated practice transforms modest daily repetition into unmistakable calibre.',
			reversed:
				'Soulless drudgery, sloppy shortcuts, or anxious perfectionism stalls finishing and drains joy from honest work. Reconnect your chisel to clear purpose rather than polishing one coin forever.',
			counsel:
				'Set distractions outside the workshop and give one worthy task your undivided care today. Mastery is built quietly, one clean engraving stroke at a time.',
			symbolism:
				'Seated at a wooden workbench outside a distant walled town, an artisan taps hammer to chisel on a golden pentacle beside six finished coins hung vertically and one resting below.',
		},
	},
	'pentacles-09-nine': {
		ru: {
			name: 'Девятка Пентаклей',
			epithet: 'Спелый виноградник заслуженной независимости',
			keywords: ['самодостаточность', 'изобилие', 'благородство'],
			upright:
				'Годы дисциплины и верности своему делу расцветают спокойным достатком, утончённым вкусом и редкой роскошью принадлежать самому себе. Сокол на перчатке укрощён: ваши инстинкты и ресурсы послушны зрелой воле, позволяя наслаждаться тишиной собственного сада.',
			reversed:
				'Внешний блеск покупается ценой переутомления или одиночества за высокой оградой, либо зависимость от чужого одобрения мешает почувствовать опору в себе. Истинное благополучие не нуждается в ярмарке тщеславия.',
			counsel:
				'Насладитесь плодами собственного труда без спешки и чувства вины, сохраняя бережную меру и внутреннюю свободу. Достоинство расцветает там, где человек дружен со своим уединением.',
			symbolism:
				'Дама в расшитом золотом одеянии неспешно гуляет среди спелых виноградных лоз и девяти пентаклей, держа на руке в перчатке сокола в клобучке, а у подола ползёт улитка.',
		},
		be: {
			name: 'Дзявятка Пентакляў',
			epithet: 'Спелы вінаграднік заслужанай незалежнасці',
			keywords: ['самадастатковасць', 'дастатак', 'вытанчанасць'],
			upright:
				'Гады дысцыпліны і вернасці сваёй справе расцвітаюць спакойным дабрабытам, вытанчаным густам і рэдкай раскошай належаць самому сабе. Сокал на пальчатцы прыручаны: вашыя інстынкты і рэсурсы паслухмяныя спелай волі, дазваляючы цешыцца цішынёй уласнага саду.',
			reversed:
				'Вонкавы бляск купляецца коштам пераўтомы або самоты за высокай агароджай, альбо залежнасць ад чужой ухвалы замінае адчуць апору ў сабе. Сапраўдны дабрабыт не вымагае кірмашу пыхі.',
			counsel:
				'Пацешцеся плёнам уласнай працы без паспеху і пачуцця віны, захоўваючы ашчадную меру і ўнутраную свабоду. Годнасць расцвітае там, дзе чалавек у згодзе са сваёй цішынёй.',
			symbolism:
				'Пані ў гафтаваным золатам убранні няспешна шпацыруе сярод спелых вінаградных лозаў і дзевяці пентакляў, трымаючы на пальчатцы сокала ў клабучку, а ля падола паўзе слімак.',
		},
		en: {
			name: 'Nine of Pentacles',
			epithet: 'Sunlit Vineyard of Earned Self-Sufficiency',
			keywords: ['self-reliance', 'refinement', 'abundance'],
			upright:
				'Disciplined cultivation ripens into gracious autonomy, material comfort, and the quiet luxury of enjoying your own company inside a thriving garden. Like the hooded falcon poised on her glove, instinct and appetite now serve composed self-command.',
			reversed:
				'Polished appearances mask overwork, financial overstretch, or gilded isolation behind high garden walls. True affluence rests on inward sovereignty rather than curated display.',
			counsel:
				'Savor the harvest your own hands cultivated at an unhurried pace, honoring quality over noise. Self-possession is the richest estate you can inhabit.',
			symbolism:
				'Strolling through a sunlit vineyard heavy with grapes and nine golden pentacles, a richly robed woman carries a hooded falcon on her gloved wrist near a small garden snail.',
		},
	},
	'pentacles-10-ten': {
		ru: {
			name: 'Десятка Пентаклей',
			epithet: 'Каменная арка рода и долговечного наследия',
			keywords: ['наследие', 'укоренённость', 'преемственность'],
			upright:
				'Труд выходит за рамки одной биографии, складываясь в прочный дом, семейную опору, добрую традицию или дело, способное пережить смену сезонов. Под этой аркой соединяются опыт старших, зрелая сила настоящего и защищённое будущее следующих поколений.',
			reversed:
				'Споры вокруг общего имущества, трещины в семейных устоях или ставка на недолговечную выгоду испытывают прочность фундамента. Наследие сохраняется живым лишь тогда, когда традиции не душат живых людей.',
			counsel:
				'Стройте с расчётом на долгие годы и подумайте, какой порядок, дом или ремесло вы оставите тем, кто придёт следом. Самое прочное богатство — то, которое объединяет поколения.',
			symbolism:
				'Под сводчатой аркой с родовыми гербами седой патриарх в узорчатой мантии гладит двух белых псов рядом с супружеской четой и ребёнком под десятью пентаклями Древа Жизни.',
		},
		be: {
			name: 'Дзясятка Пентакляў',
			epithet: 'Каменная арка роду і даўгавечнай спадчыны',
			keywords: ['спадчына', 'укаранёнасць', 'пераемнасць'],
			upright:
				'Праца выходзіць за межы аднаго лёсу, складаючыся ў трывалы дом, сямейную апору, добрую традыцыю або справу, здольную перажыць змену эпохаў. Пад гэтай аркай паядноўваюцца досвед старэйшых, спелая моц сучаснасці і абароненая будучыня наступных пакаленняў.',
			reversed:
				'Спрэчкі вакол супольнай маёмасці, расколіны ў сямейным ладзе або стаўка на кароткую выгаду выпрабоўваюць трываласць падмурка. Спадчына застаецца жывой толькі тады, калі звычаі не душаць жывых людзей.',
			counsel:
				'Будуйце з разлікам на доўгія гады і падумайце, які лад, дом або рамяство вы пакінеце тым, хто прыйдзе следам. Самае трывалае багацце — тое, якое яднае пакаленні.',
			symbolism:
				'Пад скляпеністай аркай з радавымі гербамі сівы патрыярх ва ўзорыстай мантыі гладзіць двух белых сабак побач з мужам, жонкай і дзіцем пад дзесяццю пентаклямі Дрэва Жыцця.',
		},
		en: {
			name: 'Ten of Pentacles',
			epithet: 'Ancestral Archway of Enduring Legacy',
			keywords: ['legacy', 'continuity', 'stewardship'],
			upright:
				'Effort matures beyond personal gain into lasting structure—shared prosperity, family shelter, institutional roots, or craft worthy of passing onward. Past wisdom, present labor, and future promise meet beneath one sheltering stone arch.',
			reversed:
				'Friction over shared resources, brittle family expectations, or short-sighted speculation strains long-term stability. True heritage adapts with affection rather than binding heirs to joyless duty.',
			counsel:
				'Make decisions that will still read wisely years hence, tending both material durability and human kinship. What is built to outlast vanity shelters many.',
			symbolism:
				'Beneath an emblazoned stone archway, a white-haired elder in embroidered robes pets two white hounds beside a conversing couple and child, ten pentacles arrayed like the Tree of Life.',
		},
	},
	'pentacles-11-page': {
		ru: {
			name: 'Паж Пентаклей',
			epithet: 'Прилежный ученик живой земной науки',
			keywords: ['ученичество', 'основательность', 'начинание'],
			upright:
				'Перед вами серьёзный и бережный задел: новый учебный курс, первые шаги в профессии или трезвый план, к которому вы относитесь с искренним уважением. Паж не гонится за быстрым блеском — он внимательно взвешивает на ладонях реальный шанс и готов расти шаг за шагом.',
			reversed:
				'Благие планы вязнут в прокрастинации и рассеянности, либо страх несовершенства мешает взяться за практическое дело. Мечта о будущем саде бесплодна, пока руки не коснулись вспаханной земли.',
			counsel:
				'Выберите один полезный навык или реальный проект и заложите сегодня его первый аккуратный кирпич. Прилежание ученика открывает двери, недоступные торопливым гениям.',
			symbolism:
				'Сосредоточенный юноша в зелёной тунике и красном головном уборе стоит среди цветущего луга у вспаханных полей и рощи, бережно подняв золотой пентакль на ладонях.',
		},
		be: {
			name: 'Паж Пентакляў',
			epithet: 'Старанны вучань жывой зямной навукі',
			keywords: ['вучнёўства', 'грунтоўнасць', 'пачынанне'],
			upright:
				'Перад вамі сур’ёзны і ашчадны задзел: новы навучальны шлях, першыя крокі ў прафесіі або цвярозы план, да якога вы ставіцеся са шчырай павагай. Паж не гоніцца за хуткім бляскам — ён уважліва ўзважвае на далонях рэальны шанец і гатовы расці крок за крокам.',
			reversed:
				'Добрыя намеры гразнуць у адкладанні і рассеянасці, альбо страх недасканаласці замінае ўзяцца за практычную справу. Мара пра будучы сад бясплодная, пакуль рукі не крануліся ўзаранай раллі.',
			counsel:
				'Абярыце адзін карысны навык або рэальны праект і пакладзіце сёння яго першую акуратную цагліну. Стараннасць вучня адчыняе дзверы, недаступныя паспешлівым летуценнікам.',
			symbolism:
				'Засяроджаны юнак у зялёнай туніцы і чырвоным галаўным уборы стаіць сярод кветкавай сенажаці каля ўзараных палёў і гаю, ашчадна ўзняўшы залаты пентакль на далонях.',
		},
		en: {
			name: 'Page of Pentacles',
			epithet: 'Earnest Apprentice of Practical Craft',
			keywords: ['study', 'grounding', 'prospect'],
			upright:
				'Focused curiosity meets tangible ambition through new study, sound budgeting, or the careful launch of a long-horizon craft. Rather than chasing flash, you hold raw potential respectfully at eye level and commit to learning its laws.',
			reversed:
				'Promising plans stall in distraction, missed fundamentals, or reluctance to begin modestly at the ground floor. Daydreams gain traction only when translated into scheduled practice.',
			counsel:
				'Treat your emerging skill or venture as serious apprenticeship and complete one concrete foundational step today. Steady studentship compounds faster than restless brilliance.',
			symbolism:
				'Amid a flowering meadow bordered by plowed furrows, dark trees, and distant peaks, a green-clad youth in a red cap holds one golden pentacle aloft on open palms.',
		},
	},
	'pentacles-12-knight': {
		ru: {
			name: 'Рыцарь Пентаклей',
			epithet: 'Непоколебимый страж борозды и данного слова',
			keywords: ['надёжность', 'методичность', 'выносливость'],
			upright:
				'Пусть другие скачут наперегонки с ветром — этот всадник побеждает выдержкой, верностью расписанию и безупречной надёжностью в каждом обещании. Медленный, основательный труд по вспаханному полю принесёт плод, на который можно опереться в любую непогоду.',
			reversed:
				'Добросовестность застывает в упрямом консерватизме, скучной колее и страхе перед любым обновлением метода. Верность борозде не должна превращать пахаря в каменное изваяние посреди весны.',
			counsel:
				'Продолжайте начатое в ровном, неостановимом темпе и доведите до ума каждую мелочь, не забывая иногда поднимать взгляд к горизонту. Надёжность — тихая корона земных дел.',
			symbolism:
				'Рыцарь в латах с дубовой ветвью на шлеме неподвижно сидит на могучем вороном тяжеловозе над свежевспаханными бороздами, спокойно держа золотой пентакль.',
		},
		be: {
			name: 'Рыцар Пентакляў',
			epithet: 'Непахісны вартавы баразны і дадзенага слова',
			keywords: ['надзейнасць', 'паступальнасць', 'вынослівасць'],
			upright:
				'Няхай іншыя імчаць навыперадкі з ветрам — гэты вершнік перамагае вытрымкай, вернасцю раскладу і бездакорнай надзейнасцю ў кожным абяцанні. Павольная, грунтоўная праца па ўзараным полі дасць плён, на які можна абаперціся ў любую непагадзь.',
			reversed:
				'Сумленнасць застывае ва ўпартым кансерватызме, нуднай каляіне і страху перад любым абнаўленнем спосабу дзеяння. Вернасць баразне не павінна ператвараць аратая ў каменны слуп пасярод вясны.',
			counsel:
				'Працягвайце пачатае ў роўным, няўхільным тэмпе і давядзіце да ладу кожную дробязь, не забываючы часам падымаць позірк да небакраю. Надзейнасць — ціхая карона зямных справаў.',
			symbolism:
				'Рыцар у латах з дубовай галінкай на шаломе нерухома сядзіць на магутным вараным цяжкавозе над свежаўзаранай раллёй, спакойна трымаючы залаты пентакль.',
		},
		en: {
			name: 'Knight of Pentacles',
			epithet: 'Steadfast Warden of Furrow and Sworn Word',
			keywords: ['reliability', 'method', 'perseverance'],
			upright:
				'Unshowy stamina, methodical routine, and unbreakable follow-through carry complex undertakings cleanly across the finish line. While flashier riders tire, steady stewardship plows every furrow thoroughly before advancing.',
			reversed:
				'Dependability calcifies into stubborn routine, risk-averse stagnation, or workaholic plodding reluctant to adapt a worn-out process. Steadiness stays alive only when open to seasonal renewal.',
			counsel:
				'Keep faith with disciplined daily execution and honor every commitment to the letter, leaving room for fresh air along the furrow. Quiet dependability outlasts every spectacle.',
			symbolism:
				'Astride a motionless black draft warhorse trimmed with oak leaves above freshly plowed fields, an armored knight gazes steadily ahead with a golden pentacle in hand.',
		},
	},
	'pentacles-13-queen': {
		ru: {
			name: 'Королева Пентаклей',
			epithet: 'Хранительница цветущего сада и тёплого хлеба',
			keywords: ['забота', 'плодородие', 'практичность'],
			upright:
				'Земная мудрость соединяет деловую хватку с живым сердечным теплом, превращая любое пространство вокруг в ухоженный, гостеприимный дом. Эта карта благословляет заботу о теле, щедрый стол, разумное ведение хозяйства и спокойную уверенность в завтрашнем дне.',
			reversed:
				'Хлопоты о всех вокруг оставляют саму хозяйку без сил и отдыха, либо тревога за бытовой комфорт сужает взгляд на жизнь. Нельзя накормить сад, если забываешь поливать собственные корни.',
			counsel:
				'Позаботьтесь о простых телесных основах — сне, еде, порядке в доме и счетах — с нежностью, а не из чувства долга. Укоренённое тепло исцеляет надёжнее громких речей.',
			symbolism:
				'Под сводом цветущих алых роз королева сидит на каменном троне с резными плодами и головами овнов, бережно держа на коленях пентакль рядом с выбежавшим зайцем.',
		},
		be: {
			name: 'Каралева Пентакляў',
			epithet: 'Захавальніца квітнеючага саду і цёплага хлеба',
			keywords: ['клопат', 'урадлівасць', 'практычнасць'],
			upright:
				'Зямная мудрасць спалучае дзелавую кемлівасць з жывым сардэчным цяплом, ператвараючы любую прастору навокал у дагледжаны, гасцінны дом. Гэтая карта бласлаўляе клопат пра цела, шчодры стол, разумнае гаспадаранне і спакойную ўпэўненасць у заўтрашнім дні.',
			reversed:
				'Клопат пра ўсіх навокал пакідае саму гаспадыню без сілаў і адпачынку, альбо трывога за побытавы дастатак звужае погляд на жыццё. Нельга накарміць сад, калі забываеш паліваць уласнае карэнне.',
			counsel:
				'Паклапаціцеся пра простыя цялесныя асновы — сон, ежу, лад у доме і рахунках — з пяшчотай, а не з прымусу. Укаранёнае цяпло лечыць надзейней за гучныя прамовы.',
			symbolism:
				'Пад шатамі квітнеючых пунсовых ружаў каралева сядзіць на каменным троне з разьбянымі пладамі і галовамі бараноў, ашчадна трымаючы пентакль побач з зайцам унізе.',
		},
		en: {
			name: 'Queen of Pentacles',
			epithet: 'Keeper of Blooming Arbor and Generous Hearth',
			keywords: ['nurture', 'abundance', 'practicality'],
			upright:
				'Warmhearted hospitality pairs effortlessly with shrewd practical sense, turning raw resources into thriving shelter, wholesome craft, and unhurried comfort. Grounded care for body, home, and community makes everyone nearby feel quietly secure.',
			reversed:
				'Overextended caregiving neglects your own replenishment, or anxious preoccupation with material upkeep crowds out spontaneity. Even the richest garden requires seasons of tending the gardener first.',
			counsel:
				'Nourish physical basics—rest, honest food, orderly accounts, and living greenery—with affectionate steadiness. Practical tenderness anchors peace in uncertain times.',
			symbolism:
				'Enthroned beneath a bower of red roses upon stone carved with fruit, cherubs, and ram heads, a serene queen cradles a golden pentacle as a brown hare darts below.',
		},
	},
	'pentacles-14-king': {
		ru: {
			name: 'Король Пентаклей',
			epithet: 'Владыка зрелого изобилия и незыблемой опоры',
			keywords: ['благосостояние', 'основательность', 'покровительство'],
			upright:
				'Многолетний труд, трезвый расчёт и уважение к материи увенчались прочным достатком и способностью быть надёжной опорой для целого круга людей. Под мантией с виноградными гроздьями виден латный сапог: этот хозяин умеет и выращивать сады, и защищать возведённые стены.',
			reversed:
				'Уверенность хозяина перерождается в тяжёлое собственничество, культ выгоды или упрямое нежелание менять устаревшие порядки. Богатство теряет благородство, когда начинает измерять людей одной лишь ценой.',
			counsel:
				'Распоряжайтесь временем, талантом и казной как мудрый устроитель, умножая общее благо, а не только личный сундук. Истинная состоятельность спокойна, щедра и держит слово.',
			symbolism:
				'Увенчанный короной монарх в мантии с вышитыми виноградными лозами восседает перед стенами замка на троне с головами быков, держа скипетр и золотой пентакль.',
		},
		be: {
			name: 'Кароль Пентакляў',
			epithet: 'Уладар спелага дастатку і непарушнай апоры',
			keywords: ['дабрабыт', 'грунтоўнасць', 'заступніцтва'],
			upright:
				'Шматгадовая праца, цвярозы разлік і павага да матэрыі ўвянчаліся трывалым дастаткам і здольнасцю быць надзейнай апорай для цэлага кола людзей. Пад мантыяй з вінаграднымі гронкамі відаць латны бот: гэты гаспадар умее і вырошчваць сады, і бараніць узведзеныя муры.',
			reversed:
				'Упэўненасць гаспадара перараджаецца ў цяжкае ўласніцтва, культ выгады або ўпартае нежаданне мяняць састарэлыя парадкі. Багацце траціць высакароднасць, калі пачынае мераць людзей адной толькі цаной.',
			counsel:
				'Распараджайцеся часам, талентам і скарбам як мудры гаспадар, памнажаючы супольнае дабро, а не толькі ўласны куфар. Сапраўдная заможнасць спакойная, шчодрая і трымае слова.',
			symbolism:
				'Увянчаны каронай манарх у мантыі з гафтаванымі вінаграднымі лозамі сядзіць перад мурамі замка на троне з галовамі быкоў, трымаючы скіпетр і залаты пентакль.',
		},
		en: {
			name: 'King of Pentacles',
			epithet: 'Sovereign of Seasoned Stewardship and Stronghold',
			keywords: ['enterprise', 'prosperity', 'stability'],
			upright:
				'Patient enterprise and sound judgment culminate in durable abundance, seasoned leadership, and the quiet power to sponsor lasting works. Armored beneath grapevine robes, he knows both how to cultivate flourishing estates and how to safeguard them.',
			reversed:
				'Material command turns heavy-handed through possessive control, status obsession, or entrenched resistance to overdue innovation. Prosperity forfeits stature whenever everything living is weighed purely as coin.',
			counsel:
				'Steward resources, institutions, and talent with long-sighted generosity so everything under your care grows sturdier. True wealth rests serene, accountable, and fruitful.',
			symbolism:
				'Before castle battlements upon a dark throne carved with bull heads, a king in grapevine-embroidered robes holds a scepter and rests a golden pentacle on his knee, an armored greave visible below.',
		},
	},
};
