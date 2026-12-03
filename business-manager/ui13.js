'use strict';
/* БІЗНЕС ІМПЕРІЯ — «Мої компанії» (куплені), «Інвестиції в державу», погодження АМКУ,
   стосунки й спадщина в «Особистому кабінеті». */

NAV.splice(NAV.findIndex((x) => x[0] === 'hq') + 1, 0, ['mycos', '🏢', 'Мої компанії']);
NAV.splice(NAV.findIndex((x) => x[0] === 'fincenter') + 1, 0, ['stateinv', '🏛️', 'Інвестиції в державу']);
if (typeof NAV_GROUPS !== 'undefined') { const b = NAV_GROUPS.find((g) => g[0] === 'Бізнес'); if (b) b[1].splice(b[1].indexOf('hq') + 1, 0, 'mycos'); const f = NAV_GROUPS.find((g) => g[0] === 'Фінанси'); if (f) f[1].splice(2, 0, 'stateinv'); }
Object.assign(VIEW_DESC, { mycos: 'куплені компанії: інвестиції, директори, злиття, поділ', stateinv: 'ОВДП, облігації відбудови, частки держкомпаній' });
Object.assign(VIEW_CAT, { mycos: 'business', stateinv: 'state' });
if (typeof HOME_CATS !== 'undefined') { HOME_CATS.find((c) => c.k === 'business').views.splice(1, 0, 'mycos'); HOME_CATS.find((c) => c.k === 'economy').views.push('stateinv'); }

