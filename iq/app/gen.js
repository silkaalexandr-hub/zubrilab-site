/* «Прокачай IQ»: генераторы заданий. Каждый генератор: (level 1..6, rnd) → {type, level, q (текст), fig (svg|null), opts:[{t|svg}], ans (индекс), why (объяснение)} */
(function (G) {
'use strict';
const R = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (rnd, a) => a[Math.floor(rnd() * a.length)];
const shuffle = (rnd, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const sign = d => (d >= 0 ? '+' + d : '−' + (-d));
/* варианты ответа: правильный + отвлекающие, все разные; порядок случайный */
function finish(rnd, task, correct, wrong, n) {
  n = n || 4; const seen = new Set([String(correct)]); const w = [];
  for (const x of wrong) { const k = String(x); if (typeof x === 'number' && (x < 0 || !Number.isFinite(x)) && correct >= 0) continue; if (!seen.has(k) && w.length < n - 1) { seen.add(k); w.push(x) } }
  let guard = 0; while (w.length < n - 1 && guard++ < 50) { const x = typeof correct === 'number' ? correct + R(rnd, -9, 9) : null; if (x === null) break; if (x < 0 && correct >= 0) continue; const k = String(x); if (!seen.has(k)) { seen.add(k); w.push(x) } }
  const all = shuffle(rnd, [correct].concat(w)); task.opts = all.map(t => ({ t: String(t) })); task.ans = all.indexOf(correct); return task;
}

/* ---------- 1. Числовые ряды ---------- */
function numSeq(L, rnd) {
  let s, nxt, why, wrong;
  const mk = (f, n) => Array.from({ length: n }, (_, i) => f(i));
  const v = L === 1 ? R(rnd, 1, 3) : L === 2 ? R(rnd, 1, 4) : L === 3 ? R(rnd, 1, 4) : L === 4 ? R(rnd, 1, 4) : L === 5 ? R(rnd, 1, 4) : R(rnd, 1, 4);
  if (L === 1) {
    const a = R(rnd, 1, 20), d = R(rnd, 2, 9) * (v === 3 ? -1 : 1), a0 = v === 3 ? a + 6 * -d : a;
    s = mk(i => a0 + i * d, 5); nxt = a0 + 5 * d; why = `Каждое следующее число: ${sign(d)}.`; wrong = [nxt + d, nxt - 1, nxt + 1, nxt - d];
  } else if (L === 2) {
    if (v <= 2) { const a = R(rnd, 1, 5), k = v === 1 ? 2 : 3; s = mk(i => a * k ** i, 5); nxt = a * k ** 5; why = `Каждое число умножается на ${k}.`; wrong = [nxt + a, s[4] * (k + 1), nxt - s[4], nxt + k] }
    else { const a = R(rnd, 2, 9), d1 = R(rnd, 4, 9), d2 = R(rnd, 1, d1 - 1); s = mk(i => a + Math.floor((i + 1) / 2) * d1 - Math.floor(i / 2) * d2, 6); nxt = a + 3 * d1 - 3 * d2; why = `Чередуются шаги: ${sign(d1)}, ${sign(-d2)}.`; wrong = [s[5] + d1, nxt + 1, nxt - 2, s[5] - d1] }
  } else if (L === 3) {
    if (v <= 2) { const a = R(rnd, 1, 10), d = R(rnd, 1, 3), st = R(rnd, 1, 3); s = [a]; let dd = st; for (let i = 1; i < 6; i++) { s.push(s[i - 1] + dd); dd += d } nxt = s[5] + dd; why = `Разница между числами каждый раз растёт на ${d}: +${st}, +${st + d}, +${st + 2 * d}…`; wrong = [nxt - d, nxt + d, s[5] + dd - 2 * d, nxt + 1] }
    else { const off = R(rnd, 1, 4), sh = v === 3 ? 0 : R(rnd, 1, 3); s = mk(i => (i + off) ** 2 + sh, 5); nxt = (5 + off) ** 2 + sh; why = sh ? `Квадраты чисел плюс ${sh}: ${off}²+${sh}, ${off + 1}²+${sh}…` : `Квадраты чисел: ${off}², ${off + 1}², ${off + 2}²…`; wrong = [nxt + 1, nxt - (5 + off), (6 + off) ** 2, nxt - 2] }
  } else if (L === 4) {
    if (v <= 2) { const a = R(rnd, 1, 4), b = R(rnd, 1, 5); s = [a, b]; for (let i = 2; i < 7; i++) s.push(s[i - 1] + s[i - 2]); nxt = s[6] + s[5]; s = s.slice(0, 7); why = 'Каждое число — сумма двух предыдущих.'; wrong = [nxt + 1, s[6] * 2, nxt - s[4], nxt - 1] }
    else { const a = R(rnd, 1, 9), d1 = R(rnd, 2, 6), b = R(rnd, 20, 40), d2 = R(rnd, 2, 5); s = mk(i => i % 2 === 0 ? a + (i / 2) * d1 : b - ((i - 1) / 2) * d2, 7); nxt = b - 3 * d2; why = `Два ряда через одно: ${a}, ${a + d1}, ${a + 2 * d1}… (${sign(d1)}) и ${b}, ${b - d2}, ${b - 2 * d2}… (${sign(-d2)}).`; wrong = [a + 4 * d1, nxt - d2, nxt + d2, s[6] + d1] }
  } else if (L === 5) {
    if (v <= 2) { const a = R(rnd, 1, 5), k = v === 1 ? 2 : 3, c = v === 1 ? 1 : -1; s = [a]; for (let i = 1; i < 5; i++) s.push(s[i - 1] * k + c); nxt = s[4] * k + c; why = `Каждое число: ×${k}, затем ${sign(c)}.`; wrong = [s[4] * k, nxt + 2 * c, s[4] * k - c * 3, nxt + k] }
    else { const a = R(rnd, 2, 9), add = R(rnd, 1, 5); s = [a]; for (let i = 1; i < 6; i++) s.push(i % 2 ? s[i - 1] + add : s[i - 1] * 2); nxt = s[5] * 2; why = `Чередуются действия: ${sign(add)}, ×2, ${sign(add)}, ×2…`; wrong = [s[5] + add, nxt + add, nxt - 2, s[5] * 3] }
  } else {
    if (v === 1) { const P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47], o = R(rnd, 0, 6); s = P.slice(o, o + 6); nxt = P[o + 6]; why = 'Простые числа — делятся только на 1 и на себя.'; wrong = [nxt + 2, nxt - 1, nxt + 1, s[5] + 2].filter(x => x !== nxt) }
    else if (v === 2) { const o = R(rnd, 1, 3); s = mk(i => (i + o) ** 3, 4); nxt = (4 + o) ** 3; why = `Кубы чисел: ${o}³, ${o + 1}³, ${o + 2}³…`; wrong = [(4 + o) ** 2, nxt + 1, nxt - (4 + o), (5 + o) ** 3] }
    else if (v === 3) { const a = R(rnd, 1, 3); s = [a]; for (let i = 1; i < 6; i++) s.push(s[i - 1] * (i + 1)); nxt = s[5] * 7; s = s.slice(0, 6); why = 'Умножаем по очереди на 2, 3, 4, 5, 6, 7.'; wrong = [s[5] * 6, nxt + s[5], s[5] * 8, nxt - 1] }
    else { const a = R(rnd, 1, 9); s = [a]; for (let i = 1; i < 6; i++) s.push(s[i - 1] + i * i); nxt = s[5] + 36; why = 'Прибавляем квадраты: +1, +4, +9, +16, +25…'; wrong = [s[5] + 30, nxt + 1, s[5] + 25, nxt - 6] }
  }
  const t = { type: 'num', level: L, q: 'Какое число следующее?', big: s.join(',  ') + ',  ?', why };
  return finish(rnd, t, nxt, shuffle(rnd, wrong));
}

/* ---------- 2. Буквенные ряды ---------- */
const ABC = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
function letSeq(L, rnd) {
  const n = ABC.length; let idx, nx, why;
  if (L <= 2) { const d = L === 1 ? R(rnd, 1, 2) : pick(rnd, [3, -1, -2]); const st = d > 0 ? R(rnd, 0, n - 6 * d - 1) : R(rnd, -6 * d, n - 1); idx = [0, 1, 2, 3, 4].map(i => st + i * d); nx = st + 5 * d; why = d > 0 ? `Каждая следующая буква — через ${d - 1 ? d - 1 + ' ' + (d - 1 === 1 ? 'букву' : 'буквы') : 'ноль букв, подряд'} по алфавиту (шаг ${d}).` : `Буквы идут назад по алфавиту с шагом ${-d}.`; if (d === 1) why = 'Буквы идут подряд по алфавиту.' }
  else if (L === 3) { const a = R(rnd, 1, 2), b = R(rnd, 2, 3); const st = R(rnd, 0, n - 3 * (a + b) - 2); idx = [st]; for (let i = 1; i < 6; i++) idx.push(idx[i - 1] + (i % 2 ? a : b)); nx = idx[5] + a; why = `Шаги чередуются: +${a}, +${b}, +${a}, +${b}…`; }
  else if (L === 4) { const st = R(rnd, 0, 8); idx = [st]; for (let i = 1; i < 5; i++) idx.push(idx[i - 1] + i); nx = idx[4] + 5; why = 'Шаг растёт: +1, +2, +3, +4, затем +5.'; }
  else if (L === 5) { const a = R(rnd, 0, 6), b = R(rnd, 20, 31); idx = [a, b, a + 2, b - 2, a + 4, b - 4]; nx = a + 6; why = `Два ряда через одну: с начала алфавита вперёд через одну букву и с конца назад через одну.`; }
  else { const a = R(rnd, 0, 3); idx = [a, n - 1 - a, a + 1, n - 2 - a, a + 2]; nx = n - 3 - a; why = 'Буквы попарно с начала и с конца алфавита: первая — последняя, вторая — предпоследняя…'; }
  const ch = i => ABC[((i % n) + n) % n];
  const c = ch(nx); const wrong = [ch(nx + 1), ch(nx - 1), ch(nx + 2), ch(idx[idx.length - 1] + 1), ch(nx - 2)];
  const t = { type: 'let', level: L, q: 'Какая буква следующая?', big: idx.map(ch).join('  ') + '  ?', why };
  return finish(rnd, t, c, shuffle(rnd, wrong));
}

/* ---------- 3. Лишнее число ---------- */
const isPrime = x => { if (x < 2) return false; for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return true };
const dsum = x => String(x).split('').reduce((a, b) => a + +b, 0);
function oddNum(L, rnd) {
  const props = [
    [1, 'чётные', x => x % 2 === 0, [10, 98]], [1, 'делятся на 5', x => x % 5 === 0, [10, 95]], [2, 'делятся на 3', x => x % 3 === 0, [12, 99]],
    [2, 'оканчиваются на одну цифру', null, null], [3, 'квадраты целых чисел', x => Number.isInteger(Math.sqrt(x)), [4, 144]],
    [3, 'делятся на 7', x => x % 7 === 0, [14, 98]], [4, 'простые', isPrime, [11, 97]], [4, 'с суммой цифр 10', x => dsum(x) === 10, [19, 91]],
    [5, 'делятся на 4', x => x % 4 === 0, [12, 96]], [5, 'палиндромы — читаются одинаково с обеих сторон', x => { const s = String(x); return s === s.split('').reverse().join('') }, [101, 999]],
    [6, 'цифры идут по возрастанию', x => { const s = String(x); for (let i = 1; i < s.length; i++) if (s[i] <= s[i - 1]) return false; return true }, [102, 789]],
    [6, 'делятся на 9', x => x % 9 === 0, [108, 999]]];
  const pool = props.filter(p => p[0] <= L && p[0] >= L - 2); const p = pick(rnd, pool);
  let good = [], bad;
  if (!p[2]) { const d = R(rnd, 1, 9); while (good.length < 4) { const x = R(rnd, 1, 9) * 10 + d; if (good.indexOf(x) < 0) good.push(x) } do { bad = R(rnd, 11, 99) } while (bad % 10 === d); var why = `Все, кроме ${bad}, оканчиваются на ${d}.` }
  else { const [a, b] = p[3]; let g = 0; while (good.length < 4 && g++ < 5000) { const x = R(rnd, a, b); if (p[2](x) && good.indexOf(x) < 0) good.push(x) }
    g = 0; do { bad = R(rnd, a, b) } while ((p[2](bad) || (p[1] === 'чётные' ? false : bad % 2 !== good[0] % 2 && L < 3)) && g++ < 5000); if (p[2](bad)) do { bad = R(rnd, a, b) } while (p[2](bad));
    var why = `Все числа, кроме ${bad}, ${p[1]}.` }
  const CHK = props.filter(q => q[2]).map(q => q[2]).concat([x => x % 2 === 1, x => x < 50, x => x >= 50, x => String(x).length === 2, x => String(x).length === 3]);
  const all5 = good.concat([bad]);
  const amb = good.some(x => CHK.some(P => !P(x) && all5.every(y => y === x || P(y))));
  if (amb && (oddNum.g = (oddNum.g || 0) + 1) < 60) return oddNum(L, rnd);
  oddNum.g = 0;
  const t = { type: 'odd', level: L, q: 'Какое число лишнее?', why };
  return finish(rnd, t, bad, good, 5);
}

/* ---------- 4. Аналогии чисел ---------- */
function numAn(L, rnd) {
  const rules = [
    [1, k => x => x + k, k => `прибавляем ${k}`, () => [3, 9]], [1, k => x => x * k, k => `умножаем на ${k}`, () => [2, 4]],
    [2, k => x => x * k - 1, k => `умножаем на ${k} и вычитаем 1`, () => [2, 4]], [2, k => x => x * x, () => 'возводим в квадрат', () => [0, 0]],
    [3, k => x => x * x + k, k => `возводим в квадрат и прибавляем ${k}`, () => [1, 5]], [3, k => x => Math.floor(x / 10) + x % 10 + k * 0, () => 'складываем цифры', () => [0, 0], true],
    [4, k => x => +String(x).split('').reverse().join(''), () => 'переставляем цифры задом наперёд', () => [0, 0], true], [4, k => x => x * (x + 1), () => 'умножаем число на следующее за ним', () => [0, 0]],
    [5, k => x => x ** 3, () => 'возводим в куб', () => [0, 0]], [5, k => x => (x + k) * 2, k => `прибавляем ${k} и умножаем на 2`, () => [2, 6]],
    [6, k => x => x * x - x, () => 'вычитаем число из его квадрата', () => [0, 0]], [6, k => x => Math.floor(x / 10) * (x % 10), () => 'перемножаем цифры', () => [0, 0], true]];
  const pool = rules.filter(r => r[0] <= L && r[0] >= L - 2); const r = pick(rnd, pool); const [lo, hi] = r[3](); const k = hi ? R(rnd, lo, hi) : 0; const f = r[1](k);
  const two = r[4]; const gen = () => two ? R(rnd, 12, 98) : R(rnd, 2, L >= 5 ? 9 : 12);
  let a, b, c; do { a = gen(); b = gen(); c = gen() } while (a === b || b === c || a === c || (two && (a % 10 === 0 || b % 10 === 0 || c % 10 === 0)));
  const ans = f(c); const t = { type: 'nan', level: L, q: 'Найди закономерность и продолжи.', big: `${a} → ${f(a)}\n${b} → ${f(b)}\n${c} → ?`, why: `Правило: ${r[2](k)}. ${c} → ${ans}.` };
  return finish(rnd, t, ans, [ans + 1, ans - 1, ans + c, ans * 2, f(c + 1), ans + 10]);
}

/* ---------- 5. Счёт в уме ---------- */
function calc(L, rnd) {
  let e, v;
  if (L === 1) { const a = R(rnd, 12, 69), b = R(rnd, 11, 29); e = `${a} + ${b}`; v = a + b }
  else if (L === 2) { const a = R(rnd, 41, 99), b = R(rnd, 13, 39); e = `${a} − ${b}`; v = a - b }
  else if (L === 3) { const a = R(rnd, 12, 29), b = R(rnd, 3, 9); e = `${a} × ${b}`; v = a * b }
  else if (L === 4) { const a = R(rnd, 12, 25), b = R(rnd, 3, 8), c = R(rnd, 5, 30); e = `${a} × ${b} − ${c}`; v = a * b - c }
  else if (L === 5) { const a = R(rnd, 7, 19), b = R(rnd, 6, 18), c = R(rnd, 3, 7); e = `(${a} + ${b}) × ${c}`; v = (a + b) * c }
  else { const p = pick(rnd, [10, 15, 20, 25, 30, 40]), n = R(rnd, 4, 30) * 20; e = `${p}% от ${n}`; v = n * p / 100 }
  const t = { type: 'calc', level: L, q: 'Посчитай в уме.', big: e + ' = ?', why: `${e} = ${v}.` };
  return finish(rnd, t, v, [v + 10, v - 10, v + 1, v - 2, v + 5]);
}

/* ---------- 6. Матрицы (как в тесте Равена) ---------- */
const SH = ['circle', 'square', 'triangle', 'diamond', 'star', 'hexagon'];
const SH_RU = { circle: 'круг', square: 'квадрат', triangle: 'треугольник', diamond: 'ромб', star: 'звезда', hexagon: 'шестиугольник' };
const FI = ['none', 'solid', 'stripe'], FI_RU = { none: 'пустая', solid: 'закрашенная', stripe: 'в полоску' };
function shapePath(k, cx, cy, r) {
  const poly = pts => 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
  const reg = (n, rot, rr) => Array.from({ length: n }, (_, i) => { const a = rot + i * 2 * Math.PI / n; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)] });
  if (k === 'circle') return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  if (k === 'square') return poly([[cx - r * .85, cy - r * .85], [cx + r * .85, cy - r * .85], [cx + r * .85, cy + r * .85], [cx - r * .85, cy + r * .85]]);
  if (k === 'triangle') return poly(reg(3, -Math.PI / 2, r * 1.05).map(p => [p[0], p[1] + r * .15]));
  if (k === 'diamond') return poly(reg(4, -Math.PI / 2, r));
  if (k === 'hexagon') return poly(reg(6, 0, r));
  const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]) } return poly(pts);
}
let uid = 0;
function cellSVG(c, size) {
  size = size || 90; const id = 'p' + (++uid); const n = c.count, r = n === 1 ? 17 : n === 2 ? 13 : 11;
  const pos = n === 1 ? [[45, 45]] : n === 2 ? [[27, 45], [63, 45]] : [[45, 25], [25, 63], [65, 63]];
  const fill = c.fill === 'solid' ? '#1F2A44' : c.fill === 'stripe' ? `url(#${id})` : 'none';
  return `<svg viewBox="0 0 90 90" width="${size}" height="${size}"><defs><pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.2" height="5" fill="#1F2A44"/></pattern></defs>` +
    pos.map(p => `<path d="${shapePath(c.shape, p[0], p[1], r)}" fill="${fill}" stroke="#1F2A44" stroke-width="2.6" stroke-linejoin="round"/>`).join('') + '</svg>';
}
function matrix(L, rnd) {
  const ATTR = ['shape', 'count', 'fill'];
  const nVar = L <= 2 ? 1 : L <= 4 ? 2 : 3;
  const vary = shuffle(rnd, ATTR).slice(0, nVar);
  if (L <= 2 && vary[0] === 'fill' && rnd() < .5) vary[0] = 'count';
  const rule = {}, vals = {};
  for (const a of ATTR) {
    const pool = a === 'shape' ? shuffle(rnd, SH).slice(0, 3) : a === 'count' ? (rnd() < .5 ? [1, 2, 3] : [3, 2, 1]) : shuffle(rnd, FI);
    vals[a] = pool;
    if (vary.indexOf(a) < 0) rule[a] = { k: 'const', v: pool[0] };
    else if (L === 1) rule[a] = { k: 'col' };
    else if (L === 2) rule[a] = { k: pick(rnd, ['row', 'latin']), s: pick(rnd, [1, 2]) };
    else if (L === 3) rule[a] = { k: pick(rnd, ['col', 'latin']), s: pick(rnd, [1, 2]) };
    else rule[a] = { k: 'latin', s: pick(rnd, [1, 2]) };
  }
  // в латинских квадратах разные признаки должны сдвигаться по-разному, иначе правило угадывается по одному признаку
  const lat = ATTR.filter(a => rule[a].k === 'latin'); if (L >= 5 && lat.length >= 2) { rule[lat[0]].s = 1; rule[lat[1]].s = 2 }
  const val = (a, i, j) => { const r = rule[a]; if (r.k === 'const') return r.v; if (r.k === 'col') return vals[a][j]; if (r.k === 'row') return vals[a][i]; return vals[a][(j + i * r.s) % 3] };
  const cell = (i, j) => ({ shape: val('shape', i, j), count: val('count', i, j), fill: val('fill', i, j) });
  const correct = cell(2, 2);
  const key = c => c.shape + c.count + c.fill; const opts = [correct]; const seen = new Set([key(correct)]);
  const alt = a => (a === 'shape' ? SH : a === 'count' ? [1, 2, 3] : FI).filter(x => x !== correct[a]);
  const cand = [];
  for (const a of ATTR) for (const x of alt(a)) cand.push(Object.assign({}, correct, { [a]: x }));
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i < 2 || j < 2) cand.push(cell(i, j));
  for (const c of shuffle(rnd, cand)) { if (opts.length >= 6) break; const k = key(c); if (!seen.has(k)) { seen.add(k); opts.push(c) } }
  // объяснение
  const why = ATTR.filter(a => rule[a].k !== 'const').map(a => {
    const nm = a === 'shape' ? 'Фигуры' : a === 'count' ? 'Количество фигур' : 'Заливка'; const show = v => a === 'shape' ? SH_RU[v] : a === 'fill' ? FI_RU[v] : v;
    const vs = vals[a].map(show).join(', ');
    if (rule[a].k === 'col') return `${nm} зависят от столбца: ${vs}.`.replace('Количество фигур зависят', 'Количество фигур зависит').replace('Заливка зависят', 'Заливка зависит');
    if (rule[a].k === 'row') return `${nm} одинаковые в каждой строке и меняются от строки к строке.`.replace('Количество фигур одинаковые', 'Количество фигур одинаковое').replace('Заливка одинаковые', 'Заливка одинаковая');
    return `${nm}: в каждой строке и каждом столбце по разу ${vs}.`;
  }).join(' ') + ` В пустой клетке: ${correct.count} × ${SH_RU[correct.shape]}, ${FI_RU[correct.fill]}.`;
  const grid = '<div class="mx">' + [0, 1, 2].map(i => [0, 1, 2].map(j => (i === 2 && j === 2) ? '<div class="mc q">?</div>' : `<div class="mc">${cellSVG(cell(i, j), 76)}</div>`).join('')).join('') + '</div>';
  const all = shuffle(rnd, opts);
  return { type: 'mx', level: L, q: 'Какая фигура должна стоять на месте знака «?»', fig: grid, opts: all.map(c => ({ svg: cellSVG(c, 64), k: key(c) })), ans: all.indexOf(correct), why };
}

