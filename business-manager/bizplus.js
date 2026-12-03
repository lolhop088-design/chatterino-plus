'use strict';
/* БІЗНЕС ІМПЕРІЯ — більше бізнесу.
   7 нових форматів (аптека, пекарня, фітнес-клуб, салон краси, АЗС, книгарня, меблевий салон) з ІІ-конкурентами;
   керування купленими компаніями: інвестиції, свій директор або їхній, злиття двох компаній, поділ компанії
   на дві, приєднання до вашої дочірньої; інвестиції в державу (ОВДП, облігації відбудови, частки держкомпаній);
   антимонопольний комітет: лише великі ринки, «тиша» після справи, попереднє погодження, без щоденних блокувань. */

// ---------- Нові формати ----------
Object.assign(TYPES, {
  pharmacy: { name: 'Аптека', icon: '💊', setup: 18000, cap: 12, draw: 0.07, elast: 0.6, curve: 'grocery', hours: [8, 22], retail: true, role: 'sales', aff: { res: 1.4, center: 1.1, biz: 0.9, campus: 0.9, river: 0.9, hills: 1.1 },
    products: [{ id: 'meds', name: 'Ліки', cost: 6, price: 14, share: 0.45, spoil: 0.01, good: 'medicine', gq: 0.4 }, { id: 'vitamins', name: 'Вітаміни', cost: 4, price: 11, share: 0.2, spoil: 0 }, { id: 'cosm', name: 'Косметика', cost: 5, price: 13, share: 0.2, spoil: 0 }, { id: 'hyg', name: 'Гігієна', cost: 1.5, price: 4, share: 0.15, spoil: 0 }] },
  bakery: { name: 'Пекарня', icon: '🥐', setup: 11000, cap: 18, draw: 0.17, elast: 1.4, curve: 'morning', hours: [7, 20], retail: false, role: 'sales', aff: { res: 1.3, center: 1.1, biz: 1.2, campus: 1.2, river: 1.0, hills: 0.9 },
    products: [{ id: 'loaf', name: 'Хліб', cost: 0.5, price: 2.2, share: 0.35, spoil: 0.35, good: 'bread', gq: 1 }, { id: 'buns', name: 'Булочки', cost: 0.6, price: 2.7, share: 0.3, spoil: 0.35, good: 'bread', gq: 0.5 }, { id: 'cake', name: 'Торти', cost: 6, price: 18, share: 0.15, spoil: 0.25, good: 'dairy', gq: 2 }, { id: 'coffee2', name: 'Кава з собою', cost: 0.5, price: 2.5, share: 0.2, spoil: 0 }] },
  gym: { name: 'Фітнес-клуб', icon: '🏋️', setup: 45000, cap: 14, draw: 0.018, elast: 1.1, curve: 'dinner', hours: [7, 23], retail: false, minSize: 'M', role: 'sales', aff: { res: 1.3, center: 1.0, biz: 1.3, campus: 1.2, river: 1.1, hills: 1.2 },
    products: [{ id: 'visit', name: 'Разове відвідування', cost: 1, price: 8, share: 0.4, spoil: 0 }, { id: 'month', name: 'Абонемент', cost: 6, price: 45, share: 0.3, spoil: 0 }, { id: 'pt', name: 'Персональне тренування', cost: 8, price: 30, share: 0.15, spoil: 0 }, { id: 'protein', name: 'Спортхарчування', cost: 12, price: 28, share: 0.15, spoil: 0 }] },
  beauty: { name: 'Салон краси', icon: '💇', setup: 16000, cap: 5, draw: 0.02, elast: 1.0, curve: 'retail', hours: [9, 21], retail: false, role: 'sales', aff: { res: 1.2, center: 1.2, biz: 1.1, campus: 0.9, river: 1.2, hills: 1.4 },
    products: [{ id: 'haircut', name: 'Стрижка', cost: 3, price: 18, share: 0.4, spoil: 0 }, { id: 'nails', name: 'Манікюр', cost: 4, price: 22, share: 0.3, spoil: 0 }, { id: 'color', name: 'Фарбування', cost: 10, price: 45, share: 0.15, spoil: 0 }, { id: 'care', name: 'Догляд і косметика', cost: 6, price: 16, share: 0.15, spoil: 0 }] },
  gasstation: { name: 'АЗС', icon: '⛽', setup: 70000, cap: 22, draw: 0.08, elast: 1.6, curve: 'grocery', hours: [0, 24], retail: true, minSize: 'M', role: 'sales', aff: { res: 1.0, center: 0.7, biz: 1.0, campus: 0.8, river: 0.9, hills: 1.0 },
    products: [{ id: 'fuel', name: 'Пальне', cost: 28, price: 39, share: 0.6, spoil: 0, good: 'oil', gq: 25 }, { id: 'coffee3', name: 'Кава', cost: 0.5, price: 2.5, share: 0.15, spoil: 0 }, { id: 'hotdog2', name: 'Хот-дог', cost: 1.2, price: 4, share: 0.15, spoil: 0.25 }, { id: 'wash', name: 'Автомийка', cost: 2, price: 10, share: 0.1, spoil: 0 }] },
  bookstore: { name: 'Книгарня', icon: '📚', setup: 12000, cap: 7, draw: 0.035, elast: 1.0, curve: 'retail', hours: [10, 20], retail: true, role: 'sales', aff: { res: 0.9, center: 1.3, biz: 1.0, campus: 1.5, river: 1.1, hills: 1.0 },
    products: [{ id: 'books', name: 'Книги', cost: 5, price: 15, share: 0.5, spoil: 0 }, { id: 'kids', name: 'Дитячі книги', cost: 3, price: 9, share: 0.2, spoil: 0 }, { id: 'stat', name: 'Канцтовари', cost: 1, price: 4, share: 0.2, spoil: 0 }, { id: 'games2', name: 'Настільні ігри', cost: 10, price: 28, share: 0.1, spoil: 0 }] },
  furniture: { name: 'Меблевий салон', icon: '🛋️', setup: 50000, cap: 2, draw: 0.0026, elast: 1.1, curve: 'retail', hours: [10, 20], retail: true, minSize: 'M', import: true, role: 'sales', aff: { res: 1.3, center: 0.8, biz: 0.7, campus: 0.7, river: 1.0, hills: 1.4 },
    products: [{ id: 'sofa', name: 'Дивани', cost: 300, price: 750, share: 0.3, spoil: 0, good: 'steel', gq: 5 }, { id: 'table', name: 'Столи', cost: 90, price: 240, share: 0.3, spoil: 0 }, { id: 'wardrobe', name: 'Шафи', cost: 200, price: 520, share: 0.2, spoil: 0 }, { id: 'decor', name: 'Декор', cost: 15, price: 45, share: 0.2, spoil: 0 }] },
});
Object.assign(SECTORS, {
  pharmacy: { name: 'Аптеки', rev: 50000, margin: 0.09, pe: 18 }, bakery: { name: 'Пекарні', rev: 20000, margin: 0.08, pe: 15 }, gym: { name: 'Фітнес', rev: 25000, margin: 0.12, pe: 20 },
  beauty: { name: 'Салони краси', rev: 12000, margin: 0.12, pe: 16 }, gasstation: { name: 'АЗС', rev: 140000, margin: 0.04, pe: 11 }, bookstore: { name: 'Книгарні', rev: 9000, margin: 0.07, pe: 14 }, furniture: { name: 'Меблі', rev: 40000, margin: 0.1, pe: 15 },
});
const COMPANY_SEED3 = [['Здоров’я Маркет', 'ZDRM', 'pharmacy'], ['Фарма Лайф', 'FRML', 'pharmacy'], ['Хлібна Хата', 'HLBH', 'bakery'], ['Булочна №1', 'BUL1', 'bakery'], ['Фітнес Прайм', 'FTPR', 'gym'], ['Атлет Зона', 'ATZN', 'gym'], ['Бʼюті Ленд', 'BTLN', 'beauty'], ['Паливна Мережа', 'PLMR', 'gasstation'], ['Дорога Плюс', 'DRPL', 'gasstation'], ['Книгоман', 'KNGM', 'bookstore'], ['ІКЕЙ Хоум', 'IKEH', 'furniture'], ['Меблі Світ', 'MBLS', 'furniture']];
if (typeof SEGS !== 'undefined') { SEGS.grocery.types.push('bakery'); SEGS.fashion.types.push('beauty', 'bookstore', 'furniture'); SEGS.pharma.types.push('pharmacy'); SEGS.energy.types.push('gasstation'); SEGS.services = { name: 'Послуги й фітнес', icon: '🏋️', types: ['gym'], kinds: [], sector: 'gym' }; }

