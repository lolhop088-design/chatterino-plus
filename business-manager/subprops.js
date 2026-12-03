'use strict';
/* БІЗНЕС ІМПЕРІЯ — v5.4: пропозиції директорів дочірніх компаній (механіка від Claude).
   Раз на кілька днів директор однієї з дочірніх приходить з ідеєю: розширити мережу, виплатити дивіденди,
   запустити рекламу чи погасити борг. Ви погоджуєте або відмовляєте; успіх залежить від рівня директора. */

const SP_KINDS = {
  expand: { icon: '🏗️', name: 'Розширення мережі' },
  modern: { icon: '⚙️', name: 'Модернізація' },
  dividend: { icon: '💸', name: 'Спецдивіденд' },
  promo: { icon: '📣', name: 'Рекламна кампанія' },
  debt: { icon: '🧾', name: 'Погашення боргу' },
};
function spState() { if (!state.subProps) state.subProps = []; return state.subProps; }
function spMake(co) {
  const mcap = Math.max(1, coMcap(co)), d = ownDirector(co), opts = [];
  opts.push(TYPES[co.sector] ? 'expand' : 'modern', 'promo');
  if (co.cash > mcap * 0.02) opts.push('dividend', 'dividend');
  if ((co.debt || 0) > mcap * 0.02) opts.push('debt');
  const kind = pick(opts), p = {
    id: uid(), co: co.id, kind, day: state.day, until: state.day + 6, chance: clamp(0.45 + d.skill * 0.1, 0.4, 0.95),
  };
  if (kind === 'expand') { p.cost = Math.round(mcap * 0.06); p.text = `Відкрити нові точки в кожному вашому місті. Директор оцінює шанс успіху в ${Math.round(p.chance * 100)}%.`; }
  if (kind === 'modern') { p.cost = Math.round(mcap * 0.06); p.text = `Оновити обладнання й процеси: +масштаб компанії. Шанс успіху ${Math.round(p.chance * 100)}%.`; }
  if (kind === 'promo') { p.cost = Math.round(mcap * 0.025); p.text = `Велика рекламна кампанія бренду: зростання котирувань і прибутку. Шанс успіху ${Math.round(p.chance * 100)}%.`; }
  if (kind === 'dividend') { p.gain = Math.round(co.cash * 0.35); p.text = `Виплатити вам ${money(p.gain)} з каси компанії. Якщо відмовитеся — гроші реінвестують у розвиток (+масштаб).`; }
  if (kind === 'debt') { p.cost = Math.round(Math.min(co.debt, mcap * 0.05)); p.text = `Погасити частину боргу компанії вашими коштами — ринок оцінить зниження ризику.`; }
  return p;
}
function spResolve(id, yes) {
  const L = spState(), p = L.find((x) => x.id === id); if (!p) return;
  const co = coById(p.co);
  state.subProps = L.filter((x) => x !== p);
  if (!co || !co.alive || !isSub(co)) return;
  const K = SP_KINDS[p.kind], mcap = Math.max(1, coMcap(co));
  if (!yes) {
    if (p.kind === 'dividend') { co.scale *= 1.015; log(`${K.icon} «${co.name}»: дивіденди реінвестовано в розвиток (+1,5% масштабу).`); }
    else log(`${K.icon} «${co.name}»: ви відхилили «${K.name.toLowerCase()}».`);
    return;
  }
  if (p.cost) { if (state.cash < p.cost) return toast(`Потрібно ${money(p.cost)}.`, 'bad'); book('capex', -p.cost); co.invested = (co.invested || 0) + p.cost; }
  const ok = Math.random() < p.chance;
  if (p.kind === 'dividend') { const a = Math.min(p.gain, Math.max(0, co.cash)); co.cash -= a; book('subsidiary', a); co.price *= 0.985; log(`💸 «${co.name}» виплатила вам спецдивіденд ${money(a)}.`, 'good'); return true; }
  if (p.kind === 'debt') { co.debt = Math.max(0, co.debt - p.cost); co.price *= 1 + (p.cost / mcap) * 0.8; log(`🧾 Борг «${co.name}» зменшено на ${money(p.cost)} — акції подорожчали.`, 'good'); return true; }
  if (p.kind === 'expand') {
    if (ok) { const n0 = state.lots.filter((l) => l.npc && l.npc.co === co.id).length; seedShops(co, 1); const n = state.lots.filter((l) => l.npc && l.npc.co === co.id).length - n0; co.scale *= 1.05; co.price *= 1.03; log(`🏗️ «${co.name}» відкрила ${n} нових точок — масштаб +5%.`, 'good'); }
    else { co.scale *= 1.01; log(`🏗️ Розширення «${co.name}» пробуксувало: відкрити вдалося майже нічого (+1% масштабу).`, 'bad'); }
  }
  if (p.kind === 'modern') { co.scale *= ok ? 1.07 : 1.015; if (ok) co.eff = clamp((co.eff || 1) * 1.02, 0.6, 1.6); log(ok ? `⚙️ Модернізація «${co.name}» вдалася: масштаб +7%.` : `⚙️ Модернізація «${co.name}» затягнулася: лише +1,5%.`, ok ? 'good' : 'bad'); }
  if (p.kind === 'promo') { if (ok) { co.price *= 1.05; co.ema = (co.ema || 0) + Math.abs(co.ema || 0) * 0.1; } log(ok ? `📣 Реклама «${co.name}» вистрілила: акції +5%.` : `📣 Кампанія «${co.name}» пройшла непомітно.`, ok ? 'good' : 'bad'); }
  return ok;
}
HOOKS.day.push(function subPropsDaily() {
  const subs = subsidiaries(); if (!subs.length) { state.subProps = []; return; }
  const L = spState();
  for (const p of L.slice()) if (p.until < state.day || !subs.some((c) => c.id === p.co)) spResolve(p.id, false);
  if (state.day % 4 || spState().length >= 3) return;
  const free = subs.filter((c) => !state.subProps.some((p) => p.co === c.id)); if (!free.length) return;
  const co = pick(free), p = spMake(co); state.subProps.push(p);
  log(`📨 Директор «${co.name}» пропонує: ${SP_KINDS[p.kind].name.toLowerCase()}. Рішення — на головному екрані або в «Мої компанії».`);
  if (typeof notify === 'function') notify('imp', 'sp-' + p.id, `Директор «${co.name}» пропонує: ${SP_KINDS[p.kind].name.toLowerCase()}${p.cost ? ` (${moneyK(p.cost)})` : p.gain ? ` (+${moneyK(p.gain)} вам)` : ''}. Рішення — на головному екрані.`, 'home', 6);
});