/* ---------- 7. Повороты фигур ---------- */
function polyo(n, rnd) { const s = [[0, 0]]; const has = (x, y) => s.some(p => p[0] === x && p[1] === y); let g = 0; while (s.length < n && g++ < 500) { const p = pick(rnd, s), d = pick(rnd, [[1, 0], [-1, 0], [0, 1], [0, -1]]); const q = [p[0] + d[0], p[1] + d[1]]; if (!has(q[0], q[1])) s.push(q) } return s }
const norm = s => { const mx = Math.min(...s.map(p => p[0])), my = Math.min(...s.map(p => p[1])); return s.map(p => [p[0] - mx, p[1] - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]) };
const key = s => norm(s).map(p => p.join(',')).join(';');
const rot = s => s.map(p => [-p[1], p[0]]), mir = s => s.map(p => [-p[0], p[1]]);
const rots = s => { const o = [s]; for (let i = 0; i < 3; i++) o.push(rot(o[o.length - 1])); return o };
function polySVG(s, size, col) {
  s = norm(s); const w = Math.max(...s.map(p => p[0])) + 1, h = Math.max(...s.map(p => p[1])) + 1, m = Math.max(w, h), u = 80 / m, ox = (90 - w * u) / 2, oy = (90 - h * u) / 2;
  return `<svg viewBox="0 0 90 90" width="${size}" height="${size}">` + s.map(p => `<rect x="${(ox + p[0] * u).toFixed(1)}" y="${(oy + p[1] * u).toFixed(1)}" width="${u.toFixed(1)}" height="${u.toFixed(1)}" fill="${col || '#3B82F6'}" stroke="#1F2A44" stroke-width="2"/>`).join('') + '</svg>';
}
function rotate(L, rnd) {
  const n = L <= 2 ? 5 : L <= 4 ? 6 : 7; let s, ok = false, g = 0;
  while (!ok && g++ < 400) { s = polyo(n, rnd); const rk = new Set(rots(s).map(key)); const mk = rots(mir(s)).map(key); ok = mk.every(k => !rk.has(k)) && new Set(mk).size === 4 && rk.size === 4 }
  const k = R(rnd, 1, 3); const good = rots(s)[k]; const mr = rots(mir(s)); const bad = shuffle(rnd, [0, 1, 2, 3]).slice(0, 3).map(i => mr[i]);
  const all = shuffle(rnd, [good].concat(bad));
  return { type: 'rot', level: L, q: 'Какая фигура — та же самая, только повёрнутая? Переворачивать (отражать) нельзя.', fig: `<div class="one">${polySVG(s, 120, '#F59E0B')}</div>`,
    opts: all.map(x => ({ svg: polySVG(x, 76) })), ans: all.indexOf(good), why: `Верная фигура — исходная, повёрнутая на ${k * 90}°. Остальные — её зеркальные отражения: их нельзя получить поворотом.` };
}