Object.assign(VIEWS, {
  mycos() {
    const subs = subsidiaries(), G = groupState();
    if (!G.ceoPool.length) refreshCEOs();
    let html = `<h1>🏢 Мої компанії</h1><div class="kpis">${kpi('Компаній', subs.length)}${kpi('Вартість', moneyK(subsidiariesValue()))}${kpi('Прибуток/день', money(sum(subs, (c) => Math.max(0, c.ema || 0))))}</div>`;
    if (!subs.length) return html + '<div class="card"><p class="muted">Ви ще не купили жодної компанії. Купуйте конкурентів у розділі «Топ компаній» або через директора з M&A у штабі.</p></div>';
    // Фільтр за галуззю й сортування (за замовчуванням — групи за галузями)
    const secOf = (co) => (co.mixed && co.mixed.length ? co.mixed : [co.sector]);
    const secs = [...new Set(subs.flatMap(secOf))].filter((x) => SECTORS[x]).sort((a, b) => SECTORS[a].name.localeCompare(SECTORS[b].name, 'uk'));
    const f = secs.includes(state.ui.mcSector) ? state.ui.mcSector : 'all', srt = state.ui.mcSort || 'sector';
    const list = subs.filter((co) => f === 'all' || secOf(co).includes(f));
    const key = { sector: (c) => 0, cap: (c) => -(c.price * c.shares), profit: (c) => -(c.ema || 0), name: (c) => 0 }[srt] || (() => 0);
    list.sort((a, b) => (srt === 'sector' ? (SECTORS[a.sector] ? SECTORS[a.sector].name : '').localeCompare(SECTORS[b.sector] ? SECTORS[b.sector].name : '', 'uk') || (b.price * b.shares - a.price * a.shares) : srt === 'name' ? a.name.localeCompare(b.name, 'uk') : key(a) - key(b)));
    html += `<div class="card"><div class="chips filter">${[['all', `Усі (${subs.length})`], ...secs.map((x) => [x, `${SECTORS[x].name} (${subs.filter((c) => secOf(c).includes(x)).length})`])].map(([k, n]) => `<button class="chip ${f === k ? 'on' : ''}" data-act="mcSector" data-v="${k}">${n}</button>`).join('')}</div>
      <div class="row wrap" style="margin-top:6px"><select data-change="mcSort">${[['sector', 'Групувати за галуззю'], ['cap', 'За капіталізацією'], ['profit', 'За прибутком'], ['name', 'За назвою']].map(([k, n]) => `<option value="${k}" ${srt === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>`;
    let lastSec = null;
    for (const co of list) {
      if (srt === 'sector' && co.sector !== lastSec) { lastSec = co.sector; const grp = list.filter((c) => c.sector === lastSec); html += `<h3 class="navgrp mcgrp">${SECTORS[lastSec] ? SECTORS[lastSec].name : lastSec} <small class="muted">· ${grp.length} · ${moneyK(sum(grp, (c) => c.price * c.shares))}</small></h3>`; }
      const d = ownDirector(co), others = subs.filter((x) => x !== co);
      html += `<div class="card"><div class="row between"><b>${esc(co.name)}</b><span class="tag">${co.mixed ? co.mixed.map((s) => SECTORS[s] ? SECTORS[s].name : s).join(' + ') : SECTORS[co.sector].name}</span></div>
        <div class="kpis">${kpi('Капіталізація', moneyK(co.price * co.shares))}${kpi('Прибуток/день', money(co.ema || 0), (co.ema || 0) < 0 ? 'neg' : 'pos')}${kpi('Масштаб', '×' + co.scale.toFixed(2))}${kpi('Точок', state.lots.filter((l) => l.npc && l.npc.co === co.id).length)}${kpi('Вкладено', moneyK(co.invested || 0))}</div>${spark(co.hist.slice(-40), 160, 26)}
        <p style="margin:6px 0">👔 Директор: <b>${esc(d.name)}</b> ${'★'.repeat(d.skill)}${'☆'.repeat(5 - d.skill)} · ${d.own ? 'залишився від попередніх власників' : `ваш призначенець${d.style ? ', ' + CEO_STYLES[d.style].name.toLowerCase() : ''}`}</p>
        <div class="row wrap"><span class="muted">Інвестувати:</span>${[1e6, 1e7, 1e8].map((v) => `<button class="btn sm primary" ${state.cash < v * priceLvl() ? 'disabled' : ''} data-act="mcInvest" data-id="${co.id}" data-v="${v}">${moneyK(v * priceLvl())}</button>`).join('')}</div>
        <div class="row wrap" style="margin-top:6px"><select id="mcDir-${co.id}"><option value="own">Залишити/повернути їхнього директора</option>${G.ceoPool.map((c) => `<option value="${c.id}">${esc(c.name)} · ${'★'.repeat(c.skill)} · ${CEO_STYLES[c.style].name} · бонус ${moneyK(ceoSalary(c) * 20)}</option>`).join('')}</select><button class="btn sm" data-act="mcDir" data-id="${co.id}">Призначити</button></div>
        <div class="row wrap" style="margin-top:6px">${others.length ? `<select id="mcMerge-${co.id}">${others.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select><button class="btn sm" data-act="mcMerge" data-id="${co.id}">🔗 Приєднати до цієї</button>` : ''}<select id="mcSplit-${co.id}">${[co.sector, ...Object.keys(SECTORS).filter((s) => s !== co.sector)].map((s) => `<option value="${s}">${SECTORS[s].name}</option>`).join('')}</select><button class="btn sm" data-act="mcSplit" data-id="${co.id}">✂️ Розділити (нова — у вибраній галузі)</button></div>
        ${G.subs.length ? `<div class="row wrap" style="margin-top:6px"><select id="mcSub-${co.id}">${G.subs.map((s) => `<option value="${s.id}" ${co.parentSub === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select><button class="btn sm" data-act="mcAttach" data-id="${co.id}">Підпорядкувати дочірній</button></div>` : ''}
        <div style="margin-top:6px"><button class="btn sm danger" data-act="sellSub" data-id="${co.id}">Продати компанію</button></div></div>`;
    }
    return html;
  },
  stateinv() {
    const B = bizplusState();
    return `<h1>🏛️ Інвестиції в державу</h1><div class="kpis">${kpi('Вкладено', moneyK(stateInvValue()))}${kpi('Дохід/день', money(sum(B.stateInv, (x) => x.amount * x.y / 100 / 365)))}${kpi('Ставка ЦБ', state.econ.rate.toFixed(2) + '%')}</div>
      <div class="cards">${Object.entries(STATE_PROGRAMS).map(([k, P]) => `<div class="card" style="display:block"><b>${P.icon} ${P.name}</b><p style="margin:4px 0">${P.desc}</p><small class="muted">Дохідність ${P.yield().toFixed(1)}% річних${P.days ? ` · строк ${P.days} дн.` : ''}</small><div class="row wrap" style="margin-top:6px">${[1e5, 1e6, 1e7, 1e8].map((v) => `<button class="btn sm primary" ${state.cash < v * priceLvl() ? 'disabled' : ''} data-act="siInvest" data-k="${k}" data-v="${v}">${moneyK(v * priceLvl())}</button>`).join('')}</div></div>`).join('')}</div>
      <div class="card"><h3>Ваші вкладення</h3>${B.stateInv.length ? B.stateInv.map((x) => `<div class="row between"><span>${STATE_PROGRAMS[x.k].icon} ${STATE_PROGRAMS[x.k].name}: ${moneyK(x.value)} · ${x.y.toFixed(1)}%${x.due ? ` · до дня ${x.due}` : ''}</span><button class="btn sm" data-act="siWithdraw" data-id="${x.id}">${x.due && state.day < x.due ? 'Достроково (−3%)' : 'Забрати'}</button></div>`).join('') : '<p class="muted">Немає.</p>'}<p class="muted">Також можна будувати інфраструктуру разом із державою (розділ «Розвиток міст») — це приносить концесійний дохід.</p></div>`;
  },
});
Object.assign(ACT, { mcSector: (d) => { state.ui.mcSector = d.v; } });
Object.assign(CHANGE, { mcSort: (el) => { state.ui.mcSort = el.value; } });
for (const id of ['mycos', 'stateinv']) { const f = VIEWS[id]; VIEWS[id] = function () { return decorateView(id, f()); }; }

// АМКУ: попереднє погодження ринків і поглинань
const _amcV = VIEWS.antitrust;
VIEWS.antitrust = function () {
  const html = _amcV(), M = Object.values(marketShares()).map((m) => ({ m, s: (m.by.player || 0) / m.total })).filter((x) => x.s >= 0.3 && x.m.n >= 8);
  const targets = aliveCos().filter((c) => !isSub(c)).sort((a, b) => b.price * b.shares - a.price * a.shares).slice(0, 15);
  return html + `<div class="card"><h3>✅ Попереднє погодження</h3><p class="muted">Регулятор розглядає лише великі ринки (від 8 точок формату в місті) і частки від 50%. Після справи ринок отримує 180 днів «тиші». Погодження (${moneyK(80000 * priceLvl())}) дає 180 днів без справ про домінування, якщо частка нижча за 70%, — або дозвіл на конкретне поглинання.</p>
    ${M.length ? M.map(({ m, s }) => `<div class="row between"><span>${marketName(m.key)} · ${pct(s, 0)}</span>${isCleared(m.key) ? `<span class="tag good">погоджено до Д${state.bizplus.clear[m.key]}</span>` : `<button class="btn sm" data-act="amcClear" data-k="${m.key}" data-l="${esc(marketName(m.key))}">Погодити</button>`}</div>`).join('') : '<p class="muted">Ринків із часткою від 30% немає.</p>'}
    <div class="row wrap" style="margin-top:8px"><select id="amcCo">${targets.map((c) => `<option value="${c.id}">${esc(c.name)}${isCleared('co:' + c.id) ? ' ✓' : ''}</option>`).join('')}</select><button class="btn sm" data-act="amcClearCo">Погодити поглинання</button></div></div>`;
};

// Особистий кабінет: стать, орієнтація, якість стосунків, романтика, діти для будь-якої пари; спадщина за країною
const _persV = VIEWS.personal;
VIEWS.personal = function () {
  let html = _persV();
  const L = lifeState(), tab = state.ui.tab;
  if (tab === 'family') {
    const me = state.me.gender || 'm', pref = L.pref || (me === 'f' ? 'm' : 'f'), P = L.partner;
    const id = `<div class="card"><h3>🧭 Ви</h3><small class="muted">Стать:</small><div class="chips">${[['m', 'Чоловік'], ['f', 'Жінка']].map(([k, n]) => `<button class="chip ${me === k ? 'on' : ''}" data-act="relId" data-g="${k}">${n}</button>`).join('')}</div><small class="muted">Кого шукаєте:</small><div class="chips">${[['f', 'Жінок'], ['m', 'Чоловіків'], ['any', 'Будь-кого']].map(([k, n]) => `<button class="chip ${pref === k ? 'on' : ''}" data-act="relId" data-p="${k}">${n}</button>`).join('')}</div></div>`;
    let rel = '';
    if (P) {
      const q = P.quality == null ? 70 : P.quality;
      rel = `<div class="card"><h3>❤️ Стосунки з ${esc(P.name)}</h3>${bar(q)}<p class="${q < 35 ? 'neg' : 'muted'}">Якість стосунків ${Math.round(q)}${P.quarrel ? ` · 💢 сварка: ${esc(P.quarrel.why)}` : ''}</p><div class="row wrap">${Object.entries(ROMANCE).map(([k, R]) => `<button class="btn sm ${k === 'talk' && P.quarrel ? 'primary' : ''}" data-act="relRom" data-v="${k}">${R.icon} ${R.name}${R.cost ? ` · ${money(R.cost * priceLvl())}` : ''}</button>`).join('')}</div>
        <h3 style="margin-top:10px">👶 Діти</h3><p class="muted">${(P.gender || 'f') !== me ? 'Діти можуть народитися природно, а також є усиновлення й сурогатне материнство.' : 'Для одностатевої пари — усиновлення або сурогатне материнство.'}${L.kidPath ? ` Зараз триває: ${KID_PATHS[L.kidPath.k].name} (до дня ${L.kidPath.until}).` : ''}</p><div class="row wrap">${Object.entries(KID_PATHS).map(([k, K]) => `<button class="btn sm" ${L.kidPath ? 'disabled' : ''} data-act="relKid" data-v="${k}">${K.icon} ${K.name} · ${moneyK(K.cost * priceLvl())}</button>`).join('')}</div></div>`;
    }
    html = html.replace('<div class="tabs">', '<div class="tabs">'); // без змін
    const at = html.indexOf('</div>', html.lastIndexOf('<div class="tabs">')) + 6;
    html = html.slice(0, at) + id + rel + html.slice(at);
  }
  if (tab === 'legacy') {
    const E = estatePlan();
    html += `<div class="card"><h3>🏛️ Податок на спадщину: ${E.rule.name}</h3><p class="muted">${E.rule.desc} Країна визначається містом вашої штаб-квартири (${CITIES[state.city].name}).</p>
      <table class="pl"><tr><td>Оцінка маєтку</td><td>${moneyK(E.estate)}</td></tr><tr><td>Податок державі (якщо імперія переходить після смерті)</td><td class="${E.tax ? 'neg' : 'pos'}">${moneyK(E.tax)} (${E.estate ? pct(E.tax / E.estate, 1) : '0%'})</td></tr><tr><td>Іншим дітям (${E.others} × ${pct(E.otherShare, 0)} готівки)</td><td>${moneyK(E.toOthers)}</td></tr><tr><td>Благодійність за заповітом</td><td>${moneyK(E.charity)}</td></tr></table>
      <small class="muted">Частка кожній іншій дитині:</small><div class="chips">${[0, 0.04, 0.1, 0.25].map((v) => `<button class="chip ${E.otherShare === v ? 'on' : ''}" data-act="willSet" data-k="otherShare" data-v="${v}">${pct(v, 0)}</button>`).join('')}</div>
      <small class="muted">На благодійність:</small><div class="chips">${[0, 0.05, 0.1, 0.25].map((v) => `<button class="chip ${(L.charityShare || 0) === v ? 'on' : ''}" data-act="willSet" data-k="charityShare" data-v="${v}">${pct(v, 0)}</button>`).join('')}</div>
      <p class="muted">Якщо готівки на податок не вистачить, держава розстрочить решту на 720 днів. Передача імперії за життя податку не потребує.</p></div>`;
  }
  return html;
};

Object.assign(ACT, {
  mcInvest: (d) => investInCo(d.id, +d.v * priceLvl()),
  mcDir: (d) => setCoDirector(d.id, askVal('mcDir-' + d.id)),
  mcMerge: (d) => { const b = askVal('mcMerge-' + d.id), A = coById(d.id), B = coById(b); if (B) confirmBox(`Приєднати «${esc(B.name)}» до «${esc(A.name)}»?`, () => mergeCos(d.id, b)); },
  mcSplit: (d) => confirmBox('Розділити компанію на дві?', () => splitCo(d.id, askVal('mcSplit-' + d.id))),
  mcAttach: (d) => attachToSub(d.id, askVal('mcSub-' + d.id)),
  sellSub: (d) => confirmBox('Продати компанію?', () => sellSubsidiary(d.id)),
  siInvest: (d) => investState(d.k, +d.v * priceLvl()), siWithdraw: (d) => withdrawState(d.id),
  amcClear: (d) => requestClearance(d.k, d.l), amcClearCo: () => { const id = askVal('amcCo'); const co = coById(id); if (co) requestClearance('co:' + id, `поглинання «${co.name}»`); },
  relId: (d) => setIdentity(d.g, d.p), relRom: (d) => romance(d.v), relKid: (d) => startKidPath(d.v),
  willSet: (d) => { lifeState()[d.k] = +d.v; },
});

// Банк і автопром на автопілоті
const _bankV = VIEWS.bank;
VIEWS.bank = function () {
  const html = _bankV(), B = state.bank;
  if (!B || !B.open) return html;
  return html + `<div class="card"><h3>🤖 Мережа відділень на автопілоті</h3><p class="muted">Банк сам відкриває відділення в кожному вашому місті (1 на кожні 3 млн жителів) за рахунок власного капіталу — коли достатність капіталу від 12% і репутація корпорації від 40. Інвестуйте в капітал банку, щоб мережа росла швидше.</p><label class="switch"><input type="checkbox" data-change="bankAuto" ${B.auto ? 'checked' : ''}> Автоматично відкривати відділення</label>${B.autoMsg ? `<p><small>Статус: ${esc(B.autoMsg)}</small></p>` : ''}</div>`;
};
const _carsV = VIEWS.cars;
VIEWS.cars = function () {
  const html = _carsV(), A = state.carAuto || {};
  return `<div class="card"><h3>🤖 Автопром на автопілоті</h3><p class="muted">Сам будує автозавод (якщо немає), розробляє нову модель у найпродаванішому сегменті, коли поточна старша за 240 днів (старі знімає з виробництва), і відкриває автосалон у кожному вашому місті, коли вистачає вільних грошей.</p><label class="switch"><input type="checkbox" data-change="carAuto" ${A.on ? 'checked' : ''}> Увімкнути</label>${A.msg ? `<p><small>Статус: ${esc(A.msg)}</small></p>` : ''}</div>` + html;
};
Object.assign(CHANGE, { bankAuto: (el) => { state.bank.auto = el.checked; }, carAuto: (el) => { state.carAuto = state.carAuto || {}; state.carAuto.on = el.checked; } });