function spCard() {
  const L = spState(); if (!L.length) return '';
  return `<div class="card leasebox"><b>📨 Пропозиції директорів (${L.length})</b>${L.map((p) => { const co = coById(p.co), K = SP_KINDS[p.kind]; if (!co) return ''; return `<div class="spitem"><div class="row between"><b>${K.icon} ${K.name} · ${esc(co.name)}</b><small class="muted">ще ${Math.max(0, p.until - state.day)} дн.</small></div><small>${p.text}</small>
    <div class="row wrap" style="margin-top:6px"><button class="btn sm primary" data-act="spYes" data-id="${p.id}">${p.cost ? `Погодити · ${money(p.cost)}` : 'Погодити'}</button><button class="btn sm" data-act="spNo" data-id="${p.id}">Відмовити</button></div></div>`; }).join('')}</div>`;
}
Object.assign(ACT, { spYes: (d) => { spResolve(d.id, true); }, spNo: (d) => { spResolve(d.id, false); } });
// Головний екран: компактна картка з кнопками рішення
const _homeSP = VIEWS.home;
VIEWS.home = function () {
  const html = _homeSP.apply(this, arguments), L = spState(); if (!L.length) return html;
  const card = `<div class="card leasebox hsp"><div class="row between"><b>📨 Пропозиції директорів (${L.length})</b><button class="btn ghost sm" data-act="nav" data-v="mycos">Усі →</button></div>${L.slice(0, 2).map((p) => { const co = coById(p.co), K = SP_KINDS[p.kind]; if (!co) return ''; return `<div class="spitem"><b>${K.icon} ${K.name}</b> · <small>${esc(co.name)} · ще ${Math.max(0, p.until - state.day)} дн.</small><br><small class="muted">${p.text}</small>
    <div class="row wrap" style="margin-top:6px"><button class="btn sm primary" data-act="spYes" data-id="${p.id}">${p.cost ? `Погодити · ${moneyK(p.cost)}` : 'Погодити'}</button><button class="btn sm" data-act="spNo" data-id="${p.id}">Відмовити</button></div></div>`; }).join('')}</div>`;
  const i = html.indexOf('<div class="hgrid"'); return i < 0 ? html + card : html.slice(0, i) + card + html.slice(i);
};
const _mycosSP = VIEWS.mycos;
VIEWS.mycos = function () {
  const html = _mycosSP.apply(this, arguments), card = spCard(); if (!card) return html;
  const i = html.indexOf('<div class="card">'); return i < 0 ? html + card : html.slice(0, i) + card + html.slice(i);
};