/* ---------- 8–9. Слова ---------- */
const AN = [
 ['Птица : гнездо = пчела : ?', ['улей', 'мёд', 'цветок', 'рой'], 'Это жилище.', 1], ['Врач : больница = учитель : ?', ['школа', 'урок', 'ученик', 'доска'], 'Место работы.', 1],
 ['Рыба : вода = птица : ?', ['воздух', 'гнездо', 'крыло', 'перо'], 'Среда, в которой движется.', 1], ['Холодно : жарко = темно : ?', ['светло', 'ночь', 'тень', 'мрак'], 'Противоположности.', 1],
 ['Нож : резать = ручка : ?', ['писать', 'бумага', 'чернила', 'стол'], 'Назначение предмета.', 1], ['Щенок : собака = котёнок : ?', ['кошка', 'мышь', 'молоко', 'лапа'], 'Детёныш и взрослое животное.', 1],
 ['Глаз : видеть = ухо : ?', ['слышать', 'звук', 'голова', 'музыка'], 'Орган и его работа.', 1], ['Книга : страница = дом : ?', ['этаж', 'крыша', 'улица', 'город'], 'Целое и повторяющаяся часть.', 2],
 ['Утро : завтрак = вечер : ?', ['ужин', 'ночь', 'обед', 'сон'], 'Время суток и еда в это время.', 1], ['Пекарь : хлеб = сапожник : ?', ['обувь', 'кожа', 'молоток', 'магазин'], 'Мастер и то, что он делает.', 2],
 ['Корова : молоко = курица : ?', ['яйцо', 'зерно', 'перо', 'цыплёнок'], 'Что даёт животное.', 1], ['Километр : расстояние = килограмм : ?', ['масса', 'метр', 'весы', 'груз'], 'Единица и величина, которую она измеряет.', 3],
 ['Начало : конец = старт : ?', ['финиш', 'бег', 'забег', 'линия'], 'Противоположности.', 1], ['Колесо : машина = крыло : ?', ['самолёт', 'небо', 'лётчик', 'полёт'], 'Часть и целое.', 2],
 ['Скрипка : смычок = барабан : ?', ['палочки', 'звук', 'ритм', 'оркестр'], 'Инструмент и то, чем на нём играют.', 2], ['Секунда : минута = минута : ?', ['час', 'день', 'секунда', 'время'], 'Следующая, более крупная единица времени.', 2],
 ['Север : юг = восток : ?', ['запад', 'солнце', 'компас', 'ветер'], 'Противоположные стороны света.', 1], ['Художник : картина = композитор : ?', ['симфония', 'рояль', 'дирижёр', 'концерт'], 'Автор и его произведение.', 3],
 ['Буква : слово = нота : ?', ['мелодия', 'звук', 'ключ', 'пауза'], 'Из маленьких частей складывается целое.', 3], ['Хирург : скальпель = дровосек : ?', ['топор', 'лес', 'дерево', 'щепка'], 'Человек и его главный инструмент.', 2],
 ['Голод : еда = жажда : ?', ['вода', 'пустыня', 'жара', 'стакан'], 'Потребность и то, что её утоляет.', 2], ['Лампа : свет = печь : ?', ['тепло', 'дрова', 'дом', 'труба'], 'Предмет и то, что он даёт.', 2],
 ['Острый : тупой = широкий : ?', ['узкий', 'длинный', 'большой', 'высокий'], 'Противоположности.', 1], ['Учёба : знания = тренировка : ?', ['сила', 'спортзал', 'тренер', 'пот'], 'Занятие и его результат.', 3],
 ['Слово : предложение = кирпич : ?', ['стена', 'глина', 'цемент', 'печь'], 'Из частей складывается целое.', 3], ['Сердце : кровь = насос : ?', ['вода', 'труба', 'мотор', 'давление'], 'Что качает.', 3],
 ['Река : берег = дорога : ?', ['обочина', 'машина', 'мост', 'асфальт'], 'Край того, что тянется.', 3], ['Тигр : полоски = леопард : ?', ['пятна', 'клыки', 'хвост', 'джунгли'], 'Узор шерсти.', 2],
 ['Карта : местность = часы : ?', ['время', 'стрелка', 'циферблат', 'будильник'], 'Что показывает предмет.', 3], ['Зерно : мука = виноград : ?', ['сок', 'лоза', 'ягода', 'сад'], 'Сырьё и что из него делают.', 3]];
