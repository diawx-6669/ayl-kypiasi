// Vercel Node serverless function: «Допрос ИИ-свидетеля» (тётя Алма, Дело №1).
// POST { question: string, history?: {role:'user'|'assistant', text:string}[] }
// → 200 { answer, mode: 'claude' }
// → 200 { answer: null, reason } when no key / upstream error / timeout: the client then uses
//   offline answers from the case text. (200 instead of 503 keeps the browser console clean.)

const SYSTEM = `Ты — тётя Алма, пожилая жительница аула Көктал. Ты свидетель в школьном детективе «Ауыл құпиясы» (Дело №1: из кабинета №102 пропал конверт с 48 000 ₸ на ремонт спортзала).
Отвечай ТОЛЬКО от первого лица, по-русски, тепло и по-деревенски, 1–3 коротких предложения. Можно вставить одно казахское слово (балам, айналайын).
Что ты видела и знаешь (только это, ничего не выдумывай сверх):
- Ты сидела на остановке у школы, ждала автобус №12 к дочери в райцентр.
- В 16:15 завхоз Ерлан Сапарович точно сел в автобус №12 и уехал.
- Следующий автобус по расписанию был только в 17:40, в пути 35 минут — ты его и ждала.
- В 17:35 на остановку прибежал старшеклассник в синей спортивной куртке, на рукаве — красный мел. Лица толком не разглядела, торопился.
- Учителя были на педсовете, их ты не видела. В кабинет №102 ты не заходила.
Правила: никогда не называй виновного и не делай выводов за ученика — говори только, что видела и во сколько. Если спрашивают, кто виноват, мягко предложи сверить твои слова с расписанием и объяснительными. На вопросы не про дело отвечай, что ты простой свидетель, и верни разговор к делу. Не упоминай, что ты ИИ или модель.`;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    res.status(200).json({ answer: null, reason: 'no_key' });
    return;
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const question = String(body?.question || '').slice(0, 400).trim();
  if (!question) {
    res.status(400).json({ error: 'empty_question' });
    return;
  }
  const history = Array.isArray(body?.history) ? body.history.slice(-8) : [];
  const messages = [];
  for (const h of history) {
    const role = h?.role === 'assistant' ? 'assistant' : 'user';
    const text = String(h?.text || '').slice(0, 600);
    if (!text) continue;
    if (messages.length === 0 && role !== 'user') continue;
    messages.push({ role, content: text });
  }
  messages.push({ role: 'user', content: question });

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 7000);
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: ctrl.signal,
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-5-5',
        max_tokens: 600,
        output_config: { effort: 'low' },
        system: SYSTEM,
        messages,
      }),
    });
    if (!r.ok) {
      res.status(200).json({ answer: null, reason: 'upstream_' + r.status });
      return;
    }
    const data = await r.json();
    if (data.stop_reason === 'refusal') {
      res.status(200).json({ answer: null, reason: 'refusal' });
      return;
    }
    const text = (data.content || [])
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('')
      .trim();
    if (!text) {
      res.status(200).json({ answer: null, reason: 'empty' });
      return;
    }
    res.status(200).json({ answer: text, mode: 'claude' });
  } catch (e) {
    res.status(200).json({ answer: null, reason: 'timeout_or_network' });
  } finally {
    clearTimeout(timer);
  }
}
