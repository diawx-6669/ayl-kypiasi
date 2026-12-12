/** Short cases at the six other places in the original village.
 * Each conclusion needs its own pair of sources, not just the right option. */
export type Lead = {
  site: string;
  title: string;
  after: number;
  notes: [string, string][];
  question: string;
  answers: string[];
  answer: number;
  evidence: number[];
  hint: string;
  reason: string;
};

export const LEADS: Lead[] = [
  {
    site: 'bus_stop', title: 'Объявление без даты', after: 0,
    notes: [
      ['Листок на остановке', '«Рейс № 12 сегодня уходит в 09:30». Подписи и даты нет.'],
      ['Диспетчерская, 18 мая', 'С 18 по 21 мая автобус № 12 отправляется из Көктала в 08:10. Переносы не согласованы.'],
      ['Билет № 31', 'Көктал → районный центр. Рейс № 12. Дата поездки: 20 мая. Место 5.'],
    ],
    question: 'К какому времени пассажиру с билетом № 31 нужно прийти, чтобы не опоздать?',
    answers: ['К 09:30', 'До 08:10', 'Оба рейса подходят'], answer: 1, evidence: [1, 2],
    hint: 'Сопоставь дату на билете со сроком действия расписания.',
    reason: '20 мая входит в период с 18 по 21 мая. Безымянная записка не отменяет расписание диспетчера.',
  },
  {
    site: 'library', title: 'Шифр на переплёте', after: 0,
    notes: [
      ['Каталог', 'К-27: «Аңыздар», экземпляр 5. К-72: «Ертегілер», экземпляр 5.'],
      ['Объявление', 'После переезда книги с полки К можно получить только через библиотекаря.'],
      ['Журнал выдачи', '14:20. Жанар получила книгу К-72, экземпляр 5. Книгу К-27 оставили на выставке.'],
    ],
    question: 'Какую книгу унесла Жанар?',
    answers: ['«Ертегілер»', '«Аңыздар»', 'Сразу обе'], answer: 0, evidence: [0, 2],
    hint: 'Номер экземпляра повторяется. Где можно расшифровать букву и две цифры?',
    reason: 'В журнале стоит К-72. По каталогу это «Ертегілер», а К-27 осталась на выставке.',
  },
  {
    site: 'akimat', title: 'Лишняя строка в смете', after: 1,
    notes: [
      ['Накладная Б-04', 'Доставили 8 скамеек по 15 000 ₸. Доставка уже входит в цену каждой скамейки.'],
      ['Смета Б-04', 'Скамейки: 120 000 ₸. Доставка: 10 000 ₸. К оплате: 130 000 ₸.'],
      ['План площади', 'На северной стороне будет три скамейки, на южной пять.'],
    ],
    question: 'На сколько завышена сумма в смете?',
    answers: ['На 15 000 ₸', 'Сумма верна', 'На 10 000 ₸'], answer: 2, evidence: [0, 1],
    hint: 'Проверь, за какую услугу предлагают заплатить второй раз.',
    reason: '8 × 15 000 = 120 000 ₸. Доставка уже включена. Вторую строку на 10 000 ₸ нужно убрать.',
  },
  {
    site: 'club', title: 'Тишина на репетиции', after: 1,
    notes: [
      ['Распорядок клуба', 'По четвергам здание открыто с 08:00 до 20:00.'],
      ['Лист репетиции', 'Четверг, 16:00–17:00. Весь ансамбль на сцене. Нужен усилитель У-2.'],
      ['Заявка технику', 'У-2 снят со сцены в четверг в 15:40. После ремонта вернули на сцену в 17:10.'],
    ],
    question: 'Какой вывод подтверждают записи?',
    answers: ['Здание клуба было закрыто', 'Усилителя не было всю репетицию', 'Ансамбль не пришёл'], answer: 1, evidence: [1, 2],
    hint: 'Сравни начало и конец двух промежутков времени.',
    reason: 'Интервал 16:00–17:00 целиком попадает в промежуток между снятием и возвратом У-2.',
  },
  {
    site: 'shop', title: 'Чек со старого моста', after: 2,
    notes: [
      ['Заказ мастера', 'Для перил нужно ровно 18 болтов М8. Другой размер не подходит.'],
      ['Витрина', 'Болты М6 продаются в пакетах по 10 штук.'],
      ['Кассовый чек', 'М8, упаковка по 6 болтов. Продано 2 упаковки.'],
    ],
    question: 'Сколько подходящих болтов ещё нужно докупить?',
    answers: ['6', '8', '12'], answer: 0, evidence: [0, 2],
    hint: 'Ищи один и тот же размер в заказе и чеке.',
    reason: 'В двух упаковках М8 всего 12 штук. До 18 не хватает шести, а М6 не подходят.',
  },
  {
    site: 'sports_ground', title: 'Слух об отмене матча', after: 3,
    notes: [
      ['Протокол судьи', 'Матч Көктал — Арман перенесён с 15:00 на 17:30 того же дня. Составы прежние.'],
      ['Журнал площадки', '17:32. Начало игры Көктал — Арман. 18:20. Окончание игры, счёт 2:1.'],
      ['Сообщение в чате', 'Мы постояли с трёх до половины четвёртого и ушли. Видимо, матч отменили.'],
    ],
    question: 'Что можно написать в школьную газету как проверенный факт?',
    answers: ['Игру отменили', 'Матч начался ровно в 17:30', 'Игру перенесли, и она состоялась'], answer: 2, evidence: [0, 1],
    hint: 'Различай запланированное и фактическое время начала.',
    reason: 'Судья перенёс матч на 17:30, а в журнале отмечено реальное начало в 17:32 и итоговый счёт.',
  },
];