const OW = [
 [['яблоко', 'груша', 'слива', 'персик', 'морковь'], 'Морковь — овощ, остальные — фрукты.', 1], [['стол', 'стул', 'шкаф', 'кровать', 'лампа'], 'Лампа — не мебель.', 1],
 [['Москва', 'Париж', 'Лондон', 'Берлин', 'Европа'], 'Европа — часть света, остальные — города.', 1], [['синий', 'зелёный', 'красный', 'жёлтый', 'круглый'], 'Круглый — форма, остальные — цвета.', 1],
 [['берёза', 'дуб', 'клён', 'сосна', 'роза'], 'Роза — цветок, остальные — деревья.', 1], [['собака', 'кошка', 'корова', 'лошадь', 'орёл'], 'Орёл — птица, остальные — звери.', 1],
 [['скрипка', 'гитара', 'арфа', 'виолончель', 'барабан'], 'Барабан — ударный, остальные — струнные.', 2], [['бежать', 'прыгать', 'плыть', 'ползти', 'сидеть'], 'Сидеть — без движения.', 2],
 [['метр', 'литр', 'килограмм', 'секунда', 'линейка'], 'Линейка — прибор, остальные — единицы измерения.', 2], [['январь', 'март', 'май', 'июль', 'понедельник'], 'Понедельник — день недели, остальные — месяцы.', 1],
 [['круг', 'квадрат', 'треугольник', 'ромб', 'куб'], 'Куб — объёмная фигура, остальные — плоские.', 2], [['молоко', 'сок', 'вода', 'чай', 'хлеб'], 'Хлеб — не напиток.', 1],
 [['Пушкин', 'Толстой', 'Чехов', 'Гоголь', 'Чайковский'], 'Чайковский — композитор, остальные — писатели.', 2], [['нос', 'глаз', 'ухо', 'рот', 'рука'], 'Рука — не часть лица.', 1],
 [['самолёт', 'вертолёт', 'дирижабль', 'планер', 'поезд'], 'Поезд не летает.', 1], [['медленно', 'быстро', 'весело', 'громко', 'дом'], 'Дом — предмет, остальные отвечают на вопрос «как?».', 2],
 [['Волга', 'Нил', 'Амазонка', 'Дунай', 'Байкал'], 'Байкал — озеро, остальные — реки.', 2], [['гвоздь', 'винт', 'шуруп', 'болт', 'молоток'], 'Молоток — инструмент, остальные — крепёж.', 2],
 [['дождь', 'снег', 'град', 'ливень', 'радуга'], 'Радуга — не осадки.', 2], [['кит', 'дельфин', 'тюлень', 'морж', 'акула'], 'Акула — рыба, остальные — млекопитающие.', 3],
 [['квадрат', 'прямоугольник', 'ромб', 'трапеция', 'круг'], 'У круга нет углов.', 2], [['Земля', 'Марс', 'Венера', 'Юпитер', 'Луна'], 'Луна — спутник, остальные — планеты.', 2],
 [['пальто', 'куртка', 'шуба', 'плащ', 'сапоги'], 'Сапоги — обувь, остальные — верхняя одежда.', 1], [['восторг', 'радость', 'счастье', 'веселье', 'тоска'], 'Тоска — грустное чувство, остальные — радостные.', 2],
 [['ворона', 'воробей', 'голубь', 'синица', 'страус'], 'Страус не летает.', 2], [['два', 'четыре', 'шесть', 'восемь', 'девять'], 'Девять — нечётное.', 1],
 [['секунда', 'минута', 'час', 'сутки', 'часы'], 'Часы — прибор, остальные — единицы времени.', 3], [['пианино', 'рояль', 'орган', 'аккордеон', 'флейта'], 'У флейты нет клавиш.', 3],
 [['треска', 'окунь', 'щука', 'карп', 'лягушка'], 'Лягушка — земноводное, остальные — рыбы.', 2], [['утро', 'день', 'вечер', 'ночь', 'неделя'], 'Неделя — не часть суток.', 2]];
