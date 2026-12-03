'use strict';
/* БІЗНЕС ІМПЕРІЯ — v5.3: передача власних точок дочірнім компаніям — в оренду або повністю. */

Object.assign(LEDGER, {
  leaseRent: { name: 'Оренда від дочірніх компаній', kind: 'inc' },
  leaseOps: { name: 'Результат точок, зданих дочірнім', kind: 'exp' },
});
const LEASE_LEVELS = [[0.5, 'Пільгова', 'дочірня швидше росте'], [0.75, 'Ринкова', 'баланс'], [1, 'Висока', 'майже весь прибуток вам']];

function bizAvgProfit(b) { const h = (b.history || []).slice(-7); return h.length ? sum(h, (x) => x.profit) / h.length : 0; }
const leaseRentFor = (b, pct) => Math.round(Math.max(150 * priceLvl(), bizAvgProfit(b)) * pct);
const leasedBy = (co) => state.biz.filter((b) => b.lease && b.lease.co === co.id);

/** Здати власну точку в оренду дочірній компанії: вона керує точкою й забирає прибуток, вам — фіксована оренда щодня. */
function leaseToSub(bizId, coId, pct) {
  const b = bizById(bizId), co = coById(coId);
  if (!b || !co || !isSub(co) || !co.alive) return toast('Оберіть свою дочірню компанію.', 'bad');
  const rent = leaseRentFor(b, pct);
  b.lease = { co: co.id, rent, pct, since: state.day, total: 0, ops: 0 };
  b.manager = true;
  log(`🏢 «${b.name}» здано в оренду «${co.name}» за ${money(rent)}/день.`, 'good');
  return true;
}
function endLease(bizId, why) {
  const b = bizById(bizId); if (!b || !b.lease) return;
  const co = coById(b.lease.co);
  delete b.lease;
  log(`🔑 «${b.name}» повернуто під ваше управління${co ? ` від «${co.name}»` : ''}${why ? ': ' + why : '.'}`, why ? 'bad' : 'good');
}
/** Віддати точку дочірній повністю: ділянка стає точкою дочірньої, її вартість іде в капітал компанії. */
function giveToSub(bizId, coId) {
  const b = bizById(bizId), co = coById(coId);
  if (!b || !co || !isSub(co) || !co.alive) return toast('Оберіть свою дочірню компанію.', 'bad');
  const lot = lotOf(b), v = bizValue(b), mcap = Math.max(1, coMcap(co));
  state.staff = state.staff.filter((p) => p.unit !== b.id);
  if (typeof staffDirty === 'function') staffDirty();
  lot.owner = null; lot.ownerKind = null; lot.npc = { co: co.id, type: b.type };
  state.biz = state.biz.filter((x) => x !== b);
  co.invested = (co.invested || 0) + v;
  co.cash += stockValue(b) * 0.6;
  co.scale *= 1 + Math.min(0.25, (v / mcap) * 0.6);
  co.given = (co.given || 0) + 1;
  log(`🎁 «${b.name}» передано «${co.name}» (оцінка ${money(v)}): точка тепер працює під її брендом, персонал перейшов до неї.`, 'good');
  if (state.ui.view === 'biz' && state.ui.bizId === b.id) state.ui.view = 'businesses';
  return true;
}

HOOKS.day.push(function leaseDaily() {
  for (const b of state.biz.slice()) {
    if (!b.lease) continue;
    const co = coById(b.lease.co);
    if (!co || !co.alive || !isSub(co)) { endLease(b.id, 'орендар більше не ваша компанія'); continue; }
    const profit = b.yest ? b.yest.profit || 0 : 0, rent = b.lease.rent;
    book('leaseOps', -profit); // результат точки переходить орендарю
    book('leaseRent', rent);
    co.cash += profit - rent;
    co.ema = (co.ema || 0) * 0.95 + (profit - rent) * 0.05;
    b.lease.total += rent; b.lease.ops += profit - rent; b.lease.last = profit - rent;
    if (co.cash < -rent * 30) endLease(b.id, `«${co.name}» не тягне оренду (збитки ${money(-co.cash)})`);
  }
});

