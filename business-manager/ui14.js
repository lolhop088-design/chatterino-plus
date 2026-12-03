'use strict';
/* БІЗНЕС ІМПЕРІЯ — v4.3: об’єднані розділи (хаби з під-вкладками) і швидка сторінка «Персонал». */

// ---------- Хаби: замість ~50 пунктів меню — 10 розділів із вкладками всередині ----------
const HUBS = [
  ['businesses', '🏪', 'Бізнес', [['businesses', 'Магазини'], ['industry', 'Виробництво'], ['divisions', 'Галузі'], ['cars', 'Авто'], ['tech', 'IT'], ['science', 'Наука'], ['realty', 'Нерухомість']]],
  ['hq', '🏛️', 'Корпорація', [['hq', 'Штаб'], ['staff', 'Персонал'], ['mycos', 'Мої компанії'], ['goals', 'Цілі']]],
  ['finance', '💼', 'Фінанси', [['finance', 'Звіти'], ['forecast', 'Прогноз'], ['bank', 'Банк'], ['fincenter', 'Фінцентр'], ['stocks', 'Біржа'], ['ventures', 'Стартапи'], ['stateinv', 'Держпрограми']]],
  ['rivals', '⚔️', 'Конкуренція', [['rivals', 'Конкуренти'], ['corpwar', 'Війна корпорацій'], ['antitrust', 'Антимонополія']]],
  ['world', '🌐', 'Світ і міста', [['world', 'Економіка світу'], ['globe', 'Карта світу'], ['regions', 'Регіони'], ['citydev', 'Розвиток міст']]],
  ['news', '📰', 'Новини', [['notifications', 'Сповіщення'], ['crisis', 'Кризи'], ['news', 'Стрічка'], ['newsroom', 'Термінал'], ['chronicle', 'Історія']]],
  ['politics', '🗳️', 'Влада', [['politics', 'Політика'], ['power', 'Влада й податки'], ['gov', 'Уряд'], ['investigations', 'Суди']]],
  ['media', '📡', 'Вплив', [['media', 'Медіа'], ['opinion', 'Суспільна думка'], ['underworld', 'Кримінал'], ['security', 'Безпека']]],
  ['personal', '🧑‍💼', 'Особисте', [['personal', 'Кабінет'], ['life', 'Життя'], ['clubs', 'Спорт-клуби'], ['sponsor', 'Спонсорство']]],
  ['settings', '⚙️', 'Гра', [['settings', 'Налаштування'], ['admin', 'Адмін']]],
].map(([head, icon, name, tabs]) => ({ head, icon, name, tabs: tabs.filter(([id]) => VIEWS[id]) }));
const HUB_OF = {};
for (const h of HUBS) for (const [id] of h.tabs) HUB_OF[id] = h;
HUB_OF.biz = HUB_OF.businesses; HUB_OF.fac = HUB_OF.industry;

// Меню: лишаємо тільки голови хабів і самостійні розділи
for (let i = NAV.length - 1; i >= 0; i--) {
  const id = NAV[i][0], h = HUB_OF[id];
  if (!h) continue;
  if (h.head !== id) NAV.splice(i, 1);
  else if (!NAV[i][3]) { NAV[i][1] = h.icon; NAV[i][2] = h.name; }
}
for (const h of HUBS) if (!NAV.some((x) => x[0] === h.head)) NAV.push([h.head, h.icon, h.name, false]);
// «Топ компаній» — окремий пункт меню одразу після «Фінансів»
{ const i = NAV.findIndex((x) => x[0] === 'ranking'); const r = i >= 0 ? NAV.splice(i, 1)[0] : ['ranking', '🥇', 'Топ компаній', false]; NAV.splice(NAV.findIndex((x) => x[0] === 'finance') + 1, 0, r); }
NAV_GROUPS.length = 0;
NAV_GROUPS.push(['Імперія', ['home', 'empire', 'dashboard', 'map', 'achievements']], ['Бізнес', ['businesses', 'hq']], ['Гроші й ринок', ['finance', 'ranking', 'rivals']], ['Світ', ['world', 'news']], ['Влада й вплив', ['politics', 'media']], ['Особисте', ['personal', 'settings']]);