// ---------- Керування купленими компаніями ----------
function bizplusState() {
  if (!state.bizplus) state.bizplus = { stateInv: [], clear: {}, seq: 1 };
  for (const [name, ticker, sector] of COMPANY_SEED3) if (!coById(ticker)) { const co = addCompany(name, ticker, sector); seedShops(co, 2); }
  return state.bizplus;
}
function seedShops(co, n) { for (const cid of Object.keys(state.unlocked || { [state.city]: 1 })) { const free = state.lots.filter((l) => lotCityId(l) === cid && !l.owner && !l.npc && DMAP[l.district].zone === 'retail' && !(TYPES[co.sector].minSize && SIZE_ORDER.indexOf(l.size) < SIZE_ORDER.indexOf(TYPES[co.sector].minSize))); for (const l of free.sort(() => Math.random() - 0.5).slice(0, n)) l.npc = { co: co.id, type: co.sector }; } }
function ownDirector(co) { if (!co.dir) co.dir = { name: `${pick(FIRST)} ${pick(LAST)}`, skill: ri(2, 4), own: true }; return co.dir; }
/** Інвестиція в дочірню компанію: масштаб і прибуток ростуть пропорційно вкладенням до річної виручки. */
function investInCo(id, amount) {
  const co = coById(id); if (!isSub(co)) return;
  if (state.cash < amount) return toast('Недостатньо коштів.', 'bad');
  book('capex', -amount);
  const yearRev = SECTORS[co.sector].rev * co.scale * 365 * priceLvl();
  const g = Math.sqrt(1 + amount / Math.max(1, yearRev) * 1.6);
  co.scale *= g; co.invested = (co.invested || 0) + amount; co.cash += amount * 0.1;
  co.price *= 1 + (g - 1) * 0.6;
  log(`📈 Інвестовано ${money(amount)} у «${co.name}»: масштаб +${Math.round((g - 1) * 100)}%.`, 'good');
}
/** Директор дочірньої: залишити їхнього або поставити свого (кандидати зі штабу). Ринок реагує на якість. */
function setCoDirector(id, ceoId) {
  const co = coById(id); if (!isSub(co)) return;
  const old = co.dir ? co.dir.skill : 3;
  if (ceoId === 'own') { co.dir = { name: `${pick(FIRST)} ${pick(LAST)}`, skill: ri(2, 4), own: true }; }
  else { const G = groupState(), c = G.ceoPool.find((x) => x.id === ceoId); if (!c) return; const bonus = ceoSalary(c) * 20; if (state.cash < bonus) return toast(`Бонус за підписання: ${moneyK(bonus)}.`, 'bad'); book('depts', -bonus); G.ceoPool = G.ceoPool.filter((x) => x !== c); co.dir = { name: c.name, skill: c.skill, style: c.style, salary: c.salary, own: false }; }
  const d = (co.dir.skill - old) * 0.03 - 0.02; // зміна керівника — невизначеність, але сильніший CEO додає вартості
  co.price *= 1 + d; co.eff = clamp(co.eff * (1 + (co.dir.skill - old) * 0.04), 0.6, 1.6);
  news(`👔 «${co.name}» (група ${state.company}): новий генеральний директор — ${co.dir.name}. Акції ${d >= 0 ? '+' : ''}${(d * 100).toFixed(1)}%.`, 'market', d >= 0 ? 'good' : 'bad');
}
/** Злиття двох ваших компаній в одну (лоти, масштаб, каса, борги, капіталізація). */
function mergeCos(aId, bId, name) {
  const a = coById(aId), b = coById(bId); if (!isSub(a) || !isSub(b) || a === b) return;
  const cap = a.price * a.shares + b.price * b.shares;
  a.scale += b.scale * (a.sector === b.sector ? 1.05 : 1); a.cash += b.cash; a.debt = (a.debt || 0) + (b.debt || 0);
  for (const l of state.lots) if (l.npc && l.npc.co === b.id) l.npc.co = a.id;
  a.mixed = [...new Set([...(a.mixed || [a.sector]), ...(b.mixed || [b.sector])])];
  b.alive = false; b.owner = null; b.mergedInto = a.id;
  if (name) a.name = name;
  a.price = cap / a.shares; a.hist.push(+a.price.toFixed(2));
  news(`🔗 ${state.company} об’єднує «${b.name}» з «${a.name}». Капіталізація нової компанії — ${moneyK(cap)}.`, 'market');
}
/** Поділ компанії на дві: половина точок і масштабу переходить у нову компанію (обидві — ваші). */
function splitCo(id, sector) {
  const a = coById(id); if (!isSub(a)) return;
  const sec = sector && SECTORS[sector] ? sector : a.sector;
  const name = `${a.name.split(' ')[0]} ${SECTORS[sec].name}`;
  const b = addCompany(name, (a.ticker.slice(0, 3) + 'S').toUpperCase() + ri(1, 9), sec);
  const cap = a.price * a.shares;
  b.owner = 'player'; b.payout = 1; b.boughtFor = 0; b.boughtDay = state.day;
  b.scale = a.scale * 0.5; a.scale *= 0.5; b.cash = a.cash * 0.5; a.cash *= 0.5; b.debt = (a.debt || 0) * 0.5; a.debt = (a.debt || 0) * 0.5;
  const lots = state.lots.filter((l) => l.npc && l.npc.co === a.id);
  for (const l of lots.slice(0, Math.floor(lots.length / 2))) { l.npc.co = b.id; if (sec !== a.sector && l.npc.type && TYPES[sec]) l.npc.type = sec; }
  a.price = cap * 0.5 / a.shares; b.price = cap * 0.5 / b.shares * 1.02; b.hist = [b.price];
  news(`✂️ ${state.company} розділяє «${a.name}»: виділено нову компанію «${b.name}».`, 'market');
  return b;
}
function attachToSub(coId, subId) { const co = coById(coId), s = subById(subId); if (!isSub(co) || !s) return; co.parentSub = s.id; co.eff = Math.min(1.6, co.eff * 1.03); s.brand = Math.min(100, (s.brand || 50) + 3); log(`🔗 «${co.name}» тепер входить до «${s.name}».`, 'good'); }
function subsDaily() {
  for (const co of subsidiaries()) {
    const d = ownDirector(co);
    if (!d.own && d.salary) book('depts', -d.salary * wageLvl());
    if (!d.own && d.style === 'aggressive' && chance(0.02)) co.scale *= 1.01;
    if (!d.own && d.style === 'careful') co.debt = Math.max(0, (co.debt || 0) * 0.995);
    if (!d.own && d.style === 'innovator') co.tech = (co.tech || 0) + (chance(0.02) ? 1 : 0);
  }
}

