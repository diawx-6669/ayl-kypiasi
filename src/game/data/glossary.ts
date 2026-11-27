/**
 * Словарик ru → kk for case documents (feature 17).
 * Documents are written in Russian; many rural students think in Kazakh.
 * Tapping an underlined word shows the Kazakh equivalent + a plain-Russian meaning.
 * `check: true` = translation needs native-speaker review (see docs/kk-strings/forkA.md).
 */
export interface GlossaryEntry {
  id: string;
  ru: string; // dictionary form shown in popover
  kk: string;
  meaning: string; // plain Russian explanation
  stems: string[]; // lowercase stems matched as word prefixes
  check?: boolean;
}

export const GLOSSARY: GlossaryEntry[] = [
  { id: 'raspisanie', ru: 'расписание', kk: 'кесте', meaning: 'таблица: что и во сколько происходит', stems: ['расписани'] },
  { id: 'ostanovka', ru: 'остановка', kk: 'аялдама', meaning: 'место, где автобус берёт людей', stems: ['остановк'] },
  { id: 'otpravl', ru: 'отправляется', kk: 'жолға шығады', meaning: 'уезжает, начинает поездку', stems: ['отправля'] },
  { id: 'v_puti', ru: 'в пути', kk: 'жолда', meaning: 'сколько времени занимает дорога', stems: ['пути'] },
  { id: 'kvitanciya', ru: 'квитанция', kk: 'түбіртек', meaning: 'бумага-подтверждение оплаты', stems: ['квитанци'] },
  { id: 'smeta', ru: 'смета', kk: 'шығын сметасы', meaning: 'план расходов: на что и сколько денег', stems: ['смет'] },
  { id: 'vahter', ru: 'вахтёр', kk: 'күзетші', meaning: 'сотрудник у входа, записывает, кто пришёл', stems: ['вахтёр', 'вахтер'] },
  { id: 'vahta', ru: 'журнал вахты', kk: 'кезекшілік журналы', meaning: 'тетрадь у входа: кто и когда пришёл/ушёл', stems: ['вахт'], check: true },
  { id: 'svidetel', ru: 'свидетель', kk: 'куәгер', meaning: 'человек, который видел событие', stems: ['свидетел'] },
  { id: 'pokazanie', ru: 'показание', kk: 'куәгердің айғағы', meaning: 'рассказ свидетеля о том, что он видел', stems: ['показани'], check: true },
  { id: 'obyasnit', ru: 'объяснительная', kk: 'түсініктеме хат', meaning: 'письменное объяснение своих действий', stems: ['объяснительн'] },
  { id: 'podozrev', ru: 'подозреваемый', kk: 'күдікті', meaning: 'тот, кого проверяют, но вина ещё не доказана', stems: ['подозрева'] },
  { id: 'alibi', ru: 'алиби', kk: 'алиби', meaning: 'доказательство, что человек был в другом месте', stems: ['алиби'] },
  { id: 'dokaz', ru: 'доказательство', kk: 'дәлел', meaning: 'факт из документа, который подтверждает версию', stems: ['доказательств'] },
  { id: 'ulika', ru: 'улика', kk: 'айғақ', meaning: 'след или предмет, связанный с делом', stems: ['улик'] },
  { id: 'zavhoz', ru: 'завхоз', kk: 'шаруашылық меңгерушісі', meaning: 'сотрудник школы, отвечает за хозяйство', stems: ['завхоз'] },
  { id: 'pedsovet', ru: 'педсовет', kk: 'педагогикалық кеңес', meaning: 'собрание учителей школы', stems: ['педсовет'] },
  { id: 'aktovy', ru: 'актовый зал', kk: 'мәжіліс залы', meaning: 'большой зал для собраний', stems: ['актов'] },
  { id: 'konvert', ru: 'конверт', kk: 'хатқалта', meaning: 'бумажный пакет для писем или денег', stems: ['конверт'] },
  { id: 'shtamp', ru: 'штамп', kk: 'мөртабан', meaning: 'оттиск с надписью или кодом на бумаге', stems: ['штамп'] },
  { id: 'pechat', ru: 'печать', kk: 'мөр', meaning: 'официальный оттиск организации', stems: ['печать', 'печати', 'печатью'] },
  { id: 'remont', ru: 'ремонт', kk: 'жөндеу', meaning: 'починка здания или вещи', stems: ['ремонт'] },
  { id: 'yashchik', ru: 'ящик (стола)', kk: 'тартпа', meaning: 'выдвижная часть стола', stems: ['ящик'] },
  { id: 'zashchelka', ru: 'защёлка', kk: 'ілгек', meaning: 'маленький замок-задвижка на двери', stems: ['защёлк', 'защелк'], check: true },
  { id: 'neispravna', ru: 'неисправный', kk: 'ақаулы', meaning: 'сломан, не работает как нужно', stems: ['неисправн'] },
  { id: 'mel', ru: 'мел', kk: 'бор', meaning: 'белый или цветной мелок для доски', stems: ['мелов', 'мел'] },
  { id: 'pyl', ru: 'пыль', kk: 'шаң', meaning: 'мелкие частицы на полу', stems: ['пыл'] },
  { id: 'porog', ru: 'порог', kk: 'табалдырық', meaning: 'нижняя часть дверного проёма', stems: ['порог'] },
  { id: 'predoplata', ru: 'предоплата', kk: 'алдын ала төлем', meaning: 'деньги, заплаченные заранее', stems: ['предоплат'] },
  { id: 'beznal', ru: 'безналичный расчёт', kk: 'қолма-қолсыз есеп айырысу', meaning: 'оплата картой или переводом, не наличными', stems: ['безналичн'] },
  { id: 'kisti', ru: 'кисть', kk: 'қылқалам', meaning: 'инструмент для покраски', stems: ['кист'] },
  { id: 'hozmag', ru: 'хозмагазин', kk: 'шаруашылық дүкені', meaning: 'магазин инструментов и хозтоваров', stems: ['хозмагазин'] },
  { id: 'pokupatel', ru: 'покупатель', kk: 'сатып алушы', meaning: 'тот, кто купил товар', stems: ['покупател'] },
  { id: 'starsheklass', ru: 'старшеклассник', kk: 'жоғары сынып оқушысы', meaning: 'ученик 9–11 класса', stems: ['старшекласс'] },
  { id: 'rukav', ru: 'рукав', kk: 'жең', meaning: 'часть одежды, закрывающая руку', stems: ['рукав'] },
  { id: 'kurtka', ru: 'куртка', kk: 'күрте', meaning: 'верхняя одежда', stems: ['куртк'] },
  { id: 'trenirovka', ru: 'тренировка', kk: 'жаттығу', meaning: 'спортивное занятие', stems: ['трениров'] },
  { id: 'raicentr', ru: 'райцентр', kk: 'аудан орталығы', meaning: 'главный посёлок района', stems: ['райцентр', 'районн'] },
  { id: 'otvetstv', ru: 'ответственный', kk: 'жауапты', meaning: 'тот, кто отвечает за дело', stems: ['ответственн'] },
  { id: 'prikaz', ru: 'приказ', kk: 'бұйрық', meaning: 'официальное распоряжение директора', stems: ['приказ'] },
  { id: 'stend', ru: 'стенд', kk: 'ақпараттық тақта', meaning: 'доска для объявлений', stems: ['стенд'] },
  { id: 'podlinnik', ru: 'подлинник', kk: 'түпнұсқа', meaning: 'настоящий, первый экземпляр документа', stems: ['подлинник'] },
  { id: 'chernovik', ru: 'черновик', kk: 'қаралама', meaning: 'первый, неисправленный вариант текста', stems: ['черновик'], check: true },
  { id: 'shrift', ru: 'шрифт', kk: 'қаріп', meaning: 'вид печатных букв', stems: ['шрифт'] },
  { id: 'smazan', ru: 'смазанный', kk: 'бұлдыр', meaning: 'нечёткий, размытый', stems: ['смазан'] },
  { id: 'pometka', ru: 'пометка', kk: 'белгі', meaning: 'короткая запись на полях', stems: ['пометк'] },
  { id: 'dopisana', ru: 'дописана', kk: 'қосып жазылған', meaning: 'добавлена позже другой рукой', stems: ['дописан'] },
  { id: 'perenesen', ru: 'перенесён', kk: 'басқа уақытқа ауыстырылды', meaning: 'время или дата изменены', stems: ['перенес', 'перенёс'] },
  { id: 'rodnik', ru: 'родник', kk: 'бұлақ', meaning: 'источник воды из-под земли', stems: ['родник'] },
  { id: 'vodomer', ru: 'водомер', kk: 'су есептегіш', meaning: 'прибор, который считает воду', stems: ['водомер'] },
  { id: 'spravka', ru: 'справка', kk: 'анықтама', meaning: 'официальная бумага с информацией', stems: ['справк'] },
  { id: 'arhiv', ru: 'архив', kk: 'мұрағат', meaning: 'место хранения старых документов', stems: ['архив'] },
  { id: 'zayavlenie', ru: 'заявление', kk: 'өтініш', meaning: 'письменная просьба', stems: ['заявлени'] },
  { id: 'teplica', ru: 'теплица', kk: 'жылыжай', meaning: 'стеклянный дом для растений', stems: ['теплиц'] },
  { id: 'smotritel', ru: 'смотритель', kk: 'қараушы', meaning: 'человек, который присматривает за местом', stems: ['смотрител'], check: true },
  { id: 'arendator', ru: 'арендатор', kk: 'жалға алушы', meaning: 'тот, кто платит за пользование чужим', stems: ['арендатор'] },
  { id: 'uchastok', ru: 'участок', kk: 'жер телімі', meaning: 'кусок земли', stems: ['участк', 'участок'] },
  { id: 'nasos', ru: 'насос', kk: 'сорғы', meaning: 'машина, которая качает воду', stems: ['насос'] },
  { id: 'truba', ru: 'труба', kk: 'құбыр', meaning: 'по ней течёт вода', stems: ['труб'] },
  { id: 'protechka', ru: 'протечка', kk: 'су ағуы', meaning: 'вода вытекает там, где не должна', stems: ['протечк'], check: true },
  { id: 'treshchina', ru: 'трещина', kk: 'жарықшақ', meaning: 'узкий разлом', stems: ['трещин'] },
  { id: 'zaglushena', ru: 'заглушена', kk: 'бітелген', meaning: 'закрыта наглухо, не работает', stems: ['заглушен'], check: true },
  { id: 'obyavlenie', ru: 'объявление', kk: 'хабарландыру', meaning: 'сообщение для всех', stems: ['объявлени'] },
  { id: 'skachok', ru: 'скачок', kk: 'күрт өсу', meaning: 'резкое увеличение', stems: ['скачок', 'скачк'] },
  { id: 'dezhurny', ru: 'дежурный', kk: 'кезекші', meaning: 'тот, кто сегодня следит за порядком', stems: ['дежурн'] },
  { id: 'doklad', ru: 'доклад', kk: 'баяндама', meaning: 'выступление с сообщением', stems: ['доклад'] },
];

// longest stems first → «вахтёр» wins over «вахт»
const STEM_INDEX: { stem: string; entry: GlossaryEntry }[] = GLOSSARY.flatMap((e) =>
  e.stems.map((stem) => ({ stem, entry: e }))
).sort((a, b) => b.stem.length - a.stem.length);

export function findGlossaryEntry(word: string): GlossaryEntry | null {
  const w = word.toLowerCase();
  for (const { stem, entry } of STEM_INDEX) {
    // allow up to 5 letters of ending (short stems: up to 3) to avoid false hits
    const maxExtra = stem.length <= 3 ? 3 : 5;
    if (w.startsWith(stem) && w.length - stem.length <= maxExtra) return entry;
  }
  return null;
}

export function getGlossaryEntry(id: string): GlossaryEntry | undefined {
  return GLOSSARY.find((e) => e.id === id);
}