type LeadText = Pick<Lead,'title'|'notes'|'question'|'answers'|'hint'|'reason'>;
const KAZAKH: Record<string,LeadText> = {
  bus_stop: {
    title:'Күні көрсетілмеген хабарландыру',
    notes:[
      ['Аялдамадағы қағаз', '«Бүгін №12 автобус 09:30-да жүреді». Күні де, қолы да жоқ.'],
      ['Диспетчер, 18 мамыр', '18–21 мамыр аралығында №12 автобус Көкталдан 08:10-да шығады. Кесте өзгерген жоқ.'],
      ['№31 билет','Көктал → аудан орталығы. №12 автобус. Сапар күні: 20 мамыр. Орын: 5.'],
    ],
    question:'№31 билеттің иесі автобусқа кешікпеу үшін қашан келуі керек?',
    answers:['09:30-да','08:10-ға дейін','Екі уақыт та жарайды'],
    hint:'Билеттегі күнді кестенің мерзімімен салыстыр.',
    reason:'20 мамыр 18–21 мамыр аралығына кіреді. Күні мен қолы жоқ қағаз диспетчердің кестесін өзгертпейді.',
  },
  library: {
    title:'Кітап мұқабасындағы шифр',
    notes:[
      ['Каталог','К-27: «Аңыздар», 5-дана. К-72: «Ертегілер», 5-дана.'],
      ['Хабарландыру','Көшкеннен кейін К сөресіндегі кітаптарды тек кітапханашы береді.'],
      ['Кітап беру журналы','14:20. Жанар К-72 кітабының 5-данасын алды. К-27 көрмеде қалды.'],
    ],
    question:'Жанар қай кітапты алды?',answers:['«Ертегілер»','«Аңыздар»','Екеуін де'],
    hint:'Дана нөмірлері бірдей. Шифрдың мағынасын қайдан табуға болады?',
    reason:'Журналда К-72 деп жазылған. Каталог бойынша ол «Ертегілер». К-27 көрмеде қалды.',
  },
  akimat: {
    title:'Сметадағы артық шығын',
    notes:[
      ['Б-04 жүкқұжаты','Әрқайсысы 15 000 ₸ тұратын 8 орындық жеткізілді. Жеткізу ақысы бағаға кіреді.'],
      ['Б-04 сметасы','Орындықтар: 120 000 ₸. Жеткізу: 10 000 ₸. Барлығы: 130 000 ₸.'],
      ['Алаң жоспары','Солтүстік жаққа үш, оңтүстік жаққа бес орындық қойылады.'],
    ],
    question:'Сметада қанша ақша артық есептелген?',answers:['15 000 ₸','Есеп дұрыс','10 000 ₸'],
    hint:'Қай қызмет үшін екінші рет ақы сұралғанын тексер.',
    reason:'8 × 15 000 = 120 000 ₸. Жеткізу бағасы осы сомада бар. Артық 10 000 ₸ алып тасталады.',
  },
  club: {
    title:'Үнсіз өткен дайындық',
    notes:[
      ['Клуб кестесі','Бейсенбіде ғимарат 08:00-ден 20:00-ге дейін ашық.'],
      ['Дайындық парағы','Бейсенбі, 16:00–17:00. Ансамбль түгел сахнада. У-2 дыбыс күшейткіші керек.'],
      ['Техник жазбасы','Бейсенбі күні У-2 сахнадан 15:40-та алынды. Жөндеуден соң 17:10-да қайтарылды.'],
    ],
    question:'Жазбалар қандай тұжырымды растайды?',
    answers:['Клуб жабық болды','Дайындық кезінде күшейткіш болмады','Ансамбль келмеді'],
    hint:'Екі уақыт аралығының басы мен соңын салыстыр.',
    reason:'Күшейткіш 15:40-тан 17:10-ға дейін сахнада болмаған. Дайындық осы аралықта өтті.',
  },
  shop: {
    title:'Ескі көпірдің түбіртегі',
    notes:[
      ['Шебердің тапсырысы','Қоршауға тура 18 дана М8 бұрандамасы қажет. Басқа өлшем жарамайды.'],
      ['Дүкен сөресі','М6 бұрандамасының бір қаптамасында 10 дана бар.'],
      ['Касса түбіртегі','М8, әр қаптамада 6 бұрандама. Екі қаптама сатылды.'],
    ],
    question:'Тағы қанша сәйкес бұрандама алу керек?',answers:['6','8','12'],
    hint:'Тапсырыс пен түбіртектегі бірдей өлшемді тап.',
    reason:'Екі қаптамада 12 дана М8 бар. 18-ге жету үшін тағы алтау керек. М6 жарамайды.',
  },
  sports_ground: {
    title:'Матч өтпейді деген қауесет',
    notes:[
      ['Төреші хаттамасы','Көктал мен Арманның матчы сол күні 15:00-ден 17:30-ға ауысты. Құрам өзгерген жоқ.'],
      ['Алаң журналы','17:32. Көктал мен Арман ойыны басталды. 18:20. Ойын аяқталды. Есеп 2:1.'],
      ['Чаттағы хабарлама','Үштен үш жарымға дейін күтіп, үйге қайттық. Матч өтпейтін сияқты.'],
    ],
    question:'Мектеп газетіне тексерілген дерек ретінде нені жазуға болады?',
    answers:['Матч өтпеді','Ойын дәл 17:30-да басталды','Уақыты ауысса да, матч өтті'],
    hint:'Жоспарланған уақыт пен ойынның нақты басталған уақытын ажырат.',
    reason:'Төреші ойынды 17:30-ға ауыстырды. Журналда ойынның 17:32-де басталғаны мен қорытынды есеп жазылған.',
  },
};