// ---------- Інвестиції в державу ----------
const STATE_PROGRAMS = {
  ovdp90: { name: 'ОВДП на 90 днів', icon: '🏛️', days: 90, yield: () => Math.max(1, state.econ.rate - 0.5), desc: 'державні облігації, без ризику' },
  ovdp365: { name: 'ОВДП на рік', icon: '🏛️', days: 365, yield: () => Math.max(1, state.econ.rate + 0.3), desc: 'вища дохідність за довший строк' },
  ovdp1095: { name: 'ОВДП на 3 роки', icon: '🏛️', days: 1095, yield: () => Math.max(1, state.econ.rate + 1.2), desc: 'найвища дохідність, гроші «заморожені»' },
  rebuild: { name: 'Облігації відбудови', icon: '🏗️', days: 365, yield: () => Math.max(0.5, state.econ.rate - 1.5), desc: 'нижча дохідність, але +популярність і стосунки з урядом', rep: true },
  stateco: { name: 'Частка держпідприємств (енергетика, транспорт)', icon: '⚡', days: 0, yield: () => 6 + (state.econ.phase === 'boom' ? 2 : state.econ.phase === 'crisis' ? -3 : 0), desc: 'дивіденди ≈6% річних, ціна коливається; продати можна будь-коли' },
};
function investState(k, amount) {
  const B = bizplusState(), P = STATE_PROGRAMS[k];
  if (state.cash < amount) return toast('Недостатньо коштів.', 'bad');
  book('shares', -amount);
  B.stateInv.push({ id: 'si' + (B.seq++), k, amount, value: amount, y: P.yield(), since: state.day, due: P.days ? state.day + P.days : 0 });
  if (P.rep) { if (state.opinion) state.opinion.approval = Math.min(100, state.opinion.approval + Math.min(5, amount / 2e6)); if (state.pol2) for (const r of ['economy', 'tax', 'finreg']) state.pol2.rel[r] = Math.min(100, (state.pol2.rel[r] || 50) + Math.min(6, amount / 3e6)); }
  log(`${P.icon} Інвестовано ${money(amount)}: ${P.name} (${P.yield().toFixed(1)}% річних).`, 'good');
}
function withdrawState(id) {
  const B = bizplusState(), x = B.stateInv.find((i) => i.id === id); if (!x) return;
  const early = x.due && state.day < x.due ? 0.97 : 1;
  book('shares', x.value * early); B.stateInv = B.stateInv.filter((i) => i !== x);
  log(`🏛️ Повернуто ${money(x.value * early)}${early < 1 ? ' (дострокове погашення −3%)' : ''}.`);
}
const stateInvValue = () => (state.bizplus ? sum(state.bizplus.stateInv, (x) => x.value) : 0);

