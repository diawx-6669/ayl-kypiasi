import { useInView } from '../lib/hooks';
import './np.css';

/** Feature 10 — village newspaper «Ауыл жаңалықтары» with students' nicknames (demo issue). */

const FASTEST = [
  { nick: 'Айбек_8Б', caseNo: 1, time: '11:42', acc: 100 },
  { nick: 'Томирис.kz', caseNo: 1, time: '12:05', acc: 100 },
  { nick: 'Нурик_детектив', caseNo: 2, time: '13:30', acc: 100 },
  { nick: 'Аружан_К', caseNo: 1, time: '14:18', acc: 100 },
  { nick: 'Ерасыл07', caseNo: 3, time: '16:51', acc: 100 },
];

function Ornament({ flip = false }: { flip?: boolean }) {
  // stylised «қошқар мүйіз» (ram's horn) ornament
  return (
    <svg className={`np-orn ${flip ? 'is-flip' : ''}`} viewBox="0 0 120 40" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <path d="M60 34V20c0-8-6-14-14-14S32 12 32 20c0 5 4 9 9 9s8-3 8-8-3-6-6-6" />
        <path d="M60 20c0-8 6-14 14-14s14 6 14 14c0 5-4 9-9 9s-8-3-8-8 3-6 6-6" />
        <path d="M4 34h112" />
        <path d="M14 34c0-6 4-10 9-10M106 34c0-6-4-10-9-10" />
      </g>
    </svg>
  );
}

export default function Newspaper() {
  const [ref, inView] = useInView<HTMLDivElement>('0px 0px -20% 0px');
  return (
    <section id="newspaper" className="sec sec--paper2 np">
      <div className="wrap">
        <div className="sec-head sec-head--center">
          <span className="eyebrow">Газета аула</span>
          <h2 className="h2">
            Раскрытые дела попадают <em>в газету</em>
          </h2>
          <p className="lede" style={{ marginInline: 'auto' }}>
            Каждую неделю аул выпускает газету: заголовки — это дела, которые раскрыл класс, а под ними ники учеников.
            Попасть в газету можно только за доказанную версию — не за скорость угадывания.
          </p>
        </div>

        <div ref={ref} className={`np-stage ${inView ? 'is-in' : ''}`}>
          <article className="np-paper grain" aria-label="Газета «Ауыл жаңалықтары», демо-выпуск">
            <div className="np-fold" aria-hidden="true" />
            <header className="np-mast">
              <div className="np-mast-top mono">
                <span>№ 12</span>
                <span className="demo-badge">демо-выпуск · ники вымышлены</span>
                <span>Бағасы: бір дәлел</span>
              </div>
              <div className="np-title-row">
                <Ornament />
                <h3 className="np-title" lang="kk">
                  Ауыл жаңалықтары
                </h3>
                <Ornament flip />
              </div>
              <p className="np-sub">Новости аула · еженедельная газета юных следователей · аул Көктал</p>
            </header>

            <div className="np-cols">
              <div className="np-lead np-print" style={{ ['--d' as string]: '0.15s' }}>
                <p className="np-kicker mono">Дело № 1 · раскрыто</p>
                <h4 className="np-headline">Деньги на крышу спортзала: ложное алиби не выдержало расписания автобуса</h4>
                <figure className="np-fig">
                  <svg viewBox="0 0 320 150" role="img" aria-label="Гравюра: школа аула со строительными лесами">
                    <rect width="320" height="150" fill="#efe4cd" />
                    <g stroke="#18272c" strokeWidth="1.2" fill="none">
                      {Array.from({ length: 16 }, (_, i) => (
                        <path key={i} d={`M0 ${18 + i * 7} H320`} opacity=".12" />
                      ))}
                      <path d="M0 122 Q80 112 160 120 T320 116" strokeWidth="1.6" />
                    </g>
                    <g fill="#f3eada" stroke="#18272c" strokeWidth="1.6">
                      <rect x="96" y="58" width="128" height="62" />
                      <path d="M86 60 160 26 234 60Z" />
                      <rect x="150" y="86" width="20" height="34" />
                      {[110, 128, 186, 204].map((x) => (
                        <rect key={x} x={x} y="72" width="12" height="14" fill="#d4923a" />
                      ))}
                    </g>
                    <g stroke="#a8661c" strokeWidth="1.6">
                      <path d="M226 120V40M246 120V40M226 56h20M226 76h20M226 96h20M226 56l20 20M226 76l20 20" />
                    </g>
                    <g fill="#18272c">
                      <circle cx="60" cy="110" r="5" />
                      <path d="M55 116h10l2 14h-14z" />
                      <circle cx="276" cy="108" r="5" />
                      <path d="M271 114h10l2 16h-14z" />
                    </g>
                    <text x="160" y="142" textAnchor="middle" fontFamily="JetBrains Mono Variable, monospace" fontSize="9" fill="#6f7f80">
                      МЕКТЕП · ремонт крыши продолжается
                    </text>
                  </svg>
                </figure>
                <p className="np-body np-dropcap">
                  Объяснительная утверждала: «в 17:30 я уже был в райцентре». Но вечерний автобус №12 уходит из аула только
                  в 17:40 и едет 35 минут. Следователь <b className="np-nick">@Айбек_8Б</b> сопоставил расписание с
                  показанием тёти Алмы и красной меловой пылью у порога — и версия рассыпалась.
                </p>
                <p className="np-body">
                  «Главное было не угадать, а найти строчку, которая не сходится», — говорит следователь. Класс 8 «Б» сдал
                  дело с точностью доказательств 100%.
                </p>
              </div>

              <aside className="np-side">
                <div className="np-box np-print" style={{ ['--d' as string]: '0.45s' }}>
                  <h5 className="np-box-h">Кто раскрыл быстрее всех</h5>
                  <p className="np-box-note">…и при этом без единой ошибки в уликах</p>
                  <ol className="np-rank">
                    {FASTEST.map((f, i) => (
                      <li key={f.nick}>
                        <span className="np-rank-n mono">{i + 1}</span>
                        <span className="np-nick">@{f.nick}</span>
                        <span className="np-rank-meta mono">
                          дело {f.caseNo} · {f.time}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="np-box np-ads np-print" style={{ ['--d' as string]: '0.7s' }}>
                  <h5 className="np-box-h">Объявления</h5>
                  <p>
                    <b>Найден</b> кусок красного мела у кабинета №102. Владельца просят не обращаться.
                  </p>
                  <p>
                    <b>Редакция ищет</b> того, кто объяснит штамп «Б-04». Он встречается уже в третьем деле.
                  </p>
                  <p>
                    <b>Кружок «Читаем вслух»</b> — по средам, кабинет №12.
                  </p>
                </div>
                <blockquote className="np-quote np-print" style={{ ['--d' as string]: '0.9s' }}>
                  «Внимательный читатель видит не только что написано, но и чего не хватает».
                  <cite>— Марал апай, наставник следователей</cite>
                </blockquote>
              </aside>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