export function localizedLead(site: string, kk: boolean, english = false) {
  const lead = LEADS.find(l => l.site === site);
  if (english && lead) return { ...lead, ...ENGLISH[site] };
  return kk && lead ? { ...lead, ...KAZAKH[site] } : lead;
}

const ENGLISH: Record<string, LeadText> = {
  bus_stop: {
    title:'The undated notice',
    notes:[
      ['Notice at the stop','“Bus 12 leaves at 09:30 today.” No date or signature.'],
      ['Dispatcher, 18 May','From 18 to 21 May, bus 12 leaves Köktal at 08:10. No changes approved.'],
      ['Ticket 31','Köktal to the district centre. Bus 12, 20 May, seat 5.'],
    ],
    question:'When should the passenger with ticket 31 arrive?',
    answers:['By 09:30','Before 08:10','Either departure works'],
    hint:'Check whether the timetable applies on the travel date.',
    reason:'20 May falls between 18 and 21 May. An unsigned note cannot override the dispatcher’s timetable.',
  },
  library: {
    title:'The code on the spine',
    notes:[
      ['Catalogue','K-27: Legends, copy 5. K-72: Fairy Tales, copy 5.'],
      ['Notice','After the move only the librarian may issue books from shelf K.'],
      ['Loan log','14:20. Zhanar borrowed K-72, copy 5. K-27 remained on display.'],
    ],
    question:'Which book did Zhanar take home?',
    answers:['Fairy Tales','Legends','Both books'],
    hint:'Both books have the same copy number. Which document explains the shelf codes?',
    reason:'The log lists K-72. The catalogue identifies it as Fairy Tales. K-27 stayed on display.',
  },
  akimat: {
    title:'An extra line in the estimate',
    notes:[
      ['Invoice Б-04','Eight benches delivered at 15,000 ₸ each. Delivery included in the unit price.'],
      ['Estimate Б-04','Benches: 120,000 ₸. Delivery: 10,000 ₸. Total: 130,000 ₸.'],
      ['Square plan','Three benches on the north side, five on the south.'],
    ],
    question:'How much extra does the estimate charge?',
    answers:['15,000 ₸','The amount is correct','10,000 ₸'],
    hint:'Which service appears twice?',
    reason:'Eight benches cost 120,000 ₸ including delivery. Remove the second delivery charge of 10,000 ₸.',
  },
  club: {
    title:'A silent rehearsal',
    notes:[
      ['Club hours','Open on Thursdays from 08:00 to 20:00.'],
      ['Rehearsal sheet','Thursday, 16:00–17:00. Full group on stage. Amplifier U-2 required.'],
      ['Repair log','U-2 removed from the stage at 15:40 on Thursday and returned at 17:10.'],
    ],
    question:'Which conclusion is supported by the records?',
    answers:['The club was closed','The amplifier was missing throughout rehearsal','The group never arrived'],
    hint:'Compare the start and end of each interval.',
    reason:'The entire rehearsal falls within the interval when the amplifier was being repaired.',
  },
  shop: {
    title:'The old bridge receipt',
    notes:[
      ['Work order','The railing needs exactly 18 M8 bolts. No other size fits.'],
      ['Shop display','M6 bolts are sold in packs of ten.'],
      ['Receipt','M8 bolts, six per pack. Two packs purchased.'],
    ],
    question:'How many more bolts of the right size are needed?',
    answers:['6','8','12'],
    hint:'Match the size on the order to the size on the receipt.',
    reason:'Two packs give 12 M8 bolts. Six more are needed to reach 18. M6 bolts do not fit.',
  },
  sports_ground: {
    title:'Rumour of a cancelled match',
    notes:[
      ['Referee’s report','Köktal versus Arman moved from 15:00 to 17:30 on the same day. Teams unchanged.'],
      ['Pitch log','17:32: Köktal versus Arman began. 18:20: match ended, final score 2–1.'],
      ['Chat message','We waited from 15:00 to 15:30 and left. They probably cancelled the game.'],
    ],
    question:'Which fact can the school newspaper safely publish?',
    answers:['The game was cancelled','It began at exactly 17:30','It was rescheduled and played'],
    hint:'The scheduled start time is not necessarily the actual start time.',
    reason:'The referee moved the match to 17:30. The pitch log confirms the 17:32 start and the final score.',
  },
};