// ---------- Антимонопольний комітет: менше дрібних претензій ----------
/** Попереднє погодження АМКУ: 180 днів без справ про домінування на ринку (якщо частка < 70%) або дозвіл на поглинання. */
function requestClearance(key, label) {
  const B = bizplusState(), c = Math.round(80000 * priceLvl()); if (state.cash < c) return toast(`Погодження коштує ${moneyK(c)}.`, 'bad');
  book('fines', -c); B.clear[key] = state.day + 180;
  log(`⚖️ АМКУ погодив: ${label} — на 180 днів.`, 'good');
}
const isCleared = (key) => !!(state.bizplus && state.bizplus.clear[key] > state.day);

function bizplusDaily() {
  const B = bizplusState();
  subsDaily();
  for (const x of [...B.stateInv]) {
    const P = STATE_PROGRAMS[x.k];
    const inc = x.amount * x.y / 100 / 365; book('interestInc', inc);
    if (x.k === 'stateco') x.value = Math.max(x.amount * 0.5, x.value * Math.exp(gauss() * 0.006));
    if (x.due && state.day >= x.due) { book('shares', x.value); B.stateInv = B.stateInv.filter((i) => i !== x); log(`🏛️ ${P.name}: погашено ${money(x.value)}.`, 'good'); }
  }
}
HOOKS.day.push(bizplusDaily);

