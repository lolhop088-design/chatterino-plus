'use strict';
/* БІЗНЕС ІМПЕРІЯ — стосунки й спадщина.
   Стать і орієнтація (чоловік і жінка, двоє чоловіків, дві жінки); якість стосунків, сварки й примирення,
   романтичні дії; діти: народження в різностатевих парах, усиновлення й сурогатне материнство для всіх.
   Спадщина за реальними правилами країни проживання (2026): податок державі, частки іншим дітям і
   благодійність за заповітом; якщо готівки на податок не вистачає — розстрочка від держави. */

// ---------- Податок на спадщину за країнами (спрощено до ставок для дітей/подружжя) ----------
const ESTATE_RULES = {
  UA: { name: 'Україна', desc: 'Діти, подружжя, батьки — 0% (ПДФО й військовий збір не сплачуються). Інші спадкоємці — 5% ПДФО + 5% військового збору.', tax: () => 0, other: 0.1 },
  PL: { name: 'Польща', desc: 'Найближча родина (група I) звільнена від податку, якщо спадщину задекларовано вчасно — 0%.', tax: () => 0, other: 0.07 },
  AE: { name: 'ОАЕ', desc: 'Податку на спадщину немає — 0%.', tax: () => 0, other: 0 },
  DE: { name: 'Німеччина', desc: 'Діти: неоподатковуваний мінімум €400 тис., далі 7–30% (клас I) залежно від суми.', tax: (v) => { const allow = 400000 * 1.08; return progressive(Math.max(0, v - allow), [[75e3, 0.07], [300e3, 0.11], [600e3, 0.15], [6e6, 0.19], [13e6, 0.23], [26e6, 0.27], [Infinity, 0.3]].map(([t, r]) => [t * 1.08, r])); }, other: 0.3 },
  GB: { name: 'Велика Британія', desc: '40% понад £325 тис. (+£175 тис. за житло для дітей; для маєтків понад £2 млн ця пільга зникає).', tax: (v) => { const nil = (v > 2e6 * 1.27 ? 325e3 : 500e3) * 1.27; return Math.max(0, v - nil) * 0.4; }, other: 0.4 },
  US: { name: 'США (Нью-Йорк)', desc: 'Федеральний податок 40% понад $15 млн (2026) + податок штату Нью-Йорк до 16%: якщо маєток перевищує 105% від $7,35 млн, оподатковується вся сума.', tax: (v) => Math.max(0, v - 15e6) * 0.4 + (v > 7.35e6 * 1.05 ? v * 0.13 : 0), other: 0.4 },
  JP: { name: 'Японія', desc: 'Відрахування ¥30 млн + ¥6 млн на спадкоємця, далі прогресивно 10–55% (55% — понад ¥600 млн).', tax: (v, heirs) => progressive(Math.max(0, v - (30e6 + 6e6 * heirs) / 150), [[10e6, 0.1], [30e6, 0.15], [50e6, 0.2], [100e6, 0.3], [200e6, 0.4], [300e6, 0.45], [600e6, 0.5], [Infinity, 0.55]].map(([t, r]) => [t / 150, r])), other: 0.55 },
};
const COUNTRY_OF = { kyiv: 'UA', lviv: 'UA', odesa: 'UA', mycity: 'UA', warsaw: 'PL', dubai: 'AE', berlin: 'DE', london: 'GB', newyork: 'US', tokyo: 'JP' };
function progressive(x, brackets) { let tax = 0, prev = 0; for (const [top, r] of brackets) { if (x <= prev) break; tax += (Math.min(x, top) - prev) * r; prev = top; } return tax; }
const estateCountry = () => ESTATE_RULES[COUNTRY_OF[state.city] || 'UA'];
/** Розрахунок спадщини: податок, частки, благодійність. */
function estatePlan() {
  const L = lifeState(), R = estateCountry(), estate = Math.max(0, netWorth());
  const kids = L.kids.filter((k) => kidAge(k) >= 18).length || 1;
  const tax = Math.round(R.tax(estate, kids + (L.partner ? 1 : 0)) * (state.econ.priceLevel > 1 ? 1 : 1));
  const charity = Math.round(estate * (L.charityShare || 0));
  const others = Math.max(0, L.kids.length - 1), otherShare = L.otherShare != null ? L.otherShare : 0.04;
  const toOthers = Math.round(Math.max(0, state.cash) * otherShare * others);
  return { estate, tax, charity, toOthers, others, otherShare, rule: R };
}
/** Виклик із succession(): податок державі, частки іншим дітям, благодійність. */
function settleEstate(reason, heir) {
  const P = estatePlan();
  if (reason === 'death' && P.tax > 0) {
    if (state.cash >= P.tax) book('tax', -P.tax);
    else { const paid = Math.max(0, state.cash); book('tax', -paid); const rest = P.tax - paid; state.loans.push({ id: uid(), amount: rest, rate: (state.econ.rate + 1) / 100 / 365, day: state.day, kind: 'loan', type: 'business', due: state.day + 720, orig: rest, apr: state.econ.rate + 1, estate: true }); news(`🏛️ Податок на спадщину ${moneyK(P.tax)}: ${moneyK(rest)} розстрочено державою на 720 днів.`, 'econ'); }
  }
  if (P.toOthers > 0) book('family', -P.toOthers);
  if (reason === 'death' && P.charity > 0) { const c = Math.min(Math.max(0, state.cash), P.charity); book('charity', -c); news(`💝 За заповітом ${moneyK(c)} передано на благодійність.`, 'city', 'good'); }
  news(`🏛️ Спадщина (${P.rule.name}): маєток ${moneyK(P.estate)}, податок державі ${moneyK(reason === 'death' ? P.tax : 0)}, іншим дітям ${moneyK(P.toOthers)}.`, 'econ');
}