// Під-вкладки хабу над кожним його розділом
function hubStrip(id) {
  const h = HUB_OF[id];
  if (!h || h.tabs.length < 2) return '';
  const cur = id === 'biz' ? 'businesses' : id === 'fac' ? 'industry' : id;
  return `<div class="hubnav"><span class="hubname">${h.icon} ${h.name}</span>${h.tabs.map(([v, n]) => `<button class="${cur === v ? 'on' : ''}" data-act="nav" data-v="${v}">${n}</button>`).join('')}</div>`;
}
for (const id of Object.keys(HUB_OF)) {
  if (id === 'biz' || id === 'fac' || !VIEWS[id]) continue;
  const f = VIEWS[id];
  VIEWS[id] = function () { const html = f.apply(this, arguments); return typeof html === 'string' ? hubStrip(id) + html : html; };
}
// У «терміналі» свої вкладки дублювали хаб — прибираємо їх
if (typeof termHead === 'function') {
  const _th = termHead;
  termHead = function (cur) { return _th(cur).replace(/<div class="tabs termtabs">[\s\S]*?<\/div><\/div>$/, '</div>'); };
}
// Активний пункт меню — голова хабу
const _renderNav14 = renderNav;
renderNav = function () {
  const v = state.ui.view, h = HUB_OF[v];
  if (!h || h.head === v) return _renderNav14();
  state.ui.view = h.head;
  try { _renderNav14(); } finally { state.ui.view = v; }
};
// Плитки «Головної»: замість десятків розділів — хаби
for (const c of HOME_CATS) c.views = [...new Set(c.views.map((v) => (HUB_OF[v] ? HUB_OF[v].head : v)))];
for (const h of HUBS) if (!VIEW_DESC[h.head]) VIEW_DESC[h.head] = h.tabs.map(([, n]) => n).join(' · ');