// ---------- Штаб: антикризова команда (збиткові точки) ----------
DIRECTIVES.turnaround = { icon: '🩺', name: 'Антикризова команда', exec: 'Директор з реструктуризації', salary: 1300,
  desc: 'Аналізує збиткові точки: з’ясовує причину й лагодить (персонал, товар, ціни, редизайн інтер’єру). Якщо після двох спроб точка й далі збиткова — за вашим вибором змінює формат під район, закриває або продає конкуренту.' };
const TA_MODES = { fix: 'лише виправляти', reformat: 'міняти формат', close: 'закривати', sell: 'продавати конкурентам' };
/** Найкращий формат для ділянки (попит району, потік, конкуренти) — для редизайну. */
function bestTypeFor(l, except) {
  let best = null;
  for (const [k, T] of Object.entries(TYPES)) {
    if (k === except || T.dynamic || (T.minSize && SIZE_ORDER.indexOf(l.size) < SIZE_ORDER.indexOf(T.minSize))) continue;
    if (typeof isBanned === 'function' && isBanned(k, lotCityId(l))) continue;
    const comp = state.lots.filter((x) => x.district === l.district && lotCityId(x) === lotCityId(l) && ((x.npc && x.npc.type === k) || (x.ownerKind === 'biz' && bizById(x.owner) && bizById(x.owner).type === k))).length;
    const sc = (T.aff[l.district] || 0.5) * T.draw * 100 / (1 + 0.7 * comp);
    if (!best || sc > best.sc) best = { k, sc };
  }
  return best && best.k;
}
function sellToCompetitor(b) {
  const lot = lotOf(b), buyers = aliveCos().filter((c) => !isSub(c) && c.sector === b.type), co = buyers.sort((a, x) => x.cash - a.cash)[0];
  const price = Math.round(bizValue(b) * 1.15);
  if (!co) return false;
  state.staff = state.staff.filter((p) => p.unit !== b.id);
  state.biz = state.biz.filter((x) => x !== b); lot.owner = null; lot.ownerKind = null; lot.npc = { co: co.id, type: b.type };
  co.cash -= price; book('assetSale', price);
  return co.name;
}
HQ_RUN.turnaround = function () {
  const H = hqState(), mode = H.opts.taMode || 'fix', days = H.opts.taDays || 14;
  const acted = [];
  for (const b of [...state.biz]) {
    if (b.lease) continue; // зданою точкою керує дочірня
    if (b.type === 'dealership' || ceoRuns(b) || !b.history || b.history.length < days || state.day - b.opened < days + 7) continue;
    const loss = sum(b.history.slice(-days), (h) => h.profit);
    if (loss >= 0) { b.ta = 0; continue; }
    if (b.taLast && state.day - b.taLast < 7) continue;
    b.taLast = state.day; b.ta = (b.ta || 0) + 1;
    const y = b.yest || {}, st = staffOf(b).length, mx = maxStaff(b);
    if (b.ta <= 2) { // діагностика й виправлення
      const fixes = [];
      if (st < mx) { if (typeof agencyFill === 'function' && state.cash > agencyCost([b]) * 3) agencyFill([b], true); else managerHire(b, mx - st); fixes.push('персонал'); }
      if (!b.manager) { b.manager = true; fixes.push('керуючий'); }
      if ((y.oos || 0) > 2) { b.autoRestock = true; if (typeof fillAll === 'function') fillAll(b); fixes.push('запаси'); }
      if (bizPriceRatio(b) > 1.08) { b.priceMode = 'market'; fixes.push('ціни до ринкових'); }
      else if ((y.lost || 0) > (y.served || 0) * 0.4) { b.priceMode = 'cheap'; fixes.push('акційні ціни'); }
      if (b.rep < 55 && b.upg.interior < MAX_UPG && state.cash > upgradeCost(b, 'interior') * 4) { upgradeBiz(b, 'interior'); fixes.push('редизайн інтер’єру'); }
      if (!b.marketing.social && state.cash > CAMPAIGNS.social.cost * priceLvl() * 20) { b.marketing.social = true; fixes.push('реклама'); }
      acted.push(`«${b.name}» (${moneyK(loss)} за ${days} дн.): ${fixes.join(', ') || 'причина — слабке місце, спостерігаємо'}`);
      continue;
    }
    // точка не відновилась після двох спроб
    if (mode === 'fix') { acted.push(`«${b.name}» досі збиткова — потрібне ваше рішення (режим «лише виправляти»)`); continue; }
    const lot = lotOf(b), name = b.name;
    if (mode === 'sell') { const who = sellToCompetitor(b); if (who) { acted.push(`«${name}» продано «${who}»`); continue; } }
    if (mode === 'reformat' && !b.reformed) {
      const nt = bestTypeFor(lot, b.type);
      if (nt) { const view = state.ui.view; sellBiz(b); state.ui.view = view; const nb = openBusiness(lot.id, nt, true); if (nb) { nb.reformed = true; nb.manager = true; managerHire(nb, maxStaff(nb)); acted.push(`«${name}» переформатовано в «${TYPES[nt].name}»`); } continue; }
    }
    const view = state.ui.view; sellBiz(b); state.ui.view = view; acted.push(`«${name}» закрито`);
  }
  if (acted.length) hqLog('turnaround', acted.slice(0, 4).join('; ') + (acted.length > 4 ? ` і ще ${acted.length - 4}` : ''));
};