function wAn(L, rnd) { const lv = L <= 2 ? 1 : L <= 4 ? 2 : 3; const pool = AN.filter(a => a[3] <= lv && a[3] >= lv - 1); const a = pick(rnd, pool.length ? pool : AN);
  const t = { type: 'wan', level: L, q: 'Подбери слово по аналогии.', big: a[0], why: a[2] + ' Ответ: «' + a[1][0] + '».' }; return finish(rnd, t, a[1][0], a[1].slice(1)) }
function wOdd(L, rnd) { const lv = L <= 2 ? 1 : L <= 4 ? 2 : 3; const pool = OW.filter(a => a[2] <= lv && a[2] >= lv - 1); const a = pick(rnd, pool.length ? pool : OW);
  const t = { type: 'wodd', level: L, q: 'Какое слово лишнее?', why: a[1] }; return finish(rnd, t, a[0][4], a[0].slice(0, 4), 5) }

const TYPES = [
  { id: 'mx', name: 'Матрицы', sub: 'найди недостающую фигуру', f: matrix },
  { id: 'num', name: 'Числовые ряды', sub: 'продолжи последовательность', f: numSeq },
  { id: 'rot', name: 'Повороты фигур', sub: 'пространственное мышление', f: rotate },
  { id: 'nan', name: 'Числовые аналогии', sub: 'найди правило', f: numAn },
  { id: 'let', name: 'Буквенные ряды', sub: 'закономерность в алфавите', f: letSeq },
  { id: 'odd', name: 'Лишнее число', sub: 'что объединяет остальные', f: oddNum },
  { id: 'wan', name: 'Слова: аналогии', sub: 'связи между понятиями', f: wAn },
  { id: 'wodd', name: 'Слова: лишнее', sub: 'классификация', f: wOdd },
  { id: 'calc', name: 'Счёт в уме', sub: 'скорость и внимание', f: calc }];
function make(type, level, rnd) { const T = TYPES.find(t => t.id === type); return T.f(Math.max(1, Math.min(6, level)), rnd || Math.random) }
G.IQGEN = { TYPES, make };
})(typeof window !== 'undefined' ? window : globalThis);