// ---------- Персонал: швидкий список зі сторінками й фільтрами ----------
const STAFF_PAGE = 30;
function staffTeamCard() {
  const fu = state.ui.stUnit && unitById(state.ui.stUnit) ? state.ui.stUnit : '', fr = ROLES[state.ui.stRole] ? state.ui.stRole : '', sort = state.ui.stSort || 'skill';
  let list = state.staff.filter((p) => (!fu || p.unit === fu) && (!fr || p.role === fr));
  const key = { skill: (p) => -p.skill, morale: (p) => p.morale, wage: (p) => -p.wage, under: (p) => p.wage / Math.max(0.1, marketWage(p)) }[sort] || ((p) => -p.skill);
  list = list.slice().sort((a, b) => key(a) - key(b));
  const pages = Math.max(1, Math.ceil(list.length / STAFF_PAGE)), pg = clamp(state.ui.stPage || 0, 0, pages - 1);
  const rows = list.slice(pg * STAFF_PAGE, (pg + 1) * STAFF_PAGE);
  const low = state.staff.filter((p) => p.morale < 40).length, under = state.staff.filter((p) => p.wage < marketWage(p)).length;
  const avgM = state.staff.length ? sum(state.staff, (p) => p.morale) / state.staff.length : 0;
  const units = [...state.biz, ...state.fac];
  const unitSel = `<select data-change="stUnit"><option value="">Усі об’єкти (${units.length})</option>${units.map((u) => `<option value="${u.id}" ${fu === u.id ? 'selected' : ''}>${u.kind ? FACILITIES[u.kind].icon : TYPES[u.type].icon} ${esc(u.name)} (${staffOf(u).length})</option>`).join('')}</select>`;
  const roleSel = `<select data-change="stRole"><option value="">Усі ролі</option>${Object.entries(ROLES).map(([k, n]) => `<option value="${k}" ${fr === k ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  const sortSel = `<select data-change="stSort">${[['skill', 'за навичкою'], ['morale', 'спершу незадоволені'], ['wage', 'за зарплатою'], ['under', 'спершу недоплачені']].map(([k, n]) => `<option value="${k}" ${sort === k ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  const pager = pages > 1 ? `<div class="row between" style="margin-top:8px"><button class="btn sm" ${pg ? '' : 'disabled'} data-act="stPage" data-v="${pg - 1}">‹ Назад</button><small>Сторінка ${pg + 1} з ${pages} · ${list.length} осіб</small><button class="btn sm" ${pg < pages - 1 ? '' : 'disabled'} data-act="stPage" data-v="${pg + 1}">Далі ›</button></div>` : '';
  return `<div class="kpis">${kpi('Працівників', state.staff.length)}${kpi('Середня мораль', avgM.toFixed(0), avgM < 50 ? 'neg' : 'pos')}${kpi('Незадоволених', low, low ? 'neg' : '')}${kpi('Платите нижче ринку', under, under ? 'neg' : '')}</div>
  <div class="card"><div class="row wrap">${unitSel}${roleSel}${sortSel}</div>
  ${under ? `<div class="row wrap" style="margin-top:6px"><button class="btn sm" data-act="stRaiseUnder">Підняти всім недоплаченим до ринку</button></div>` : ''}
  <div class="table-wrap"><table><thead><tr><th>Працівник</th><th>Навичка</th><th>Мораль</th><th>Ставка</th><th></th></tr></thead><tbody>${rows.map((p) => { const u = unitById(p.unit); return `<tr><td>${esc(p.name)}<br><small>${ROLES[p.role]} · ${u ? esc(u.name) : '—'}</small></td><td>${skillDots(p.skill)}</td><td>${bar(p.morale)}<small>${p.morale.toFixed(0)}</small></td><td>${money(p.wage, 1)}<br><small class="${p.wage < marketWage(p) ? 'neg' : 'muted'}">ринок ${money(marketWage(p), 1)}</small></td><td><div class="row nowrap"><button class="btn sm" data-act="raise" data-id="${p.id}">+10%</button><button class="btn sm" data-act="stMove" data-id="${p.id}" aria-label="Перевести">⇄</button><button class="btn danger sm" data-act="fire" data-id="${p.id}">✕</button></div></td></tr>`; }).join('') || '<tr><td colspan="5" class="muted">Нікого за цим фільтром.</td></tr>'}</tbody></table></div>${pager}</div>`;
}
Object.assign(CHANGE, {
  stUnit: (el) => { state.ui.stUnit = el.value; state.ui.stPage = 0; },
  stRole: (el) => { state.ui.stRole = el.value; state.ui.stPage = 0; },
  stSort: (el) => { state.ui.stSort = el.value; state.ui.stPage = 0; },
});
Object.assign(ACT, {
  stPage: (d) => { state.ui.stPage = +d.v; document.getElementById('main').scrollTop = 0; },
  stMove: (d) => {
    const p = state.staff.find((x) => x.id === d.id); if (!p) return;
    const free = [...state.biz, ...state.fac].filter((u) => u.id !== p.unit && staffOf(u).length < maxStaff(u));
    showModal(`<h2>⇄ Перевести: ${esc(p.name)}</h2><p class="muted">${ROLES[p.role]} · навичка ${p.skill.toFixed(1)}. Показано лише об’єкти з вільними місцями.</p>${free.length ? `<select id="stTo">${free.map((u) => `<option value="${u.id}">${u.kind ? FACILITIES[u.kind].icon : TYPES[u.type].icon} ${esc(u.name)} (${staffOf(u).length}/${maxStaff(u)})</option>`).join('')}</select>` : '<p>Вільних місць ніде немає.</p>'}<div class="row end"><button class="btn" data-act="modalClose">Скасувати</button>${free.length ? `<button class="btn primary" data-act="stMoveDo" data-id="${p.id}">Перевести</button>` : ''}</div>`);
    return 'norender';
  },
  stMoveDo: (d) => { const s = document.getElementById('stTo'); if (s) transfer(d.id, s.value); hideModal(); },
  stRaiseUnder: () => {
    let n = 0;
    for (const p of state.staff) { const m = marketWage(p); if (p.wage < m) { p.wage = +m.toFixed(1); p.morale = Math.min(100, p.morale + 8); n++; } }
    toast(`Зарплату підвищено до ринкової: ${n} працівникам.`, 'good');
  },
});

// ---------- 🥇 Топ компаній 2.0 ----------
// Щоденний знімок місць: стрілки зміни позицій і графік вашого місця
HOOKS.day.push(function rankDaily() {
  const rows = companyRanking(), R = state.rankHist || (state.rankHist = { snaps: [], me: [] });
  const snap = {};
  rows.forEach((r, i) => { snap[r.me ? 'me' : r.co.id] = i + 1; });
  R.snaps.push({ d: state.day, s: snap }); if (R.snaps.length > 31) R.snaps.shift();
  R.me.push({ d: state.day, r: snap.me, cap: rows.find((r) => r.me).cap }); if (R.me.length > 365) R.me.shift();
});
function rankAgo(days) { const R = state.rankHist; if (!R || !R.snaps.length) return null; return R.snaps[Math.max(0, R.snaps.length - 1 - days)].s; }
const RANK_PAGE = 20;
VIEWS.ranking = function () {
  const all = companyRanking(), meIdx = all.findIndex((r) => r.me), me = all[meIdx];
  all.forEach((r, i) => { r.rank = i + 1; r.key = r.me ? 'me' : r.co.id; });
  const wk = rankAgo(7) || {}, subs = subsidiaries(), U = state.ui;
  const f = U.rankSector || 'all', sort = U.rankSort || 'cap';
  const chg30 = (r) => { if (!r.co) { const R = state.rankHist && state.rankHist.me; const o = R && R.length > 1 ? R[Math.max(0, R.length - 31)].cap : r.cap; return o ? r.cap / o - 1 : 0; } const h = r.co.hist; return h.length > 1 ? r.co.price / h[Math.max(0, h.length - 31)] - 1 : 0; };
  let rows = all.filter((r) => f === 'all' || (f === 'subs' ? r.co && isSub(r.co) : f === 'buy' ? r.co && !isSub(r.co) && state.cash >= takeoverPrice(r.co) : r.co && r.co.sector === f) || (r.me && f === 'all'));
  if (sort === 'profit') rows.sort((a, b) => (b.profit || 0) - (a.profit || 0));
  else if (sort === 'growth') rows.sort((a, b) => chg30(b) - chg30(a));
  const pages = Math.max(1, Math.ceil(rows.length / RANK_PAGE));
  let pg = clamp(U.rankPage || 0, 0, pages - 1);
  if (U.rankJump) { const k = rows.findIndex((r) => r.me); if (k >= 0) pg = Math.floor(k / RANK_PAGE); U.rankJump = false; U.rankPage = pg; }
  const arrow = (r) => { const o = wk[r.key]; if (!o || o === r.rank) return '<small class="muted">•</small>'; return o > r.rank ? `<small class="pos">▲${o - r.rank}</small>` : `<small class="neg">▼${r.rank - o}</small>`; };
  const ahead = meIdx > 0 ? all[meIdx - 1] : null, gap = ahead ? ahead.cap - me.cap : 0;
  const myWeek = wk.me ? wk.me - me.rank : 0;
  const medal = ['🥇', '🥈', '🥉'];
  const podium = `<div class="podium">${[1, 0, 2].map((i) => all[i]).filter(Boolean).map((r) => `<div class="pod p${r.rank} ${r.me ? 'mine' : ''}"><span class="pm">${medal[r.rank - 1]}</span><b>${esc(r.name)}</b><small>${moneyK(r.cap)}</small><div class="pbar"></div></div>`).join('')}</div>`;
  const sectors = [...new Set(aliveCos().map((c) => c.sector))];
  const chips = [['all', 'Усі'], ['subs', `Мої дочірні (${subs.length})`], ['buy', 'Можна поглинути'], ...sectors.map((s) => [s, SECTORS[s].name])];
  const list = rows.slice(pg * RANK_PAGE, (pg + 1) * RANK_PAGE).map((r) => {
    const sub = r.co && isSub(r.co), c30 = chg30(r);
    let act = '';
    if (sub) { const p = r.co.payout == null ? 1 : r.co.payout; act = `<div class="trade"><span class="muted">Виплата:</span>${[[1, '100%'], [0.5, '50%'], [0, '0%']].map(([v, l]) => `<button class="chip ${p === v ? 'on' : ''}" data-act="payout" data-id="${r.co.id}" data-v="${v}">${l}</button>`).join('')}<button class="btn sm" data-act="nav" data-v="mycos">Керувати</button></div>`; }
    else if (r.co) { const tp = takeoverPrice(r.co); act = `<div class="trade"><button class="btn sm ${state.cash >= tp ? 'primary' : ''}" ${state.cash < tp ? 'disabled' : ''} data-act="acquire" data-id="${r.co.id}">🦈 Поглинути · ${moneyK(tp)}</button>${state.portfolio[r.co.id] ? `<small class="muted">у вас ${state.portfolio[r.co.id].qty} акцій</small>` : ''}</div>`; }
    return `<div class="rrow ${r.me || sub ? 'mine' : ''}"><div class="rk"><b>${r.rank <= 3 ? medal[r.rank - 1] : '#' + r.rank}</b>${arrow(r)}</div><div class="rn"><b>${esc(r.name)}</b>${r.me ? ' <span class="tag good">ви</span>' : sub ? ' <span class="tag good">дочірня</span>' : ''}<br><small class="muted">${r.sector} · точок ${r.shops} · ${(r.profit || 0) >= 0 ? '' : '<span class="neg">'}${moneyK(r.profit || 0)}/день${(r.profit || 0) >= 0 ? '' : '</span>'}${r.co && !sub ? influenceNote(r.co) : ''}</small></div><div class="rv"><b>${moneyK(r.cap)}</b><br><small class="${c30 >= 0 ? 'pos' : 'neg'}">${c30 >= 0 ? '+' : ''}${pct(c30, 1)} / 30д</small></div>${r.co ? spark(r.co.hist.slice(-30), 60, 22) : ''}${act}</div>`;
  }).join('');
  const pager = pages > 1 ? `<div class="row between" style="margin-top:8px"><button class="btn sm" ${pg ? '' : 'disabled'} data-act="rankPage" data-v="${pg - 1}">‹ Назад</button><small>${pg * RANK_PAGE + 1}–${Math.min(rows.length, (pg + 1) * RANK_PAGE)} з ${rows.length}</small><button class="btn sm" ${pg < pages - 1 ? '' : 'disabled'} data-act="rankPage" data-v="${pg + 1}">Далі ›</button></div>` : '';
  const RH = (state.rankHist && state.rankHist.me) || [];
  const html = `<h1>🥇 Топ компаній</h1>
    <div class="kpis">${kpi('Ваше місце', '#' + me.rank, me.rank <= 3 ? 'pos' : '', `з ${all.length}${myWeek ? ` · ${myWeek > 0 ? '▲' : '▼'}${Math.abs(myWeek)} за тиждень` : ''}`)}${kpi('Ваша вартість', moneyK(me.cap), '', state.ipo ? 'ринкова капіталізація' : 'чистий капітал')}${kpi('До наступного місця', ahead ? moneyK(gap) : '—', '', ahead ? `обігнати «${esc(ahead.name)}»` : 'ви лідер 👑')}${kpi('Дочірні', subs.length, '', `прибуток ${moneyK(sum(subs, (c) => c.subToday || 0))}/день`)}</div>
    ${podium}
    ${RH.length > 2 ? chartBox('chRank', [{ data: RH.map((x) => -x.r), color: '#e0a42a', name: 'Місце (вгору — краще)' }], RH.map((x) => String(x.d)), '📈 Ваше місце в рейтингу', (v) => (v > -0.5 ? '' : '#' + Math.round(-v))) : ''}
    <div class="card"><div class="chips filter">${chips.map(([k, n]) => `<button class="chip ${f === k ? 'on' : ''}" data-act="rankSector" data-v="${k}">${n}</button>`).join('')}</div>
      <div class="row wrap" style="margin:6px 0"><select data-change="rankSort">${[['cap', 'за вартістю'], ['profit', 'за прибутком'], ['growth', 'за зростанням 30 днів']].map(([k, n]) => `<option value="${k}" ${sort === k ? 'selected' : ''}>Сортувати ${n}</option>`).join('')}</select>${f === 'all' && sort === 'cap' ? '<button class="btn sm" data-act="rankMe">📍 Де я?</button>' : ''}</div>
      <div class="rlist">${list || '<p class="muted">Немає компаній за цим фільтром.</p>'}</div>${pager}
      <small class="muted">Поглинання — викуп 100% з премією 30% до капіталізації. Дочірні не конкурують з вашими точками, прибуток іде вам. Стрілки — зміна місця за тиждень.</small></div>`;
  return decorateView('ranking', html);
};
Object.assign(ACT, {
  rankSector: (d) => { state.ui.rankSector = d.v; state.ui.rankPage = 0; },
  rankPage: (d) => { state.ui.rankPage = +d.v; document.getElementById('main').scrollTop = 0; },
  rankMe: () => { state.ui.rankJump = true; },
});
Object.assign(CHANGE, { rankSort: (el) => { state.ui.rankSort = el.value; state.ui.rankPage = 0; } });
VIEW_DESC.ranking = 'рейтинг, подіум і поглинання';