// ---------- Штаб: виробничий розвиток (будує нові заводи) ----------
DIRECTIVES.industry2 = { icon: '🏗️', name: 'Розвивати виробництво', exec: 'Директор з виробничого розвитку', salary: 1200,
  desc: 'Сам будує нові заводи на вільних промислових ділянках ваших міст: під потреби ваших магазинів (ланцюжок постачання) або найприбутковіші — у межах бюджету; одразу наймає персонал і керуючого.' };
const IND_FOCUS = { chain: 'постачання моїх магазинів', profit: 'найприбутковіші', both: 'спершу ланцюжок, потім прибуток' };
const IND_SKIP = new Set(['office', 'bankbranch', 'carplant', 'logistics']);
function facMargin(kind) {
  const F = FACILITIES[kind]; if (!F.recipes.length) return 0;
  return Math.max(...F.recipes.map((r) => r.out === 'power' ? r.rate * state.econ.power * priceLvl() * 0.7 - sum(Object.entries(r.in), ([g, q]) => q * r.rate * buyPrice(g)) : r.rate * sellPrice(r.out) - sum(Object.entries(r.in), ([g, q]) => q * r.rate * buyPrice(g)))) - F.staff * 120 * wageLvl() - F.power * state.econ.power * priceLvl();
}
/** Товари, які потрібні вашим магазинам і заводам, але яких ви не виробляєте. */
function supplyGaps() {
  const need = new Set(), made = new Set();
  for (const b of state.biz) for (const p of productsOf(b)) if (p.good && !p.carOnly && GOODS[p.good]) need.add(p.good);
  for (const f of state.fac) { const r = typeof facRecipe === 'function' ? facRecipe(f) : null; if (r) { made.add(r.out); for (const g of Object.keys(r.in)) need.add(g); } }
  return [...need].filter((g) => !made.has(g));
}
HQ_RUN.industry2 = function () {
  const H = hqState(), O = H.opts, every = O.indEvery || 5;
  if (state.day % every) return;
  const budget = freeCash() * (O.indBudget || 0.15);
  let kinds = [];
  const gaps = supplyGaps();
  const producers = (g) => Object.keys(FACILITIES).filter((k) => !IND_SKIP.has(k) && FACILITIES[k].recipes.some((r) => r.out === g));
  const forGood = {}, have = (k) => state.fac.filter((f) => f.kind === k).length;
  if (O.indFocus !== 'profit') for (const g of gaps) for (const k of producers(g)) { if (have(k) >= 2) continue; kinds.push(k); if (!forGood[k]) forGood[k] = g; }
  if (O.indFocus === 'profit' || (O.indFocus === 'both' && !kinds.length)) kinds = Object.keys(FACILITIES).filter((k) => !IND_SKIP.has(k) && FACILITIES[k].recipes.length && facMargin(k) > 0).sort((a, b) => facMargin(b) / FACILITIES[b].setup - facMargin(a) / FACILITIES[a].setup).slice(0, 4);
  if (!kinds.length) return;
  let best = null;
  for (const l of state.lots) {
    if (l.owner || l.npc || DMAP[l.district].zone !== 'industry' || !state.unlocked[lotCityId(l)]) continue;
    for (const k of kinds) {
      const F = FACILITIES[k]; if (!F.sizes.includes(l.size)) continue;
      const cost = facSetupCost(k, l) + lotRent(l) * 7; if (cost > budget) continue;
      const sc = (kinds.indexOf(k) === 0 ? 2 : 1) * (1 + Math.max(0, facMargin(k)) / Math.max(1, cost) * 100) / (lotRent(l) + 1);
      if (!best || sc > best.sc) best = { sc, l, k, cost };
    }
  }
  if (!best) { if (state.day % 30 === 0) hqLog('industry2', `немає вільних ділянок чи бюджету для: ${kinds.slice(0, 3).map((k) => FACILITIES[k].name).join(', ')}`); return; }
  const n0 = state.fac.length; openFacility(best.l.id, best.k, true);
  if (state.fac.length === n0) return;
  const f = state.fac[state.fac.length - 1];
  const g = forGood[best.k]; if (g) { const r = FACILITIES[best.k].recipes.find((x) => x.out === g); if (r) f.recipe = r.id; }
  f.manager = true; f.autoBuy = true; if (typeof ensureAutoSell === 'function') ensureAutoSell(f);
  if (typeof agencyFill === 'function' && state.cash > agencyCost([f]) * 3) agencyFill([f], true); else managerHire(f, maxStaff(f));
  hqLog('industry2', `збудовано ${FACILITIES[best.k].name} (${CITIES[lotCityId(best.l)].name}) за ${moneyK(best.cost)}${gaps.length && O.indFocus !== 'profit' ? ' — для постачання ваших точок' : ''}`);
};

