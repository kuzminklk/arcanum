import type {Locale} from '@/i18n/routing';
import type {CardLocaleContent} from './types';

export const MAJOR_LOCALES: Record<string, Record<Locale, CardLocaleContent>> = {
	'00-the-fool': {
		ru: {
			name: 'Шут',
			epithet: 'Нулевой шаг над бездной',
			keywords: ['первоначало', 'доверие', 'свобода'],
			upright:
				'Душа стоит на пороге чистого опыта, где неведение оказывается не слабостью, а святой незамутнённостью взгляда. Этот аркан зовёт шагнуть за пределы привычных карт и довериться живому дыханию пути прежде, чем рассудок выстроит стены из оговорок.',
			reversed:
				'Беспечность оборачивается бегством от ответственности, либо страх перед первым шагом сковывает живой порыв у самого края. Присмотритесь, не путаете ли вы внутреннюю свободу с отказом взрослеть и нести вес собственного выбора.',
			counsel:
				'Оставьте лишнюю поклажу у порога и позвольте удивлению вести вас точнее расчёта. Путь раскроется лишь под стопой того, кто решился шагнуть.',
			symbolism:
				'Юноша с белой розой непорочного намерения и лёгким узелком на посохе замер у солнечного обрыва, пока белый пёс инстинкта прыгает у его ног на фоне снежных вершин духа.',
		},
		be: {
			name: 'Блазан',
			epithet: 'Нулявы крок над безданню',
			keywords: ['першапачатак', 'давер', 'свабода'],
			upright:
				'Душа стаіць на парозе чыстага досведу, дзе няведанне аказваецца не слабасцю, а святой незамутнёнасцю позірку. Аркан кліча ступіць за межы звыклых мапаў і даверыцца жывому дыханню шляху раней, чым розум узвядзе муры засцярог.',
			reversed:
				'Бесклапотнасць паварочваецца ўцёкамі ад адказнасці, альбо страх перад першым крокам скоўвае жывы парыў ля самага краю. Прыгледзьцеся, ці не блытаеце вы ўнутраную свабоду з адмовай сталець і трымаць вагу ўласнага выбару.',
			counsel:
				'Пакіньце лішні клунак ля парога і дазвольце здзіўленню весці вас дакладней за разлік. Сцежка адкрыецца толькі пад ступнёй таго, хто наважыўся ісці.',
			symbolism:
				'Юнак з белай ружай чыстага намеру і лёгкім вузельчыкам на кіі спыніўся каля сонечнай кручы, пакуль белы сабака інстынкту скача ля ягоных ног на фоне снежных вяршыняў духу.',
		},
		en: {
			name: 'The Fool',
			epithet: 'Zero Step Above the Precipice',
			keywords: ['beginnings', 'trust', 'unboundedness'],
			upright:
				'The psyche stands at the threshold of unconditioned experience, where not-knowing becomes sacred clarity rather than folly. This Arcanum invites you to step past familiar maps and trust the living cadence of the road before caution builds a prison of pretexts.',
			reversed:
				'Recklessness masquerades as liberation, or else dread of looking foolish freezes a vital impulse right at the brink. Ask yourself whether you are fleeing consequence in the name of freedom, or starving a genuine beginning out of fear.',
			counsel:
				'Set down the baggage of rehearsal and let wonder outrun calculation. The path reveals its footing only after your heel leaves known stone.',
			symbolism:
				'A youth in embroidered brocade stands poised at a sunlit cliff holding a white rose of untainted intent and a light knapsack on his wand, accompanied by a leaping white dog beneath snow-clad peaks.',
		},
	},
	'01-the-magician': {
		ru: {
			name: 'Маг',
			epithet: 'Проводник небесного огня в форму',
			keywords: ['воля', 'мастерство', 'воплощение'],
			upright:
				'Замысел обретает плоть, когда собранное внимание соединяет высокую идею с ремеслом земного действия. Все четыре стихии уже лежат на вашем столе — недостаёт лишь единого жеста воли, чтобы рассеянные возможности стали делом.',
			reversed:
				'Дар убеждения и тонкий ум рискуют выродиться в ловкую иллюзию, самообман или распыление сил между десятком незавершённых начинаний. Воля теряет проводящую силу, когда служит тщеславию вместо подлинного созидания.',
			counsel:
				'Назовите свою цель вслух и соберите инструменты в одной точке. Сегодня мастерство рождается не из ожидания вдохновения, а из точного, осознанного жеста.',
			symbolism:
				'Под парящей лемнискатой бесконечности Маг воздевает жезл к небу и указывает перстом на землю перед алтарём с четырьмя мастями, опоясанный змеем-уроборосом среди алых роз и белых лилий.',
		},
		be: {
			name: 'Маг',
			epithet: 'Праваднік нябеснага агню ў форму',
			keywords: ['воля', 'майстэрства', 'увасабленне'],
			upright:
				'Задума набывае плоць, калі сабраная ўвага спалучае высокую ідэю з рамяством зямнога дзеяння. Усе чатыры стыхіі ўжо ляжаць на вашым стале — бракуе толькі адзінага жэсту волі, каб рассеяныя магчымасці сталі справай.',
			reversed:
				'Дар пераканання і востры розум рызыкуюць вырадзіцца ў спрытную ілюзію, самападман або распыленне сіл паміж дзясяткам незавершаных пачынанняў. Воля страчвае праводную моц, калі служыць пысе замест сапраўднага стварэння.',
			counsel:
				'Назавіце сваю мэту ўголас і збярыце прылады ў адным пункце. Сёння майстэрства нараджаецца не з чакання натхнення, а з дакладнага, свядомага руху.',
			symbolism:
				'Пад лунаючай лемніскатай бясконцасці Маг уздымае жэзл да неба і паказвае пальцам на зямлю перад алтаром з чатырма масцямі, падпяразаны змеем-ураборасам сярод пунсовых ружаў і белых лілеяў.',
		},
		en: {
			name: 'The Magician',
			epithet: 'Conduit of Celestial Fire into Form',
			keywords: ['agency', 'craft', 'manifestation'],
			upright:
				'Vision takes on substance the moment focused attention binds a higher idea to disciplined earthly craft. All four elemental instruments already rest upon your table, awaiting the single deliberate act of will that turns potential into work.',
			reversed:
				'Brilliance and persuasion risk curdling into sleight of hand, self-deception, or scattered effort across half-built schemes. Willpower loses its current whenever it serves vanity rather than honest creation.',
			counsel:
				'Name your intention plainly and gather your tools to a single point. Mastery today belongs not to wishful waiting, but to lucid execution.',
			symbolism:
				'Crowned by a hovering lemniscate and belted with an ouroboros serpent, the Magician raises a double-ended wand heavenward and points downward before an altar bearing wand, cup, sword, and pentacle amid roses and lilies.',
		},
	},
	'02-the-high-priestess': {
		ru: {
			name: 'Верховная Жрица',
			epithet: 'Хранительница завесы и ночного знания',
			keywords: ['интуиция', 'тайна', 'безмолвие'],
			upright:
				'За дневным шумом доводов звучит тихий, безошибочный голос глубинной памяти, который нельзя поторопить или выпытать силой. Истина сейчас созревает в полумраке созерцания — читайте между строк, доверяйте снам и паузам.',
			reversed:
				'Внутренний слух заглушён тревожной суетой, поверхностными суждениями или страхом заглянуть в собственные скрытые мотивы. Тайна, вынесенная на площадь раньше срока, теряет свою целительную глубину.',
			counsel:
				'Воздержитесь от поспешных признаний и дайте воде отстояться до прозрачности. То, что вы ищете вовне, уже начертано в свитке вашей тишины.',
			symbolism:
				'Между чёрной колонной Боаз и белой Яхин восседает Жрица в рогатой короне Исиды со свитком TORA на коленях и лунным серпом у стоп перед завесой, расшитой гранатами и пальмами.',
		},
		be: {
			name: 'Вярхоўная Жрыца',
			epithet: 'Захавальніца заслоны і начнога ведання',
			keywords: ['інтуіцыя', 'таямніца', 'бязмоўе'],
			upright:
				'За дзённым гоманам довадаў гучыць ціхі, беспамылковы голас глыбіннай памяці, які немагчыма прыспешыць або выпытаць сілай. Ісціна цяпер выспявае ў паўзмроку сузірання — чытайце паміж радкоў, давярайце снам і паўзам.',
			reversed:
				'Унутраны слых заглушаны трывожнай мітуснёй, павярхоўнымі меркаваннямі або страхам зазірнуць ва ўласныя схаваныя матывы. Таямніца, вынесеная на плошчу раней за свой час, губляе гаючую глыбіню.',
			counsel:
				'Устрымайцеся ад паспешлівых прызнанняў і дайце вадзе адстаяцца да празрыстасці. Тое, што вы шукаеце звонку, ужо напісана ў скрутку вашай цішыні.',
			symbolism:
				'Паміж чорнай калонай Бааз і белай Яхін сядзіць Жрыца ў рагатай кароне Ісіды са скруткам TORA на каленях і месяцовым сярпом ля ступняў перад заслонай, гафтаванай гранатамі і пальмамі.',
		},
		en: {
			name: 'The High Priestess',
			epithet: 'Keeper of the Veil and Nocturnal Gnosis',
			keywords: ['intuition', 'mystery', 'stillness'],
			upright:
				'Beneath the clatter of daylight arguments speaks an unerring inner tide that cannot be hurried or pried open by force. Truth is ripening in contemplative shadow; read what lingers unspoken in dreams, thresholds, and pauses.',
			reversed:
				'Inner hearing grows muffled beneath anxious chatter, shallow certainty, or reluctance to face what you already sense beneath the surface. Secrets dragged prematurely into harsh light lose their restorative power.',
			counsel:
				'Withhold premature declarations and allow troubled waters to settle until clear. What you hunt in outer noise is already inscribed upon the scroll of your own silence.',
			symbolism:
				'Enthroned between the black pillar Boaz and white pillar Jachin before a pomegranate-patterned veil, she wears Isis’s lunar crown, cradles the half-veiled scroll TORA, and rests her foot beside a crescent moon.',
		},
	},
	'03-the-empress': {
		ru: {
			name: 'Императрица',
			epithet: 'Живое лоно цветущей земли',
			keywords: ['изобилие', 'чувственность', 'созидание'],
			upright:
				'Жизнь щедро отвечает там, где о мире заботятся с терпеливым теплом, телесной радостью и доверием к естественному росту. Творческий замысел, союз или дом наполняются соком зрелости, требуя не жёсткого надзора, а бережного взращивания.',
			reversed:
				'Созидательный поток мелеет от истощения, забытой заботы о собственном теле или удушающей опеки над чужой судьбой. Бесплодие замыслов часто сигнализирует лишь о том, что почве необходим покой под паром.',
			counsel:
				'Вернитесь в чувства — прикоснитесь к живой материи, накормите тело красотой и дайте росткам время набрать силу. Щедрость к себе сегодня не прихоть, а корень будущего урожая.',
			symbolism:
				'Увенчанная двенадцатью звёздами владычица в одеянии с гранатами возлежит на подушках со щитом Венеры среди спелой пшеницы, леса и живого водопада.',
		},
		be: {
			name: 'Імператрыца',
			epithet: 'Жывое ўлонне квітнеючай зямлі',
			keywords: ['дастатак', 'пачуццёвасць', 'стварэнне'],
			upright:
				'Жыццё шчодра адказвае там, дзе пра свет клапоцяцца з цярплівым цяплом, цялеснай радасцю і даверам да натуральнага росту. Творчая задума, саюз ці дом наліваюцца сокам спеласці, патрабуючы не цвёрдага нагляду, а беражлівага вырошчвання.',
			reversed:
				'Стваральны паток мялее ад знясілення, забытага клопату пра ўласнае цела або задушлівай апекі над чужым лёсам. Бясплоднасць задумаў часта сведчыць толькі пра тое, што глебе патрэбны спакой.',
			counsel:
				'Вярніцеся да пачуццяў — дакраніцеся да жывой матэрыі, насыцьце цела прыгажосцю і дайце парасткам час набраць моц. Шчодрасць да сябе сёння не прыхамаць, а корань будучага ўраджаю.',
			symbolism:
				'Увянчаная дванаццаццю зоркамі ўладарка ў шатах з гранатамі спачывае на падушках са шчытом Венеры сярод спелай пшаніцы, лесу і жывога вадаспаду.',
		},
		en: {
			name: 'The Empress',
			epithet: 'Living Matrix of the Flowering Earth',
			keywords: ['abundance', 'embodiment', 'nurture'],
			upright:
				'Life answers lavishly wherever you tend the world with patient warmth, sensory delight, and respect for organic seasons. A creative work, bond, or household swells toward ripeness, asking for cultivation rather than coercion.',
			reversed:
				'The generative current runs thin through burnout, neglect of the body, or smothering over-care that leaves others no room to breathe. Creative barrenness is rarely final; more often the soil simply pleads to lie fallow and recover.',
			counsel:
				'Come back to your senses—touch living earth, feed your body beauty, and allow young shoots their unhurried season. Kindness toward your own vitality is the taproot of every harvest ahead.',
			symbolism:
				'Crowned with twelve stars and gowned in pomegranates, the Empress reclines amid ripening grain and a forest waterfall beside a heart-shaped shield inscribed with the glyph of Venus.',
		},
	},
	'04-the-emperor': {
		ru: {
			name: 'Император',
			epithet: 'Каменный свод закона и опоры',
			keywords: ['порядок', 'авторитет', 'границы'],
			upright:
				'Зрелая власть начинается с умения установить ясные границы и удержать форму посреди первозданного хаоса. Сейчас востребованы трезвая архитектура решений, верность слову и способность стать надёжным хребтом для общего дела.',
			reversed:
				'Твёрдость каменеет в деспотизме и страхе утратить контроль, либо, напротив, внутренний трон пустует из-за безволия и размытых правил. Там, где дисциплина лишается великодушия, крепость превращается в осаждённую тюрьму.',
			counsel:
				'Наведите строгий порядок в том малом царстве, за которое отвечаете лично. Подлинный суверенитет не нуждается в крике — его узнают по спокойной устойчивости границ.',
			symbolism:
				'Облачённый в латы правитель восседает на каменном троне с четырьмя бараньими головами Овна на фоне суровых багровых скал, сжимая египетский анкх жизни и золотую державу.',
		},
		be: {
			name: 'Імператар',
			epithet: 'Каменнае скляпенне закону і апоры',
			keywords: ['парадак', 'аўтарытэт', 'межы'],
			upright:
				'Спелая ўлада пачынаецца з умення вызначыць ясныя межы і ўтрымаць форму пасярод першароднага хаосу. Цяпер запатрабаваныя цвярозая архітэктура рашэнняў, вернасць слову і здольнасць стаць надзейным хрыбтом для супольнай справы.',
			reversed:
				'Цвёрдасць камянее ў дэспатызме і страху страціць кантроль, альбо, наадварот, унутраны трон пустуе праз бязволле і размытыя правілы. Там, дзе дысцыпліна пазбаўленая велікадушнасці, цвярдыня ператвараецца ў абложаную вязніцу.',
			counsel:
				'Навядзіце строгі лад у тым малым валадарстве, за якое адказваеце асабіста. Сапраўдны суверэнітэт не патрабуе крыку — яго пазнаюць па спакойнай устойлівасці межаў.',
			symbolism:
				'Апрануты ў латы валадар сядзіць на каменным троне з чатырма барановымі галовамі Авена на фоне суровых барвовых скалаў, трымаючы егіпецкі анкх жыцця і залатую дзяржаву.',
		},
		en: {
			name: 'The Emperor',
			epithet: 'Stone Vault of Order and Sovereignty',
			keywords: ['structure', 'authority', 'boundaries'],
			upright:
				'Mature sovereignty begins with drawing clean boundaries and holding enduring form amid unruly weather. The hour calls for sober architecture, kept promises, and the steadiness to serve as load-bearing stone for what matters.',
			reversed:
				'Firmness calcifies into brittle tyranny driven by fear of losing control, or else the inner throne stands vacant through abdication and blurred rules. Without magnanimity, even the strongest citadel turns into a prison.',
			counsel:
				'Establish calm, unmistakable order within the realm directly entrusted to your hands. True authority never blusters; it is felt in the quiet integrity of its borders.',
			symbolism:
				'An armored monarch sits upon a stark stone throne carved with four ram’s heads of Aries before barren red crags, holding the Egyptian ankh scepter in one hand and a golden orb in the other.',
		},
	},
	'05-the-hierophant': {
		ru: {
			name: 'Иерофант',
			epithet: 'Ключник живого предания и смысла',
			keywords: ['традиция', 'наставничество', 'обет'],
			upright:
				'Вы прикасаетесь к проверенному веками знанию, где личный поиск находит опору в школе, этическом каноне или мудром наставнике. Ритуал и преемственность здесь не оковы, а мост, передающий священный огонь из поколения в поколение.',
			reversed:
				'Слепая догма подменяет живой дух буквой устава, либо назрел честный выход из тесных рамок чужого одобрения. Проверьте, служит ли выбранное правило вашей совести — или лишь усыпляет страх думать самостоятельно.',
			counsel:
				'Учитесь у мастеров прошлого с почтением, но не отдавайте никому ключей от собственной совести. Истинный канон возвышает человека, а не отменяет его голос.',
			symbolism:
				'Понтифик в тройной тиаре благословляет двух коленопреклонённых послушников между серыми каменными столпами, держа папский тройной крест над скрещёнными ключами небес и земли.',
		},
		be: {
			name: 'Іерафант',
			epithet: 'Ключнік жывога падання і сэнсу',
			keywords: ['традыцыя', 'настаўніцтва', 'зарок'],
			upright:
				'Вы дакранаецеся да праверанага вякамі ведання, дзе асабісты пошук знаходзіць апору ў школе, этычным каноне ці мудрым настаўніку. Рытуал і пераемнасць тут не кайданы, а мост, што перадае святы агонь з пакалення ў пакаленне.',
			reversed:
				'Сляпая догма падмяняе жывы дух літарай статута, альбо наспеў сумленны выхад з цесных межаў чужой ухвалы. Праверце, ці служыць абранае правіла вашаму сумленню — ці толькі ўсыпляе страх думаць самастойна.',
			counsel:
				'Вучыцеся ў майстроў мінулага з пашанай, але не аддавайце нікому ключоў ад уласнага сумлення. Сапраўдны канон узвышае чалавека, а не касавае ягоны голас.',
			symbolism:
				'Пантыфік у патройнай тыяры бласлаўляе двух паслушнікаў, што схілілі калені паміж шэрымі каменнымі слупамі, трымаючы патройны крыж над скрыжаванымі ключамі неба і зямлі.',
		},
		en: {
			name: 'The Hierophant',
			epithet: 'Key-Bearer of Living Lineage and Vow',
			keywords: ['tradition', 'counsel', 'covenant'],
			upright:
				'Your path intersects a time-tested lineage where solitary inquiry gains depth through craft, ethical canon, or a seasoned mentor. Ritual and tradition act here not as chains, but as vessels carrying sacred fire intact across centuries.',
			reversed:
				'Hollow orthodoxy threatens to suffocate living spirit beneath dead rules, or else an outgrown creed calls for courageous dissent. Examine whether a doctrine truly serves conscience or merely spares you the labor of thinking alone.',
			counsel:
				'Honor the masters who laid the stones before you, yet surrender the keys of conscience to no institution. Worthy tradition enlarges the soul rather than silencing it.',
			symbolism:
				'Seated between twin stone pillars in a triple crown, the Hierophant raises his hand in esoteric blessing above crossed keys and two kneeling acolytes robed in roses and lilies.',
		},
	},
	'06-the-lovers': {
		ru: {
			name: 'Влюблённые',
			epithet: 'Союз противоположностей и испытание выбором',
			keywords: ['созвучие', 'выбор', 'цельность'],
			upright:
				'Подлинная близость рождается там, где встреча с Другим становится зеркалом вашей собственной предельной честности. Аркан требует не полумер, а сердечного согласия с выбранным путём — будь то любовь, призвание или нравственный союз.',
			reversed:
				'Внутренний раскол между желанием и долгом порождает двойственность, невысказанные обиды или соблазн переложить выбор на чужие плечи. Несогласие с собой неизбежно отзывается трещиной во взаимном доверии.',
			counsel:
				'Выбирайте то, чему сможете сказать полное «да» без тайного запасного выхода. Только неделимое сердце способно и любить глубоко, и строить надолго.',
			symbolism:
				'Под благословляющим из облаков архангелом Рафаилом и полуденным солнцем Ева стоит у плодоносного Древа Познания со змеем, а Адам — у пылающего двенадцатью огнями Древа Жизни.',
		},
		be: {
			name: 'Закаханыя',
			epithet: 'Саюз супрацьлегласцяў і выпрабаванне выбарам',
			keywords: ['суладдзе', 'выбар', 'цэльнасць'],
			upright:
				'Сапраўдная блізкасць нараджаецца там, дзе сустрэча з Іншым становіцца люстэркам вашай уласнай гранічнай шчырасці. Аркан патрабуе не паўмераў, а сардэчнай згоды з абраным шляхам — няхай гэта каханне, пакліканне ці маральны саюз.',
			reversed:
				'Унутраны раскол паміж жаданнем і абавязкам спараджае дваістасць, нявыказаныя крыўды або спакусу перакласці выбар на чужыя плечы. Нязгода з сабой непазбежна адгукаецца расколінай ва ўзаемным даверы.',
			counsel:
				'Абірайце тое, чаму здолееце сказаць поўнае «так» без таемнага запаснога выхаду. Толькі непадзельнае сэрца здольнае і кахаць глыбока, і будаваць надоўга.',
			symbolism:
				'Пад арханёлам Рафаілам, які бласлаўляе з аблокаў, і паўдзённым сонцам Ева стаіць ля пладаноснага Дрэва Пазнання са змеем, а Адам — ля палымнеючага дванаццаццю агнямі Дрэва Жыцця.',
		},
		en: {
			name: 'The Lovers',
			epithet: 'Alchemical Union and the Sovereign Choice',
			keywords: ['alignment', 'devotion', 'choice'],
			upright:
				'True intimacy awakens when meeting another person becomes a mirror demanding your utmost ethical honesty. This Arcanum calls for undivided commitment—whether to a beloved, a vocation, or a value you refuse to betray.',
			reversed:
				'An inner split between desire and conscience breeds ambivalence, half-kept vows, or the temptation to let circumstance choose in your stead. Disharmony within the self swiftly echoes as fracture between partners.',
			counsel:
				'Commit to the path you can endorse with an unreserved yes and no secret escape hatch. Only an undivided heart can love deeply or build enduringly.',
			symbolism:
				'Beneath the radiant sun and purple-winged Archangel Raphael rising from the clouds, Eve stands beside the serpent-wrapped Tree of Knowledge while Adam stands before the twelve-flamed Tree of Life, a mountain rising between them.',
		},
	},
	'07-the-chariot': {
		ru: {
			name: 'Колесница',
			epithet: 'Укрощённые полярности на пути триумфа',
			keywords: ['устремление', 'самообладание', 'победа'],
			upright:
				'Противоречивые импульсы души наконец запряжены в одну упряжку и движут вас вперёд с неостановимой ясностью. Победа здесь завоёвывается не грубым нажимом, а внутренней центровкой возничего, удерживающего противоположности силой духа.',
			reversed:
				'Повозка несётся вразнос от слепого честолюбия или вязнет на месте, потому что светлый и тёмный сфинксы тянут в разные стороны. Гонка ради чужих рукоплесканий уводит далеко от подлинного назначения.',
			counsel:
				'Не пытайтесь уничтожить свои противоречия — станьте осью, которая превращает их напряжение в тягу. Управляйте курсом не вожжами страха, а ясностью цели.',
			symbolism:
				'Возничий в звёздном венце и доспехах с лунными наплечниками стоит под звёздным балдахином за крылатым солнечным щитом, без поводьев направляя чёрного и белого сфинксов.',
		},
		be: {
			name: 'Калясніца',
			epithet: 'Утаймаваныя палярнасці на шляху трыумфу',
			keywords: ['устрамленне', 'самавалоданне', 'перамога'],
			upright:
				'Супярэчлівыя імпульсы душы нарэшце запрэжаныя ў адзін воз і рухаюць вас наперад з нястрымнай яснасцю. Перамога тут здабываецца не грубым націскам, а ўнутранай сабранасцю возніка, які ўтрымлівае супрацьлегласці моцай духу.',
			reversed:
				'Калясніца імчыць наўскасяк ад сляпога славалюбства або гразне на месцы, бо светлы і цёмны сфінксы цягнуць у розныя бакі. Пагоня дзеля чужых воплескаў заводзіць далёка ад сапраўднага прызначэння.',
			counsel:
				'Не спрабуйце знішчыць свае супярэчнасці — станьце воссю, якая ператварае іхняе напружанне ў рух. Кіруйце курсам не лейцамі страху, а яснасцю мэты.',
			symbolism:
				'Вознік у зорным вянцы і даспехах з месяцовымі наплечнікамі стаіць пад зорным балдахінам за крылатым сонечным шчытом, без павадоў скіроўваючы чорнага і белага сфінксаў.',
		},
		en: {
			name: 'The Chariot',
			epithet: 'Opposing Forces Yoked Toward Triumph',
			keywords: ['momentum', 'mastery', 'direction'],
			upright:
				'Conflicting drives within the psyche are finally harnessed into a single vector, carrying you forward with decisive momentum. Triumph here stems not from brute force, but from the charioteer’s poised alignment holding dual instincts to one horizon.',
			reversed:
				'Ambition careens out of control or stalls entirely as opposing motives pull the axle apart. Speed without an inward compass only hurries you further from any victory worth keeping.',
			counsel:
				'Do not seek to abolish your inner tensions; become the calm axis that converts their friction into forward thrust. Steer by clarity of purpose rather than tighter reins.',
			symbolism:
				'Beneath a star-strewn canopy and behind a winged solar crest, an armored charioteer wearing lunar shoulder-plates guides black and white sphinxes without reins before a walled city.',
		},
	},
	'08-strength': {
		ru: {
			name: 'Сила',
			epithet: 'Кроткое величие укрощённого пламени',
			keywords: ['мужество', 'сострадание', 'стойкость'],
			upright:
				'Истинная мощь не ломает зверя через колено, а смотрит в глаза гневу, страху и страсти с бесстрашной нежностью. Вы обладаете запасом тихой внутренней выдержки, перед которой отступает любая грубая буря.',
			reversed:
				'Усталость духа рождает либо вспышки необузданной ярости, либо горькое сомнение в собственном достоинстве и праве стоять прямо. Попытка стыдиться своей живой природы лишь лишает вас её горячей жизненной энергии.',
			counsel:
				'Прикоснитесь к тому, что пугает или злит вас, без оружия и осуждения. Ласковая твёрдость сегодня сильнее любого железного клинка.',
			symbolism:
				'Дева в белом одеянии, опоясанная цветами и увенчанная знаком бесконечности, спокойно и бережно смыкает ладони на пасти золотого льва под ясным небом.',
		},
		be: {
			name: 'Сіла',
			epithet: 'Лагоднае велічча ўтаймаванага полымя',
			keywords: ['мужнасць', 'спачуванне', 'стойкасць'],
			upright:
				'Сапраўдная моц не ламае звера гвалтам, а глядзіць у вочы гневу, страху і жарсці з бясстрашнай пяшчотай. Вы валодаеце запасам ціхай унутранай вытрымкі, перад якой адступае любая грубая навальніца.',
			reversed:
				'Стома духу нараджае альбо выбухі нястрымнай лютасці, альбо горкі сумнеў ва ўласнай годнасці і праве стаяць проста. Спроба саромецца сваёй жывой прыроды толькі пазбаўляе вас яе гарачай жыццёвай энергіі.',
			counsel:
				'Дакраніцеся да таго, што палохае ці злуе вас, без зброі і асуджэння. Лагодная цвёрдасць сёння мацнейшая за любое жалезнае лязо.',
			symbolism:
				'Дзева ў белым адзенні, увітая кветкамі і ўвянчаная знакам бясконцасці, спакойна і беражліва туліць далоні да пашчы залатога льва пад ясным небам.',
		},
		en: {
			name: 'Strength',
			epithet: 'Gentle Sovereignty Over Untamed Fire',
			keywords: ['fortitude', 'compassion', 'composure'],
			upright:
				'Authentic power never crushes the beast inside; it meets raw anger, desire, and dread with fearless tenderness until instinct becomes an ally. You possess a quiet reservoir of moral stamina before which bluster naturally yields.',
			reversed:
				'Exhaustion tips either into unbridled reactivity or into gnawing self-doubt that forgets its own quiet mettle. Shaming your fierce instincts only starves you of the lifeblood they were meant to lend.',
			counsel:
				'Meet whatever snarls within or before you with open hands rather than armor. Patient gentleness carries an authority today that iron force cannot imitate.',
			symbolism:
				'Garlanded in blossoms and crowned by a floating lemniscate, a white-robed woman serenely closes the jaws of a golden lion beneath an open sky and distant blue peak.',
		},
	},
	'09-the-hermit': {
		ru: {
			name: 'Отшельник',
			epithet: 'Лампада одинокого восхождения к истине',
			keywords: ['уединение', 'мудрость', 'самопознание'],
			upright:
				'Наступает благословенный час отойти от ярмарки чужих мнений, чтобы на горной высоте услышать мерный шаг собственной души. Свет вашего фонаря освещает лишь один уступ вперёд, но этого довольно для честного пути.',
			reversed:
				'Целительное уединение рискует перерасти в горделивое затворничество и холодную отчуждённость, либо шум толпы выбирается как бегство от встречи с собой. Мудрость черствеет, когда навсегда запирает дверь перед живым миром.',
			counsel:
				'Подарите себе вечер тишины без оправданий и чужих советов. Малый огонь выстраданного опыта надёжнее тысячи заёмных прожекторов.',
			symbolism:
				'Старец в сером плаще стоит на заснеженном ночном пике, опираясь на страннический посох и высоко поднимая фонарь, внутри которого сияет шестиконечная звезда печати Соломона.',
		},
		be: {
			name: 'Пустэльнік',
			epithet: 'Лампада самотнага ўзыходжання да ісціны',
			keywords: ['адасабленне', 'мудрасць', 'самапазнанне'],
			upright:
				'Надыходзіць блаславёны час адысці ад кірмашу чужых меркаванняў, каб на горнай вышыні пачуць мерны крок уласнай душы. Святло вашага ліхтара асвятляе толькі адзін выступ наперад, але гэтага дастаткова для сумленнага шляху.',
			reversed:
				'Гаючае адасабленне рызыкуе перарасці ў ганарлівае затворніцтва і халодную адчужанасць, альбо тлум натоўпу абіраецца як уцёкі ад сустрэчы з сабой. Мудрасць чарсцвее, калі назаўсёды замыкае дзверы перад жывым светам.',
			counsel:
				'Падарыце сабе вечар цішыні без апраўданняў і чужых парадаў. Малы агеньчык выпакутаванага досведу надзейнейшы за тысячу пазычаных пражэктараў.',
			symbolism:
				'Стары ў шэрым плашчы стаіць на заснежанай начной вяршыні, абапіраючыся на вандроўніцкі кій і высока ўздымаючы ліхтар, унутры якога ззяе шасціканцовая зорка пячаткі Саламона.',
		},
		en: {
			name: 'The Hermit',
			epithet: 'Lantern of Solitary Ascent Toward Truth',
			keywords: ['solitude', 'discernment', 'pilgrimage'],
			upright:
				'A season arrives to step back from the marketplace of borrowed opinions so the soul may hear its own unhurried footfall on high ground. Your lantern illuminates only the next stone ledge, yet that modest gleam suffices for an honest climb.',
			reversed:
				'Restorative solitude hardens into bitter exile and aloofness, or else frantic sociability is used to drown out a necessary reckoning within. Wisdom turns brittle when it bolts the door forever against human warmth.',
			counsel:
				'Claim a quiet vigil apart from noise and unsolicited counsel. One small flame of lived discernment outshines a thousand borrowed floodlights.',
			symbolism:
				'Cloaked in grey atop an icy nocturnal summit, an elder leans upon a pilgrim’s staff and holds aloft a six-pointed star glowing inside a brass lantern.',
		},
	},
	'10-wheel-of-fortune': {
		ru: {
			name: 'Колесо Фортуны',
			epithet: 'Неподвижная ось в круговороте времён',
			keywords: ['поворот', 'цикличность', 'судьба'],
			upright:
				'Большие часы судьбы приходят в движение, принося непредвиденный поворот, счастливое совпадение и смену жизненного сезона. Мудрый не цепляется за обод взлётов и падений, а ищет тихую ступицу в самом центре перемен.',
			reversed:
				'Полоса задержек и повторяющихся уроков указывает на то, что вы спорите с неизбежной сменой цикла или снова наступаете на старый узел привычек. Даже спад колеса работает на вас, если перестать плыть против течения времени.',
			counsel:
				'Примите перемену ветра с достоинством морехода и ищите центр тяжести внутри, а не во внешнем везении. То, что кажется случайностью, часто является созревшим ответом мира.',
			symbolism:
				'На золотом колесе с буквами TARO и YHVH восходит Анубис, нисходит змей Тифон и восседает сфинкс с мечом, а в облаках четыре крылатых стража стихий читают раскрытые книги.',
		},
		be: {
			name: 'Кола Фартуны',
			epithet: 'Нерухомая вось у кругазвароце часоў',
			keywords: ['паварот', 'цыклічнасць', 'лёс'],
			upright:
				'Вялікі гадзіннік лёсу прыходзіць у рух, прыносячы непрадбачаны паварот, шчаслівае супадзенне і змену жыццёвай пары. Мудры не чапляецца за вобад узлётаў і падзенняў, а шукае ціхую ступіцу ў самым цэнтры пераменаў.',
			reversed:
				'Паласа затрымак і паўторных урокаў сведчыць, што вы спрачаецеся з непазбежнай зменай цыкла або зноў наступаеце на стары вузел звычак. Нават спад кола працуе на вас, калі перастаць плыць супраць плыні часу.',
			counsel:
				'Прыміце змену ветру з годнасцю мараплаўца і шукайце цэнтр цяжару ўнутры, а не ў вонкавай удачы. Тое, што здаецца выпадковасцю, часта ёсць саспелым адказам свету.',
			symbolism:
				'На залатым коле з літарамі TARO і YHVH узыходзіць Анубіс, сыходзіць змей Тыфон і сядзіць сфінкс з мячом, а ў аблоках чатыры крылатыя вартаўнікі стыхіяў чытаюць разгорнутыя кнігі.',
		},
		en: {
			name: 'Wheel of Fortune',
			epithet: 'Still Hub Within the Turning Ages',
			keywords: ['turning', 'cycles', 'providence'],
			upright:
				'The great machinery of circumstance shifts gear, ushering in an unforeseen turning point, synchronicity, and a new season of fate. Wisdom clings neither to the rim’s ascent nor dreads its descent, resting instead at the calm hub of change.',
			reversed:
				'Headwinds and recurring patterns suggest resistance to an overdue turn of the season—or an old habit replaying its familiar loop. Even a downward arc serves growth once you stop wrestling the rhythm of time.',
			counsel:
				'Greet the shifting wind like a seasoned navigator and anchor your poise at the hub rather than the rim. What wears the mask of chance is often ripened destiny arriving on schedule.',
			symbolism:
				'Inscribed with TARO, YHVH, and alchemical glyphs, a golden wheel turns with rising Anubis, descending serpent Typhon, and a sword-bearing sphinx while four winged creatures read books in the clouds.',
		},
	},
	'11-justice': {
		ru: {
			name: 'Справедливость',
			epithet: 'Беспристрастные весы причины и плода',
			keywords: ['равновесие', 'истина', 'ответственность'],
			upright:
				'Наступает момент прозрачной ясности, когда каждое прошлое решение возвращается точным и соразмерным эхом. Если намерения чисты, а факты названы своими именами, закон равновесия встаёт на вашу сторону без лицеприятия.',
			reversed:
				'Перекос чаш выдаёт предвзятость, попытку оправдать нечестный компромисс или, напротив, беспощадный самосуд без права на милость. Искажённая правда требует не новых оправданий, а спокойного выравнивания счёта.',
			counsel:
				'Взвесьте факты без гнева и лести, отделив подлинное от удобного. Поступите сегодня так, чтобы завтра вам не пришлось прятать взгляд от собственного зеркала.',
			symbolism:
				'Судья в алой мантии восседает между каменными колоннами перед пурпурной завесой, держа в правой руке обоюдоострый меч разума, а в левой — уравновешенные золотые весы.',
		},
		be: {
			name: 'Справядлівасць',
			epithet: 'Бесстароннія шалі прычыны і плёну',
			keywords: ['раўнавага', 'праўда', 'адказнасць'],
			upright:
				'Надыходзіць момант празрыстай яснасці, калі кожнае мінулае рашэнне вяртаецца дакладным і суразмерным рэхам. Калі намеры чыстыя, а факты названыя сваімі імёнамі, закон раўнавагі стае на ваш бок без прадузятасці.',
			reversed:
				'Перакос шаляў выдае неаб’ектыўнасць, спробу апраўдаць няшчыры кампраміс або, наадварот, бязлітасны самасуд без права на міласць. Скажоная праўда патрабуе не новых апраўданняў, а спакойнага выраўноўвання рахунку.',
			counsel:
				'Узважце факты без гневу і ліслівасці, аддзяліўшы сапраўднае ад зручнага. Зрабіце сёння так, каб заўтра вам не давялося хаваць позірк ад уласнага люстэрка.',
			symbolism:
				'Суддзя ў пунсовай мантыі сядзіць паміж каменнымі калонамі перад пурпуровай заслонай, трымаючы ў правай руцэ двусечны меч розуму, а ў левай — збалансаваныя залатыя шалі.',
		},
		en: {
			name: 'Justice',
			epithet: 'Unblinking Scales of Cause and Harvest',
			keywords: ['equilibrium', 'candor', 'accountability'],
			upright:
				'A lucid reckoning arrives in which past deeds and present choices return their exact, unembellished echo. Where dealings are transparent and words match facts, the law of balance settles decisively in your favor.',
			reversed:
				'Tilted scales expose bias, quiet rationalization of an unfair bargain, or else merciless self-judgment stripped of grace. Distorted accounts ask not for clever alibis, but for calm restitution.',
			counsel:
				'Weigh the evidence without flattery or heat, separating what is true from what is merely convenient. Act today in a manner you would gladly sign beneath clear daylight.',
			symbolism:
				'Seated squarely between pillars before a purple veil, a crimson-robed figure holds an upright double-edged sword in the right hand and level golden scales in the left.',
		},
	},
	'12-the-hanged-man': {
		ru: {
			name: 'Повешенный',
			epithet: 'Озарение добровольной паузы',
			keywords: ['переворот', 'смирение', 'прозрение'],
			upright:
				'Когда привычный натиск бессилен, спасительным ключом становится остановка и готовность взглянуть на мир вверх ногами. Добровольная жертва спешкой или устаревшей гордыней открывает видение, недоступное суетливому уму.',
			reversed:
				'Бесплодное подвисание между «уже нет» и «ещё нет» рождает показное мученичество или упрямое сопротивление необходимой перемене взгляда. Жертва, принесённая из страха и обиды, не приносит света.',
			counsel:
				'Перестаньте дёргать запертую дверь и используйте паузу, чтобы перевернуть сам вопрос. Иногда единственный путь вперёд начинается с полного отпускания хватки.',
			symbolism:
				'Юноша спокойно подвешен за одну лодыжку к живому Т-образному древу с зелёными листьями; свободная нога сложена крестом, а вокруг безмятежного чела сияет золотой нимб.',
		},
		be: {
			name: 'Павешаны',
			epithet: 'Азарэнне добраахвотнай паўзы',
			keywords: ['пераварот', 'пакора', 'празрэнне'],
			upright:
				'Калі звыклы націск бяссільны, ратавальным ключом становіцца прыпынак і гатоўнасць паглядзець на свет дагары нагамі. Добраахвотная ахвяра паспехам ці састарэлай пыхай адкрывае бачанне, недаступнае мітусліваму розуму.',
			reversed:
				'Бясплоднае завісанне паміж «ужо не» і «яшчэ не» спараджае паказное пакутніцтва або ўпартае супраціўленне неабходнай змене погляду. Ахвяра, прынесеная са страху і крыўды, не дае святла.',
			counsel:
				'Перастаньце тузаць замкнёныя дзверы і скарыстайце паўзу, каб перавярнуць само пытанне. Часам адзіны шлях наперад пачынаецца з поўнага адпускання хваткі.',
			symbolism:
				'Юнак спакойна падвешаны за адну шчыкалатку да жывога Т-падобнага дрэва з зялёным лісцем; вольная нага складзеная крыжам, а вакол ціхамірнага чала ззяе залаты німб.',
		},
		en: {
			name: 'The Hanged Man',
			epithet: 'Illumination of the Willing Suspension',
			keywords: ['surrender', 'inversion', 'insight'],
			upright:
				'When forceful striving hits an impasse, wisdom lies in halting altogether and letting the world invert before your eyes. By willingly releasing urgency or outworn pride, you win a luminous perspective invisible to haste.',
			reversed:
				'Stagnant limbo breeds performative martyrdom or futile struggling against a pause that refuses to be rushed. Sacrifice offered begrudgingly yields resentment rather than revelation.',
			counsel:
				'Stop rattling the bolted gate and use this stillness to turn the entire riddle upside down. Often the sole passage forward opens the instant you unclench your grip.',
			symbolism:
				'Suspended calmly by one ankle from a living, leaf-sprouting tau cross, a youth folds his free leg into a figure four while a radiant nimbus halos his serene brow.',
		},
	},
	'13-death': {
		ru: {
			name: 'Смерть',
			epithet: 'Жатва отжившего перед рассветом',
			keywords: ['преображение', 'завершение', 'обновление'],
			upright:
				'Необратимо уходит форма, исчерпавшая своё живое дыхание, чтобы расчистить почву для подлинного перерождения. Этот аркан отсекает шелуху иллюзий и старых ролей с суровой милостью осени, за которой уже золотится новая заря.',
			reversed:
				'Страх расставания заставляет бальзамировать прошлое и длить то, что давно утратило пульс. Чем упорнее душа держится за опадающий лист, тем болезненнее затягивается порог неизбежного обновления.',
			counsel:
				'Поблагодарите завершённую главу и закройте её чисто, не оглядываясь с торгом. На горизонте за двумя башнями солнце не заходит — оно восходит.',
			symbolism:
				'Скелет в чёрных латах на белом коне несёт знамя с мистической белой розой мимо поверженного короля и епископа, а вдали между двумя башнями над рекой встаёт золотое солнце бессмертия.',
		},
		be: {
			name: 'Смерць',
			epithet: 'Жніво аджылага перад світаннем',
			keywords: ['перамяненне', 'завяршэнне', 'абнаўленне'],
			upright:
				'Незваротна адыходзіць форма, што вычарпала сваё жывое дыханне, каб расчысціць глебу для сапраўднага адраджэння. Гэты аркан адсякае шалупінне ілюзіяў і старых роляў з суровай міласцю восені, за якой ужо залаціцца новы світанак.',
			reversed:
				'Страх расстання прымушае бальзамаваць мінулае і доўжыць тое, што даўно страціла пульс. Чым упарцей душа трымаецца за апалы ліст, тым балючай зацягваецца парог непазбежнага абнаўлення.',
			counsel:
				'Падзякуйце завершанаму раздзелу і зачыніце яго чыста, не азіраючыся з торгам. На даляглядзе за дзвюма вежамі сонца не заходзіць — яно ўзыходзіць.',
			symbolism:
				'Шкілет у чорных латах на белым кані нясе сцяг з містычнай белай ружай паўз павержанага караля і біскупа, а ўдалечыні паміж дзвюма вежамі над ракой паўстае залатое сонца неўміручасці.',
		},
		en: {
			name: 'Death',
			epithet: 'Harvest of the Outworn Before Dawn',
			keywords: ['transformation', 'closure', 'renewal'],
			upright:
				'An exhausted vessel reaches its natural end, clearing the ground so authentic life may take root unhindered. With the austere mercy of autumn, this Arcanum strips away spent roles and husks before a clean new dawn.',
			reversed:
				'Dread of loss tempts you to embalm yesterday and cling to arrangements whose pulse has long since faded. Resisting a completed cycle merely stretches a clean threshold into lingering ache.',
			counsel:
				'Honor the chapter that has finished its work and lay it down cleanly without bargaining. Beyond the twin towers on the horizon, that golden sun is rising, not setting.',
			symbolism:
				'Mounted on a pale horse beneath a black banner emblazoned with a five-petaled white rose, an armored skeleton rides past king, bishop, maiden, and child while a golden sun rises between twin towers over a river.',
		},
	},
	'14-temperance': {
		ru: {
			name: 'Умеренность',
			epithet: 'Алхимия меры и золотого синтеза',
			keywords: ['гармония', 'исцеление', 'синтез'],
			upright:
				'Две прежде непримиримые стихии соединяются в третьем, более тонком сплаве благодаря терпению и безупречному чувству меры. Исцеление происходит не рывком, а тихим переливанием опыта, где ни одна капля не проливается напрасно.',
			reversed:
				'Маятник раскачивается между крайностями — торопливостью, излишеством или внутренним разладом конкурирующих желаний. Лекарство превращается в яд лишь тогда, когда утрачена верная пропорция.',
			counsel:
				'Ищите не бледный компромисс, а живой сплав, в котором найдётся место и огню замысла, и прохладе рассудка. Снизьте темп до ритма спокойного дыхания.',
			symbolism:
				'Крылатый ангел с треугольником в квадрате на груди стоит одной стопой в воде, а другой на камне, переливая влагу между золотыми чашами у цветущих ирисов и тропы к сияющему венцу.',
		},
		be: {
			name: 'Умеранасць',
			epithet: 'Алхімія меры і залатога сінтэзу',
			keywords: ['гармонія', 'аздараўленне', 'сінтэз'],
			upright:
				'Дзве раней непрымірымыя стыхіі спалучаюцца ў трэцім, больш тонкім сплаве дзякуючы цярпенню і бездакорнаму пачуццю меры. Аздараўленне адбываецца не рыўком, а ціхім пераліваннем досведу, дзе ніводная кропля не губляецца дарэмна.',
			reversed:
				'Ківач разгойдваецца паміж крайнасцямі — паспешлівасцю, празмернасцю або ўнутраным разладам спаборных жаданняў. Лекі робяцца атрутай толькі тады, калі страчаная дакладная прапорцыя.',
			counsel:
				'Шукайце не бледны кампраміс, а жывы сплаў, у якім знойдзецца месца і агню задумы, і прахалодзе розуму. Знізьце тэмп да рытму спакойнага дыхання.',
			symbolism:
				'Крылаты анёл з трохкутнікам у квадраце на грудзях стаіць адной ступнёй у вадзе, а другой на камені, пераліваючы вільгаць паміж залатымі чашамі каля квітнеючых касачоў і сцежкі да ззяючага вянца.',
		},
		en: {
			name: 'Temperance',
			epithet: 'Alchemy of Measure and Golden Synthesis',
			keywords: ['alchemy', 'moderation', 'healing'],
			upright:
				'Elements once at odds blend into a subtler third substance through patience and unerring proportion. Restoration unfolds not by dramatic rupture, but through steady, mindful tempering in which no drop of vitality is wasted.',
			reversed:
				'The pendulum swings toward extremes—impatience, excess, or friction between competing appetites inside one house. Even medicine turns harsh when measure is forgotten.',
			counsel:
				'Seek not a tepid compromise, but a living alloy uniting the warmth of passion with the coolness of reason. Slow your pace until it matches calm breath.',
			symbolism:
				'A winged angel bearing a triangle inside a square upon a white robe stands with one foot dipped in water and one set on stone, pouring fluid diagonally between golden chalices beside blooming irises and a crown-lit mountain trail.',
		},
	},
	'15-the-devil': {
		ru: {
			name: 'Дьявол',
			epithet: 'Мираж добровольных цепей и тени',
			keywords: ['искушение', 'зависимость', 'тень'],
			upright:
				'Аркан высвечивает привязанности, страхи и сладкие самообманы, которым вы незаметно отдали власть над собственной волей. Присмотритесь к ошейникам у подножия: петли широки, и удерживает пленников не железо, а привычка к своему плену.',
			reversed:
				'Чара наваждения даёт трещину — появляется трезвый взгляд на токсичный договор, одержимость или вытесненную тень. Освобождение уже началось, хотя шаг из знакомой клетки на свежий воздух требует мужества.',
			counsel:
				'Назовите свою зависимость или страх без прикрас и добавьте туда каплю иронии — тень теряет гипноз при свете честного взгляда. Снимите петлю, которую сами же удерживаете рукой.',
			symbolism:
				'Рогатый Бафомет с перепончатыми крыльями восседает на чёрном полукубе под перевёрнутой пентаграммой с факелом в руке над мужчиной и женщиной в свободных цепях.',
		},
		be: {
			name: 'Д’ябал',
			epithet: 'Міраж добраахвотных ланцугоў і ценю',
			keywords: ['спакуса', 'залежнасць', 'цень'],
			upright:
				'Аркан высвятляе прывязанасці, страхі і салодкія самападманы, якім вы непрыкметна аддалі ўладу над уласнай воляй. Прыгледзьцеся да нашыйнікаў ля падножжа: петлі шырокія, і трымае палонных не жалеза, а звычка да свайго палону.',
			reversed:
				'Чары маны даюць расколіну — з’яўляецца цвярозы погляд на атрутную дамову, апантанасць або выцеснены цень. Вызваленне ўжо пачалося, хаця крок са знаёмай клеткі на свежае паветра вымагае мужнасці.',
			counsel:
				'Назавіце сваю залежнасць або страх без прыўкрасаў і дадайце кроплю іроніі — цень губляе гіпноз пры святле сумленнага позірку. Здыміце пятлю, якую самі ж утрымліваеце рукой.',
			symbolism:
				'Рагаты Бафамет з перапончатымі крыламі сядзіць на чорным паўкубе пад перавернутай пентаграмай з паходняй у руцэ над мужчынам і жанчынай у свабодных ланцугах.',
		},
		en: {
			name: 'The Devil',
			epithet: 'Mirage of Loose Chains and Shadow',
			keywords: ['bondage', 'shadow', 'compulsion'],
			upright:
				'This plate exposes the cravings, bargains, and comforting illusions to which you have quietly mortgaged sovereign agency. Look closely at the collars below the pedestal: the loops hang loose, held fast by habit rather than iron.',
			reversed:
				'A glamour cracks open, bringing sober recognition of an unhealthy pact, obsession, or disowned appetite. Liberation is within reach, provided you dare step out of a familiar cage into unscripted air.',
			counsel:
				'Name your compulsion plainly without melodrama; shadow loses half its spell in candid daylight. Slip off the chain you have been mistaking for fate.',
			symbolism:
				'Under an inverted pentagram, a bat-winged horned figure perches on a black half-cube lowering a torch above a chained man and woman whose neck loops remain wide enough to lift off.',
		},
	},
	'16-the-tower': {
		ru: {
			name: 'Башня',
			epithet: 'Очистительный гром сквозь ложную твердыню',
			keywords: ['потрясение', 'прозрение', 'освобождение'],
			upright:
				'Молния реальности обрушивает постройку, возведённую на самообмане, гордыне или переросших себя компромиссах. Как бы грозно ни выглядел обвал, рушится не ваша суть, а каменная скорлупа, мешавшая дышать живому небу.',
			reversed:
				'Вы пытаетесь подпереть плечом треснувшие стены или переживаете тихий внутренний сдвиг тектонических плит без внешнего взрыва. Отложенное крушение отнимает больше сил, чем честный выход из ветхого здания.',
			counsel:
				'Не спасайте позолоченную корону старой иллюзии — спасайте живую правду среди обломков. На расчищенной скале вы впервые сможете строить без лжи в фундаменте.',
			symbolism:
				'Удар молнии сбивает золотую корону с каменной башни на утёсе; сквозь пламя и двадцать две огненные искры-йод две фигуры летят вниз с высоты горделивого замка.',
		},
		be: {
			name: 'Вежа',
			epithet: 'Ачышчальны гром скрозь фальшывую цвярдыню',
			keywords: ['узрушэнне', 'празрэнне', 'вызваленне'],
			upright:
				'Маланка рэальнасці абрынае пабудову, узведзеную на самападмане, пысе або кампрамісах, што даўно перараслі сябе. Як бы грозна ні выглядаў абвал, руйнуецца не вашая сутнасць, а каменнае шкарлупінне, якое заміналі дыхаць жывому небу.',
			reversed:
				'Вы спрабуеце падперці плячом трэснутыя муры або перажываеце ціхі ўнутраны зрух плітаў без вонкавага выбуху. Адкладзенае крушэнне адымае больш сіл, чым сумленны выхад са струхлелага будынка.',
			counsel:
				'Не ратуйце пазалочаную карону старой ілюзіі — ратуйце жывую праўду сярод абломкаў. На расчышчанай скале вы ўпершыню зможаце будаваць без хлусні ў падмурку.',
			symbolism:
				'Удар маланкі збівае залатую карону з каменнай вежы на ўцёсе; скрозь полымя і дваццаць дзве вогненныя іскры-ёд дзве постаці ляцяць уніз з вышыні ганарлівага замка.',
		},
		en: {
			name: 'The Tower',
			epithet: 'Clarifying Lightning Through False Citadels',
			keywords: ['upheaval', 'revelation', 'release'],
			upright:
				'A bolt of unvarnished reality shatters an edifice raised upon pride, denial, or arrangements long past integrity. Fierce as the shock appears, what collapses is never your true essence, only the masonry that walled out open sky.',
			reversed:
				'Cracked walls are propped up at exhausting cost, or an inward seismic shift dismantles old certainties behind a quiet exterior. Postponing an overdue collapse drains far more strength than stepping clear of condemned stone.',
			counsel:
				'Do not scramble to salvage the gilded crown of an outworn illusion; claim the bare truth left standing on bedrock. Now, at last, you can build without falsehood in the foundation.',
			symbolism:
				'Jagged lightning strikes the golden crown from a cliff-top fortress as flames burst from its windows and two figures plummet amid twenty-two falling yod sparks of fire.',
		},
	},
	'17-the-star': {
		ru: {
			name: 'Звезда',
			epithet: 'Тихий источник надежды после бури',
			keywords: ['надежда', 'обновление', 'вдохновение'],
			upright:
				'После грома и пыли воздух становится кристально чист, возвращая душе спокойную веру в свой путеводный луч. Вы входите в полосу бережного исцеления и искренности, где можно снять доспехи и щедро делиться живой водой.',
			reversed:
				'Разочарование затягивает небо пеленой цинизма, заставляя сомневаться в своём даре и пересыхать от уныния. Полярная звезда не погасла — вы просто слишком долго смотрели под ноги в остывший пепел.',
			counsel:
				'Поднимите взгляд к дальнему ориентиру и совершите сегодня одно бескорыстное, красивое действие. Надежда возвращается тогда, когда вы сами становитесь чистым ручьём.',
			symbolism:
				'Обнажённая дева преклонила колено у берега под большой восьмилучевой звездой и семью малыми светилами, изливая воду из двух алых кувшинов в водоём и на землю рядом с птицей ибисом на дереве.',
		},
		be: {
			name: 'Зорка',
			epithet: 'Ціхая крыніца надзеі пасля навальніцы',
			keywords: ['надзея', 'абнаўленне', 'натхненне'],
			upright:
				'Пасля грому і пылу паветра робіцца крыштальна чыстым, вяртаючы душы спакойную веру ў свой пуцяводны прамень. Вы ўваходзіце ў паласу беражлівага аздараўлення і шчырасці, дзе можна зняць даспехі і шчодра дзяліцца жывой вадой.',
			reversed:
				'Расчараванне зацягвае неба заслонай цынізму, прымушаючы сумнявацца ў сваім дары і перасыхаць ад нуды. Палярная зорка не згасла — вы проста надта доўга глядзелі пад ногі ў астылы попел.',
			counsel:
				'Уздыміце позірк да далёкага арыенціра і здзейсніце сёння адзін бескарыслівы, прыгожы ўчынак. Надзея вяртаецца тады, калі вы самі становіцеся чыстым ручаём.',
			symbolism:
				'Аголеная дзева схіліла калена ля берага пад вялікай васьміпрамянёвай зоркай і сямю малымі свяціламі, выліваючы ваду з двух пунсовых збаноў у стаў і на зямлю побач з птушкай ібісам на дрэве.',
		},
		en: {
			name: 'The Star',
			epithet: 'Quiet Spring of Grace After the Storm',
			keywords: ['hope', 'serenity', 'inspiration'],
			upright:
				'Once thunder clears, the night sky washes luminous and calm, restoring unforced faith in your guiding constellation. You enter a season of gentle convalescence and creative candor, safe to lay down armor and pour freely from within.',
			reversed:
				'Bruised trust pulls a veil of cynicism across the sky, tempting the spirit to doubt its gift and run dry. The lodestar has not vanished; your gaze has simply lingered too long among yesterday’s ashes.',
			counsel:
				'Lift your eyes to the farthest clear beacon you trust and offer one unguarded act of beauty today. Hope replenishes the pitcher while it pours.',
			symbolism:
				'Kneeling unclothed beside a tranquil pool beneath one great eight-pointed golden star and seven white stars, a maiden pours living water from two red ewers onto water and land while an ibis perches in a distant tree.',
		},
	},
	'18-the-moon': {
		ru: {
			name: 'Луна',
			epithet: 'Сумеречная тропа сквозь сны и призраки',
			keywords: ['подсознание', 'иллюзия', 'инстинкт'],
			upright:
				'Вы идёте через ночную долину воображения, где тени кажутся великанами, а древние страхи поднимаются со дна памяти. Логика в лунном свете слепа — двигайтесь не спеша, различая подлинное предчувствие и тревожный мираж.',
			reversed:
				'Ночной туман начинает редеть, обнажая скрытую правду, разоблачая обман или освобождая от беспричинной тревоги. Если же вы всё ещё блуждаете в домыслах, дождитесь рассвета прежде, чем выносить приговор.',
			counsel:
				'Не принимайте необратимых решений под властью ночных страхов, но внимательно запишите свои сны и оговорки. Тропа ведёт сквозь две башни к утру — просто держите шаг.',
			symbolism:
				'Полная луна роняет пятнадцать капель росы над двумя сторожевыми башнями, волком и собакой, воющими у извилистой тропы, пока из тёмного пруда выползает речной рак.',
		},
		be: {
			name: 'Месяц',
			epithet: 'Змрочная сцежка скрозь сны і здані',
			keywords: ['падсвядомасць', 'ілюзія', 'інстынкт'],
			upright:
				'Вы ідзяце праз начную даліну ўяўлення, дзе цені здаюцца волатамі, а старажытныя страхі ўздымаюцца з дна памяці. Логіка ў месяцовым святле сляпая — рухайцеся паволі, адрозніваючы сапраўднае прадчуванне ад трывожнага міражу.',
			reversed:
				'Начны туман пачынае радзець, агаляючы схаваную праўду, выкрываючы падман або вызваляючы ад беспадстаўнай трывогі. Калі ж вы ўсё яшчэ блукаеце ў здагадках, дачакайцеся світання раней, чым выносіць прысуд.',
			counsel:
				'Не прымайце незваротных рашэнняў пад уладай начных страхаў, але ўважліва запішыце свае сны і абмоўкі. Сцежка вядзе скрозь дзве вежы да раніцы — проста трымайце крок.',
			symbolism:
				'Поўны месяц раняе пятнаццаць кропляў расы над дзвюма вартавымі вежамі, ваўком і сабакам, што выюць ля звілістай сцежкі, пакуль з цёмнай сажалкі выпаўзае рачны рак.',
		},
		en: {
			name: 'The Moon',
			epithet: 'Twilight Passage Through Dream and Phantasm',
			keywords: ['subconscious', 'ambiguity', 'instinct'],
			upright:
				'Your road winds through the moonlit country of deep psyche, where shadows loom larger than life and archaic fears stir beneath still water. Daylight syllogisms fail here; move slowly and sift quiet intuition from projected dread.',
			reversed:
				'Nocturnal mist begins to lift, exposing a misunderstanding, dissolving groundless anxiety, or bringing hidden motives to light. Should outlines still shimmer uncertainly, wait for dawn before passing final judgment.',
			counsel:
				'Seal no irreversible pact under the spell of midnight apprehension, yet listen closely to what dreams reveal. Keep to the winding track between the towers until morning breaks.',
			symbolism:
				'A profiled full moon sheds fifteen golden dewdrops above twin watchtowers as a wolf and a dog bay beside a winding trail and a crayfish emerges from a dark primordial pool.',
		},
	},
	'19-the-sun': {
		ru: {
			name: 'Солнце',
			epithet: 'Безоблачный полдень радости и ясности',
			keywords: ['радость', 'ясность', 'жизнелюбие'],
			upright:
				'Туман рассеян без остатка: жизнь открывается в своей простой, щедрой и неоспоримой полноте. Этот аркан приносит заслуженный успех, сердечное тепло и редкую свободу быть собой без масок и уловок.',
			reversed:
				'Солнце скрылось лишь за лёгким облаком усталости, показного тщеславия или завышенных ожиданий, мешающих радоваться живому дню. Благоприятный исход остаётся в силе, но требует скромности и отдыха.',
			counsel:
				'Позвольте себе радоваться открыто и согревайте тех, кто рядом, не боясь показаться слишком простым. Чистый свет не нуждается в сложных доказательствах.',
			symbolism:
				'Счастливое дитя с венком на голове скачет без седла на белом коне с алым знаменем вдоль каменной стены, над которой четыре подсолнуха тянутся к сияющему лику солнца.',
		},
		be: {
			name: 'Сонца',
			epithet: 'Бясхмарны поўдзень радасці і яснасці',
			keywords: ['радасць', 'яснасць', 'жыццялюбства'],
			upright:
				'Туман рассеяны без астатку: жыццё адкрываецца ў сваёй простай, шчодрай і бясспрэчнай паўнаце. Гэты аркан прыносіць заслужаны поспех, сардэчнае цяпло і рэдкую свабоду быць сабой без масак і хітрыкаў.',
			reversed:
				'Сонца схавалася толькі за лёгкай хмаркай стомы, паказной пыхі або завышаных чаканняў, што замінаюць цешыцца жывым днём. Спрыяльны вынік застаецца ў сіле, але патрабуе сціпласці і адпачынку.',
			counsel:
				'Дазвольце сабе цешыцца адкрыта і сагравайце тых, хто побач, не баючыся падацца надта простым. Чыстае святло не патрабуе складаных доказаў.',
			symbolism:
				'Шчаслівае дзіця з вянком на галаве скача без сядла на белым кані з пунсовым сцягам уздоўж каменнага мура, над якім чатыры сланечнікі цягнуцца да ззяючага аблічча сонца.',
		},
		en: {
			name: 'The Sun',
			epithet: 'Unclouded Noon of Vitality and Truth',
			keywords: ['radiance', 'vitality', 'clarity'],
			upright:
				'Every shadow burns off in high noon, revealing life in straightforward warmth, vigor, and earned thriving. This Arcanum heralds wholehearted joy, transparent understanding, and the rare liberty of standing unmasked in the light.',
			reversed:
				'A passing haze of overwork, wounded vanity, or perfectionism dims your enjoyment of an otherwise bright season. The blessing holds firm, asking only humility and room to play.',
			counsel:
				'Receive gladness without suspicion and share your warmth generously with those beside you. Uncomplicated light needs no ornate defense.',
			symbolism:
				'A flower-crowned child rides bareback upon a white horse waving a streaming red banner before a garden wall topped with four sunflowers beneath a radiant, human-faced sun.',
		},
	},
	'20-judgement': {
		ru: {
			name: 'Суд',
			epithet: 'Зов трубы к пробуждению призвания',
			keywords: ['пробуждение', 'призвание', 'прощение'],
			upright:
				'Над привычной повседневностью звучит властный призыв вспомнить, ради чего вы в действительности пришли в этот мир. Прошлое собирается в единый смысл, освобождая от давней вины и поднимая душу на новую ступень зрелости.',
			reversed:
				'Вы затыкаете уши перед очевидным зовом перемен или тонете в беспощадном самоедстве за ошибки, которые давно пора простить и претворить в опыт. Страх перед большим масштабом жизни оставляет крышку саркофага полузакрытой.',
			counsel:
				'Простите прежнего себя, усвоив урок, и ответьте на вызов, от которого учащается сердце. Нельзя вернуться в старый сон, когда труба уже прозвучала.',
			symbolism:
				'Из облаков архангел Гавриил трубит в медную трубу со знаменем креста, и мужчина, женщина и ребёнок с простёртыми руками восстают из каменных гробниц посреди великого моря.',
		},
		be: {
			name: 'Суд',
			epithet: 'Кліч трубы да абуджэння паклікання',
			keywords: ['абуджэнне', 'пакліканне', 'прабачэнне'],
			upright:
				'Над звыклай штодзённасцю гучыць уладны заклік успомніць, дзеля чаго вы насамрэч прыйшлі ў гэты свет. Мінулае збіраецца ў адзіны сэнс, вызваляючы ад даўняй віны і ўздымаючы душу на новую прыступку спеласці.',
			reversed:
				'Вы затыкаеце вушы перад відавочным клічам пераменаў або тонеце ў бязлітасным самаедстве за памылкі, якія даўно час дараваць і пераплавіць у досвед. Страх перад вялікім маштабам жыцця пакідае вечка саркафага напаўзачыненым.',
			counsel:
				'Даравайце ранейшаму сабе, засвоіўшы ўрок, і адкажыце на выклік, ад якога хутчэй б’ецца сэрца. Нельга вярнуцца ў стары сон, калі труба ўжо прагучала.',
			symbolism:
				'З аблокаў арханёл Гаўрыіл сурміць у медную трубу са сцягам крыжа, і мужчына, жанчына ды дзіця з распасцёртымі рукамі паўстаюць з каменных грабніцаў пасярод вялікага мора.',
		},
		en: {
			name: 'Judgement',
			epithet: 'Trumpet Call to Awakened Vocation',
			keywords: ['awakening', 'calling', 'absolution'],
			upright:
				'Across ordinary routine rings an unmistakable summons to remember the larger purpose your life was shaped to answer. Past chapters gather into coherent meaning, absolving old remorse and raising you into fuller stature.',
			reversed:
				'An undeniable threshold goes unanswered out of hesitation, or harsh self-reproach keeps re-trying verdicts long overdue for grace. Shrinking from your true scale leaves the coffin lid half shut.',
			counsel:
				'Pardon your former self once the lesson is harvested, and step toward the call that quickens your pulse. No sleeper returns unchanged once the horn has sounded.',
			symbolism:
				'From high clouds, red-winged Archangel Gabriel sounds a brass trumpet bearing a cross-emblazoned banner as man, woman, and child rise open-armed from floating sarcophagi before snow peaks.',
		},
	},
	'21-the-world': {
		ru: {
			name: 'Мир',
			epithet: 'Танец целостности в венце свершения',
			keywords: ['завершённость', 'интеграция', 'триумф'],
			upright:
				'Великий круг странствия смыкается: разрозненные нити судьбы сплелись в живой, гармоничный узор свершения. Вы обретаете редкое чувство дома внутри самого бытия, где конец одного витка уже хранит семя нового космоса.',
			reversed:
				'До полного аккорда не хватает последнего честного штриха — незакрытого долга, благодарности или смелости поставить точку. Страх завершить труд держит вас в шаге от заслуженного венца.',
			counsel:
				'Доведите начатое до чистой точки и отпразднуйте пройденный путь без спешки. Ваше место в большом узоре мира занято вами по праву.',
			symbolism:
				'Окутанная пурпурным шарфом фигура с двумя жезлами танцует внутри лаврового венка, перевязанного красными лентами бесконечности, в окружении четырёх небесных стражей — ангела, орла, тельца и льва.',
		},
		be: {
			name: 'Свет',
			epithet: 'Танец цэласнасці ў вянцы здзяйснення',
			keywords: ['завершанасць', 'інтэграцыя', 'трыумф'],
			upright:
				'Вялікае кола вандроўкі замыкаецца: разрозненыя ніткі лёсу спляліся ў жывы, гарманічны ўзор здзяйснення. Вы здабываеце рэдкае адчуванне дому ўнутры самога быцця, дзе канец аднаго вітка ўжо захоўвае зерне новага космасу.',
			reversed:
				'Да поўнага акорда бракуе апошняга сумленнага штрыха — незакрытага доўгу, удзячнасці або смеласці паставіць кропку. Страх завяршыць працу трымае вас за крок ад заслужанага вянца.',
			counsel:
				'Давядзіце пачатае да чыстай кропкі і адсвяткуйце пройдзены шлях без паспеху. Ваша месца ў вялікім узоры свету занятае вамі па праве.',
			symbolism:
				'Ахутаная пурпуровым шалікам постаць з двума жэзламі танчыць унутры лаўровага вянка, перавязанага чырвонымі стужкамі бясконцасці, у атачэнні чатырох нябесных вартаўнікоў — анёла, арла, цяльца і льва.',
		},
		en: {
			name: 'The World',
			epithet: 'Cosmic Dance Inside the Wreath of Wholeness',
			keywords: ['fulfillment', 'wholeness', 'integration'],
			upright:
				'A great arc of pilgrimage comes full circle as scattered trials weave together into earned coherence and belonging. You stand at home within existence itself, where the crown of completion quietly seeds the next octave of journeying.',
			reversed:
				'One final loose thread—an unacknowledged debt, unfinished detail, or reluctance to let a work stand complete—delays the closing chord. Hesitating at the threshold keeps you a pace shy of a well-won wreath.',
			counsel:
				'Bring what is nearly finished to a clean, dignified close and pause to honor the whole road behind you. Your place in the wider choreography of things is rightly yours.',
			symbolism:
				'Draped in a flowing purple sash and holding twin wands, a dancer moves inside an oval laurel wreath bound with red lemniscate ribbons while angel, eagle, bull, and lion watch from the four corners.',
		},
	},
};