// ---------- Інтерфейс ----------
function subPicker(id, sel) { return `<select id="${id}">${subsidiaries().map((c) => `<option value="${c.id}" ${sel === c.id ? 'selected' : ''}>${esc(c.name)} · ${SECTORS[c.sector] ? SECTORS[c.sector].name : ''}</option>`).join('')}</select>`; }
function leaseCard(b) {
  const subs = subsidiaries();
  if (b.lease) {
    const co = coById(b.lease.co), L = b.lease;
    return `<div class="card"><div class="row between"><b>🏢 В оренді у «${co ? esc(co.name) : '?'}»</b><span class="tag good">з дня ${L.since}</span></div>
      <div class="kpis">${kpi('Оренда вам', money(L.rent) + '/день')}${kpi('Їхній результат учора', money(L.last || 0), (L.last || 0) < 0 ? 'neg' : 'pos')}${kpi('Отримано оренди', moneyK(L.total))}</div>
      <p class="muted">Точкою керує дочірня компанія: її прибуток чи збиток іде їй, вам — фіксована оренда щодня.</p>
      <div class="row wrap"><button class="btn sm" data-act="leaseEnd" data-id="${b.id}">🔑 Повернути собі</button><button class="btn sm danger" data-act="giveSub" data-id="${b.id}" data-co="${L.co}">🎁 Віддати їй повністю</button></div></div>`;
  }
  if (!subs.length) return `<div class="card"><b>🏢 Передати дочірній компанії</b><p class="muted">Поки немає дочірніх компаній. Купіть конкурента в «Топ компаній» — і зможете здавати або віддавати йому свої точки.</p></div>`;
  return `<div class="card"><b>🏢 Передати дочірній компанії</b><p class="muted">Здати — дочірня керує точкою й забирає її прибуток, вам щодня фіксована оренда (від середнього прибутку за тиждень, ${money(bizAvgProfit(b))}/день). Віддати повністю — точка переходить у її мережу, вартість (${moneyK(bizValue(b))}) іде в капітал дочірньої.</p>
    <div class="row wrap">${subPicker('leaseCo-' + b.id)}</div>
    <div class="row wrap" style="margin-top:6px">${LEASE_LEVELS.map(([p, n, d]) => `<button class="btn sm primary" data-act="leaseDo" data-id="${b.id}" data-v="${p}" title="${d}">Здати · ${n} ${money(leaseRentFor(b, p))}/день</button>`).join('')}<button class="btn sm danger" data-act="giveSub" data-id="${b.id}">🎁 Віддати повністю</button></div></div>`;
}
function leaseModal(coId) {
  const co = coById(coId); if (!co) return;
  const mine = state.biz.filter((b) => !b.lease);
  showModal(`<h2>📦 Передати точки «${esc(co.name)}»</h2><p class="muted">Позначте свої точки. «Здати» — вам щодня оренда, «Віддати» — точки переходять у її мережу назавжди.</p>
    <div class="row wrap"><button class="btn sm" data-act="lsAll" data-v="1">Усі</button><button class="btn sm" data-act="lsAll" data-v="loss">Лише збиткові</button><button class="btn sm" data-act="lsAll" data-v="0">Жодної</button></div>
    <div class="lslist">${mine.map((b) => { const p = bizAvgProfit(b); return `<label class="row between"><span><input type="checkbox" class="lsChk" value="${b.id}" data-p="${p}"> ${TYPES[b.type].icon} ${esc(b.name)} <small class="muted">${CITIES[lotCityId(lotOf(b))].name}</small></span><small class="${p < 0 ? 'neg' : 'pos'}">${money(p)}/день</small></label>`; }).join('') || '<p class="muted">Немає ваших точок, які можна передати.</p>'}</div>
    <div class="row wrap" style="margin-top:8px"><select id="lsLevel">${LEASE_LEVELS.map(([p, n]) => `<option value="${p}" ${p === 0.75 ? 'selected' : ''}>Оренда: ${n} (${Math.round(p * 100)}% прибутку)</option>`).join('')}</select></div>
    <div class="row end"><button class="btn" data-act="modalClose">Скасувати</button><button class="btn" data-act="lsGive" data-co="${co.id}">🎁 Віддати позначені</button><button class="btn primary" data-act="lsLease" data-co="${co.id}">Здати позначені</button></div>`);
}
const checkedLs = () => [...document.querySelectorAll('.lsChk:checked')].map((x) => x.value);
Object.assign(ACT, {
  leaseDo: (d) => { const s = document.getElementById('leaseCo-' + d.id); if (s) leaseToSub(d.id, s.value, +d.v); },
  leaseEnd: (d) => endLease(d.id),
  giveSub: (d) => {
    const b = bizById(d.id); const s = document.getElementById('leaseCo-' + d.id); const coId = d.co || (s && s.value); const co = coById(coId);
    if (!b || !co) return;
    confirmBox(`Віддати «${esc(b.name)}» компанії «${esc(co.name)}» назавжди? Точка й персонал перейдуть до неї, вартість ${money(bizValue(b))} збільшить її капітал.`, () => { giveToSub(b.id, co.id); render(true); });
  },
  lsOpen: (d) => { leaseModal(d.id); return 'norender'; },
  lsAll: (d) => { for (const c of document.querySelectorAll('.lsChk')) c.checked = d.v === '1' ? true : d.v === 'loss' ? +c.dataset.p < 0 : false; return 'norender'; },
  lsLease: (d) => { const ids = checkedLs(), p = +document.getElementById('lsLevel').value; let n = 0; for (const id of ids) if (leaseToSub(id, d.co, p)) n++; hideModal(); if (n) toast(`Здано в оренду: ${n} точок.`, 'good'); },
  lsGive: (d) => { const ids = checkedLs(), co = coById(d.co); if (!ids.length || !co) return 'norender'; confirmBox(`Віддати ${ids.length} точок «${esc(co.name)}» назавжди?`, () => { let n = 0; for (const id of ids) if (giveToSub(id, d.co)) n++; toast(`Передано «${co.name}»: ${n} точок.`, 'good'); render(true); }); },
});