// ---------- Банк сам відкриває відділення; автопром на автопілоті ----------
/** Банк розширюється за рахунок власного капіталу, коли вистачає надійності (достатність капіталу) й репутації. */
function bankAutoDaily() {
  const B = state.bank; if (!B || !B.open || !B.auto || state.day % 7) return;
  const car = typeof bankCar === 'function' ? bankCar() : 0.2, rep = state.media ? state.media.corpRep : 50;
  if (car < 0.12 || rep < 40) { B.autoMsg = `чекаємо: ${car < 0.12 ? `достатність капіталу ${pct(car, 0)} (потрібно від 12%)` : `репутація ${Math.round(rep)} (потрібно від 40)`}`; return; }
  for (const cid of Object.keys(state.unlocked || {})) {
    const have = state.fac.filter((f) => f.kind === 'bankbranch' && lotCityId(lotOf(f)) === cid).length;
    const target = 1 + Math.floor((typeof cityPopPeople === 'function' ? cityPopPeople(cid) : 2e6) / 3e6);
    if (have >= target) continue;
    const lots = state.lots.filter((l) => lotCityId(l) === cid && !l.owner && !l.npc && FACILITIES.bankbranch.zones.includes(DMAP[l.district].zone) && FACILITIES.bankbranch.sizes.includes(l.size)).sort((a, b) => DMAP[b.district].traffic - DMAP[a.district].traffic);
    const l = lots[0]; if (!l) continue;
    const cost = facSetupCost('bankbranch', l) + lotRent(l) * 7;
    if (B.capital - cost < B.loans * 0.12) { B.autoMsg = 'капіталу банку замало для нового відділення — інвестуйте в банк'; return; }
    B.capital -= cost; book('bankCapital', cost);
    const n0 = state.fac.length; openFacility(l.id, 'bankbranch', true);
    if (state.fac.length > n0) { const f = state.fac[state.fac.length - 1]; f.manager = true; if (typeof agencyFill === 'function' && state.cash > agencyCost([f]) * 3) agencyFill([f], true); else managerHire(f, maxStaff(f)); B.autoMsg = `відкрито відділення: ${CITIES[cid].name}`; news(`🏦 ${B.name} відкриває відділення в місті ${CITIES[cid].name}.`, 'corp', 'good'); }
    else { B.capital += cost; book('bankCapital', -cost); }
    return; // одне відділення за тиждень
  }
  B.autoMsg = 'у всіх ваших містах відділень достатньо';
}
const CAR_BRAND_SEG = ['economy', 'family', 'suv', 'sport', 'luxury'];
function carAutoDaily() {
  const A = state.carAuto; if (!A || !A.on || state.day % 10) return;
  const plants = state.fac.filter((f) => f.kind === 'carplant'), active = state.carModels.filter((m) => m.active);
  const log2 = (t) => { A.msg = t; log(`🚗 Автопром: ${t}.`); };
  // 1) завод
  if (!plants.length) {
    const l = state.lots.filter((x) => !x.owner && !x.npc && DMAP[x.district].zone === 'industry' && state.unlocked[lotCityId(x)] && FACILITIES.carplant.sizes.includes(x.size))[0];
    if (l && freeCash() > (facSetupCost('carplant', l) + lotRent(l) * 7) * 2) { openFacility(l.id, 'carplant', true); const f = state.fac[state.fac.length - 1]; if (f && f.kind === 'carplant') { f.manager = true; f.autoBuy = true; if (typeof agencyFill === 'function') agencyFill([f], true); log2(`збудовано автозавод (${CITIES[lotCityId(l)].name})`); } }
    else A.msg = 'потрібна велика (XL) промислова ділянка й удвічі більше грошей, ніж коштує завод';
    return;
  }
  // 2) нова модель: якщо моделей немає або найновіша застаріла (240 днів)
  const newest = active.reduce((a, m) => Math.max(a, m.day), 0);
  if (!active.length || state.day - newest > 240) {
    const sold = {}; for (const m of state.carModels) sold[m.seg] = (sold[m.seg] || 0) + (m.sold || 0);
    const seg = active.length ? Object.keys(SEGMENTS).sort((a, b) => (sold[b] || 0) - (sold[a] || 0))[0] : 'family';
    const S = SEGMENTS[seg], spec = { name: `${state.company.split(' ')[0]} ${S.name} ${state.carModels.length + 1}`, seg, engine: S.engines[Math.min(1, S.engines.length - 1)], mat: 'steel', trim: seg === 'luxury' || seg === 'sport' ? 3 : 2 };
    const s = carStats(spec);
    if (freeCash() > s.designCost * 3) { const old = active.filter((m) => state.day - m.day > 360); designCar(spec); for (const m of old) m.active = false; log2(`розроблено модель «${spec.name}»${old.length ? `, знято з виробництва ${old.length} старих` : ''}`); return; }
  }
  // заводи без моделі (або зі знятою) — переводимо на найновішу активну модель
  const latest = state.carModels.filter((m) => m.active).sort((a, b) => b.day - a.day)[0];
  if (latest) for (const f of plants) { const cur = state.carModels.find((m) => m.id === f.recipe && m.active); if (!cur) { f.recipe = latest.id; f.autoBuy = true; if (typeof ensureAutoSell === 'function') ensureAutoSell(f); } }
  // 3) автосалони в кожному місті
  for (const cid of Object.keys(state.unlocked || {})) {
    if (state.biz.some((b) => b.type === 'dealership' && lotCityId(lotOf(b)) === cid)) continue;
    const l = state.lots.filter((x) => lotCityId(x) === cid && !x.owner && !x.npc && DMAP[x.district].zone === 'retail' && SIZE_ORDER.indexOf(x.size) >= SIZE_ORDER.indexOf('M')).sort((a, b) => DMAP[b.district].traffic - DMAP[a.district].traffic)[0];
    if (!l) continue;
    const cost = setupCost('dealership', l) + lotRent(l) * 7;
    if (freeCash() < cost * 3) { A.msg = 'замало вільних грошей для нового автосалону'; return; }
    const b = openBusiness(l.id, 'dealership', true); if (b) { b.manager = true; managerHire(b, maxStaff(b)); log2(`відкрито автосалон у місті ${CITIES[cid].name}`); }
    return;
  }
  A.msg = `працює: заводів ${plants.length}, моделей ${active.length}, автосалони в усіх містах`;
}
HOOKS.day.push(bankAutoDaily, carAutoDaily);