// ---------- Стосунки ----------
function setIdentity(gender, pref) { if (gender) state.me.gender = gender; if (pref) lifeState().pref = pref; lifeState().dates = []; }
const ROMANCE = {
  dinner: { name: 'Романтична вечеря', icon: '🕯️', cost: 120, q: 6, happy: 5 },
  gift: { name: 'Подарунок', icon: '🎁', cost: 300, q: 5, happy: 6 },
  trip: { name: 'Подорож удвох', icon: '✈️', cost: 3000, q: 14, happy: 12, stress: 20 },
  talk: { name: 'Щира розмова', icon: '💬', cost: 0, q: 8, happy: 2, fix: true },
};
function romance(k) {
  const L = lifeState(), P = L.partner, R = ROMANCE[k]; if (!P) return;
  const c = Math.round(R.cost * priceLvl()); if (state.cash < c) return toast(`Потрібно ${money(c)}.`, 'bad');
  if (R.fix && !P.quarrel) return toast('Зараз усе гаразд — сварки немає.', 'good');
  if (c) book('living', -c);
  P.quality = clamp((P.quality == null ? 70 : P.quality) + R.q, 0, 100); P.happy = clamp(P.happy + R.happy, 0, 100);
  if (R.stress) L.stress = Math.max(0, L.stress - R.stress);
  if (R.fix) { P.quarrel = null; log(`💬 Ви поговорили з ${P.name} й помирились.`, 'good'); }
  else log(`${R.icon} ${R.name} з ${P.name}: стосунки ${Math.round(P.quality)}.`, 'good');
}
const KID_PATHS = { adopt: { name: 'Усиновлення', icon: '🏠', cost: 8000, days: 60 }, surrogate: { name: 'Сурогатне материнство', icon: '🤰', cost: 45000, days: 270 } };
function startKidPath(k) {
  const L = lifeState(), K = KID_PATHS[k];
  if (L.kidPath) return toast('Процедура вже триває.', 'bad');
  const c = Math.round(K.cost * priceLvl()); if (state.cash < c) return toast(`Потрібно ${money(c)}.`, 'bad');
  book('family', -c); L.kidPath = { k, until: state.day + K.days };
  log(`${K.icon} Розпочато: ${K.name}. Орієнтовно ${K.days} днів.`);
}
function relDaily() {
  const L = state.life; if (!L) return;
  const P = L.partner;
  if (P) {
    if (P.quality == null) P.quality = 70;
    P.quality = clamp(P.quality - 0.05 - L.stress * 0.002 + (P.happy - 50) * 0.002, 0, 100);
    if (!P.quarrel && chance(0.004 + L.stress * 0.0002 + (P.quality < 40 ? 0.01 : 0))) {
      P.quarrel = { day: state.day, why: pick(['ви забагато працюєте', 'забули про важливу дату', 'різні погляди на гроші', 'ревнощі', 'плани на майбутнє']) };
      P.quality = Math.max(0, P.quality - 8);
      log(`💢 Сварка з ${P.name}: ${P.quarrel.why}. Поговоріть, щоб помиритися.`, 'bad');
    }
    if (P.quarrel && state.day - P.quarrel.day > 14) { P.quality = Math.max(0, P.quality - 0.3); P.happy = Math.max(0, P.happy - 0.3); }
    if (P.quality < 12 && chance(0.01) && typeof divorce === 'function') { news(`💔 ${P.name} іде від ${state.me.name}.`, 'city', 'bad'); divorce(); }
  }
  if (L.kidPath && state.day >= L.kidPath.until) {
    const k = L.kidPath.k; L.kidPath = null;
    const boy = chance(0.5), age = k === 'adopt' ? ri(1, 8) : 0;
    const kid = { id: 'kid' + (L.seq++), name: `${pick(boy ? MASC : FEM)} ${lastName()}`, boy, born: state.day - age * AGE_DAYS, edu: 0, trait: pick(Object.keys(CHILD_TRAITS)), skills: { business: 0, management: 0, coding: 0 }, look: randLook(), adopted: k === 'adopt' };
    L.kids.push(kid); L.happy = Math.min(100, L.happy + 12); if (P) P.happy = Math.min(100, P.happy + 10);
    news(`👶 У родині ${state.me.name} поповнення: ${kid.name}${k === 'adopt' ? ' (усиновлення)' : ''}.`, 'city', 'good');
  }
}
HOOKS.day.push(relDaily);