// Сторінка точки: картка передачі на вкладці «Огляд»
const _bizV16 = VIEWS.biz;
VIEWS.biz = function () {
  const html = _bizV16.apply(this, arguments), b = bizById(state.ui.bizId);
  if (!b || (state.ui.tab && state.ui.tab !== 'overview')) return html;
  return html + leaseCard(b);
};
// «Мої компанії»: скільки точок орендує кожна дочірня + кнопка передачі
const _mycosV16 = VIEWS.mycos;
VIEWS.mycos = function () {
  let html = _mycosV16.apply(this, arguments);
  for (const co of subsidiaries()) {
    const L = leasedBy(co), rent = sum(L, (b) => b.lease.rent), ops = sum(L, (b) => b.lease.last || 0);
    const block = `<div class="leasebox"><b>📦 Ваші точки в оренді: ${L.length}</b>${L.length ? ` · оренда вам ${money(rent)}/день · їхній результат учора <span class="${ops < 0 ? 'neg' : 'pos'}">${money(ops)}</span>` : ''}${co.given ? ` · віддано назавжди: ${co.given}` : ''}<div class="row wrap" style="margin-top:6px"><button class="btn sm primary" data-act="lsOpen" data-id="${co.id}">📦 Здати / віддати їй мої точки</button></div></div>`;
    const anchor = `data-act="sellSub" data-id="${co.id}"`;
    const i = html.indexOf(anchor);
    if (i > 0) { const j = html.lastIndexOf('<div style="margin-top:6px">', i); if (j > 0) html = html.slice(0, j) + block + html.slice(j); }
  }
  return html;
};
// Список магазинів: підсумок зданих
const _bizsV16 = VIEWS.businesses;
VIEWS.businesses = function () {
  const html = _bizsV16.apply(this, arguments), L = state.biz.filter((b) => b.lease);
  if (!L.length) return html;
  const card = `<div class="card leasebox"><b>🏢 Здано дочірнім: ${L.length} точок</b> · оренда ${money(sum(L, (b) => b.lease.rent))}/день <small class="muted">— відкрийте точку, щоб повернути її або віддати повністю</small></div>`;
  return html + card;
};
