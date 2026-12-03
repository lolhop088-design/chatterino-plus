'use strict';
/* БІЗНЕС ІМПЕРІЯ — v5.0: дизайн, створений у Sleek (sleek.design): іконки Phosphor, плаваюче нижнє меню, меню «Ще» як нижня шторка. */

const NAV_PH = {
  home: 'house', personal: 'user-circle', empire: 'chart-bar', achievements: 'trophy', dashboard: 'squares-four', map: 'city',
  businesses: 'briefcase', hq: 'building-office', finance: 'coins', ranking: 'crown', rivals: 'sword', world: 'globe-hemisphere-west',
  news: 'newspaper', politics: 'bank', media: 'megaphone', settings: 'game-controller',
};
const NAV_GOLD = new Set(['achievements', 'ranking']);
const NAV_COL = { home: '#4d84ff', empire: '#4d84ff', dashboard: '#5ec8ff', map: '#ff7a6e', achievements: '#e8b23a', businesses: '#4d84ff', hq: '#a78bfa', finance: '#3fcf8e', ranking: '#e8b23a', rivals: '#ff6b6f', world: '#5ec8ff', news: '#4d84ff', politics: '#e8b23a', media: '#ff7a6e', personal: '#a78bfa', settings: '#8fa0c2' };
const MENU_LABEL = { empire: 'Імперія', personal: 'Особисте', settings: 'Гра' };

// Нижнє меню: іконки замість емодзі (активна — заповнена)
const _renderNav15 = renderNav;
renderNav = function () {
  _renderNav15();
  const nav = document.getElementById('nav');
  if (!nav) return;
  for (const b of nav.querySelectorAll('button')) {
    const ic = b.querySelector('.ic'); if (!ic) continue;
    const id = b.dataset.v, active = b.classList.contains('active');
    const n = b.classList.contains('more') ? 'dots-three-circle' : NAV_PH[id];
    if (!n) continue;
    ic.innerHTML = phIcon(active || !PH[n] ? n + '-fill' : n, 22);
  }
};

// Меню «Ще» — нижня шторка з групами та плитками-іконками
ACT.more = () => {
  const byId = Object.fromEntries(NAV.map((x) => [x[0], x]));
  const used = new Set();
  const tile = (id) => { const x = byId[id]; if (!x) return ''; used.add(id); return `<button class="mtile" data-act="nav" data-v="${id}"><span class="mic" style="color:${NAV_COL[id] || 'var(--accent)'};background:color-mix(in srgb, ${NAV_COL[id] || 'var(--accent)'} 18%, transparent)">${NAV_PH[id] ? phIcon(NAV_PH[id] + '-fill', 24) : x[1]}</span><span class="mlbl">${MENU_LABEL[id] || x[2]}</span></button>`; };
  const groups = NAV_GROUPS.map(([g, ids]) => { const t = ids.map(tile).join(''); return t ? `<div class="mgrp"><h3>${g}</h3><div class="mgrid">${t}</div></div>` : ''; }).join('');
  const rest = NAV.filter((x) => !used.has(x[0])).map((x) => tile(x[0])).join('');
  showModal(`<div class="msheet"><div class="grab"></div><div class="row between"><h2>Ще</h2><small class="muted">v${GAME_VERSION}</small></div>${groups}${rest ? `<div class="mgrp"><div class="mgrid">${rest}</div></div>` : ''}<div class="row end"><button class="btn" data-act="whatsNew">🆕 Що нового</button><button class="btn" data-act="modalClose">Закрити</button></div></div>`);
  document.getElementById('modal').classList.add('as-sheet');
};
const _hideModal15 = hideModal;
hideModal = function () { const m = document.getElementById('modal'); if (m) m.classList.remove('as-sheet'); return _hideModal15.apply(this, arguments); };
const _showModal15 = showModal;
showModal = function () { const m = document.getElementById('modal'); if (m) m.classList.remove('as-sheet'); return _showModal15.apply(this, arguments); };

// ---------- v5.1: іконки на головній, рівна шапка, прокрутка без стрибків ----------
const HOME_PH = { business: ['briefcase', '#4d84ff'], economy: ['chart-line-up', '#3fcf8e'], state: ['bank', '#e8b23a'], city: ['map-pin', '#ff7a6e'], dev: ['flask', '#a78bfa'], other: ['sword', '#5ec8ff'] };
for (const c of HOME_CATS) if (HOME_PH[c.k]) c.icon = `<i class="hico" style="--ic:${HOME_PH[c.k][1]}">${phIcon(HOME_PH[c.k][0] + '-fill', 18)}</i>`;
const chip = (n, col, size = 22) => `<i class="hico big" style="--ic:${col}">${phIcon(n + '-fill', size)}</i>`;
const _homeV15 = VIEWS.home;
VIEWS.home = function () {
  let h = _homeV15.apply(this, arguments);
  h = h.replace('<div class="hlogo">👑', `<div class="hlogo"><span class="hcrown">${phIcon('crown-fill', 34)}</span>`)
    .replace(/aria-label="Сповіщення">🔔/, `aria-label="Сповіщення">${phIcon('bell-simple-fill', 22)}`)
    .replace(/aria-label="Події">✉️/, `aria-label="Події">${phIcon('bell-simple-fill', 22)}`)
    .replace('aria-label="Досягнення">🏆', `aria-label="Досягнення">${phIcon('trophy-fill', 22)}`)
    .replace('aria-label="Налаштування">⚙️', `aria-label="Налаштування">${phIcon('gear-six-fill', 22)}`)
    .replace('<span>💵</span>', `<span class="hmi">${phIcon('wallet-fill', 22)}</span>`)
    .replace('<span>🪙</span>', `<span class="hmi">${phIcon('coins-fill', 22)}</span>`)
    .replace('<span class="big">🚨</span>', chip('siren', '#ff6b6f'))
    .replace('<span class="big">🔮</span>', chip('chart-line-up', '#3fcf8e'))
    .replace('<span class="big">🎯</span>', chip('target', '#4d84ff'))
    .replace('<span class="big">🏆</span>', chip('trophy', '#e8b23a'))
    .replace('<span class="big">📅</span>', chip('calendar-dots', '#a78bfa'));
  return h;
};

// Прокрутка: поки гравець гортає, фонові оновлення екрана не перебудовують сторінку,
// а будь-яке перемальовування того самого розділу зберігає позицію прокрутки.
let _userScrollAt = 0;
for (const ev of ['scroll', 'touchstart', 'touchmove', 'wheel']) window.addEventListener(ev, () => { _userScrollAt = Date.now(); }, { passive: true, capture: true });
const _render15 = render;
render = function (force = true) {
  if (!state) return _render15(force);
  if (!force && Date.now() - _userScrollAt < 1500) { renderTop(); return; }
  const v = state.ui.view, y = window.scrollY, main = document.getElementById('main'), my = main ? main.scrollTop : 0;
  _render15(force);
  if (state.ui.view === v) {
    if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y);
    if (main && Math.abs(main.scrollTop - my) > 2) main.scrollTop = my;
  }
};

// ---------- Нові ілюстрації плиток головної (вектор, палітра Sleek: темно-синій + золото) ----------
(function () {
  const sky = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6d77a"/><stop offset=".55" stop-color="#e8b23a"/><stop offset="1" stop-color="#b8861c"/></linearGradient><radialGradient id="${id}r" cx=".8" cy=".2" r=".7"><stop offset="0" stop-color="#e8b23a" stop-opacity=".45"/><stop offset="1" stop-color="#e8b23a" stop-opacity="0"/></radialGradient></defs><rect width="200" height="140" fill="url(#${id})"/><rect width="200" height="140" fill="url(#${id}r)"/>`;
  const win = (x, y, w, h, n, c) => Array.from({ length: n }, (_, i) => `<rect x="${x + 2}" y="${y + 4 + i * (h / n)}" width="${w - 4}" height="1.6" fill="${c}" opacity="${0.35 + ((i * 7) % 5) / 10}"/>`).join('');
  const W = (s) => `<svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice">${s}</svg>`;
  Object.assign(ILL, {
    business: () => W(sky('nb', '#1c3f7a', '#0b1b3a') + [[96, 18, 30], [130, 34, 26], [158, 8, 28], [70, 44, 24], [186, 50, 20]].map(([x, y, w], i) => `<rect x="${x}" y="${y}" width="${w}" height="${140 - y}" fill="${i % 2 ? '#24477f' : '#1a3666'}"/><rect x="${x}" y="${y}" width="${w * 0.45}" height="${140 - y}" fill="#ffffff" opacity=".06"/>${win(x, y, w, 140 - y, Math.floor((140 - y) / 7), i === 2 ? '#f6d77a' : '#8fb4ff')}`).join('') + `<polygon points="158,8 172,0 186,8" fill="url(#nbg)"/><rect y="128" width="200" height="12" fill="#0b1b3a"/>`),
    economy: () => W(sky('ne', '#13284f', '#0b1b3a') + Array.from({ length: 12 }, (_, i) => { const x = 70 + i * 11, h = 10 + ((i * 29) % 22), y = 92 - i * 5 - h / 2, up = i % 3 !== 1; return `<line x1="${x + 3}" x2="${x + 3}" y1="${y - 5}" y2="${y + h + 5}" stroke="${up ? '#3fcf8e' : '#ff6b6f'}" stroke-width="1"/><rect x="${x}" y="${y}" width="6" height="${h}" rx="1" fill="${up ? '#3fcf8e' : '#ff6b6f'}" opacity=".85"/>`; }).join('') + `<path d="M64 112 L104 88 L128 96 L176 34" stroke="url(#neg)" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M168 30 L186 22 L182 42 Z" fill="#f6d77a"/>` + [[22, 7], [40, 10], [58, 5]].map(([x, n]) => Array.from({ length: n }, (_, k) => `<ellipse cx="${x}" cy="${128 - k * 5}" rx="11" ry="3.4" fill="url(#neg)" stroke="#8a6410" stroke-width=".5"/>`).join('')).join('')),
    state: () => W(sky('ns', '#2b5aa8', '#0b1b3a') + `<ellipse cx="100" cy="40" rx="26" ry="20" fill="url(#nsg)"/><rect x="96" y="12" width="8" height="10" fill="url(#nsg)"/><circle cx="100" cy="10" r="3" fill="#f6d77a"/><rect x="62" y="44" width="76" height="6" fill="#e9eef8"/><polygon points="40,62 100,46 160,62" fill="#dfe6f3"/><rect x="44" y="62" width="112" height="56" fill="#eef2fa"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${50 + i * 13.5}" y="66" width="6" height="48" rx="2" fill="#ffffff" stroke="#c9d3e6" stroke-width=".6"/>`).join('')}<rect x="38" y="118" width="124" height="7" fill="#c9d3e6"/><rect x="30" y="125" width="140" height="15" fill="#9fb0cf"/><rect x="92" y="94" width="16" height="24" rx="8" fill="#17356b"/>`),
    city: () => W(sky('nc', '#ff9a5a', '#1c2f5e') + `<circle cx="150" cy="58" r="16" fill="#ffd48a" opacity=".85"/>` + [[0, 70, 18], [16, 56, 14], [30, 76, 20], [48, 40, 12], [60, 60, 16], [76, 26, 10], [86, 50, 18], [104, 64, 14], [118, 36, 16], [134, 56, 18], [152, 44, 12], [164, 66, 16], [180, 52, 20]].map(([x, y, w], i) => `<rect x="${x}" y="${y}" width="${w}" height="${104 - y}" fill="${['#16294f', '#1d3564', '#13244a'][i % 3]}"/>${win(x, y, w, 104 - y, Math.floor((104 - y) / 9), '#f6d77a')}`).join('') + `<rect x="79" y="12" width="2" height="14" fill="#16294f"/><rect y="104" width="200" height="36" fill="#0e2349"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${8 + i * 28}" y="${110 + (i % 3) * 8}" width="16" height="1.4" fill="#f6d77a" opacity=".5"/>`).join('')}<path d="M0 118 Q100 104 200 118" stroke="#e8b23a" stroke-width="1.5" fill="none" opacity=".7"/>`),
    dev: () => W(sky('nd', '#1b3a78', '#081226') + `${Array.from({ length: 5 }, (_, i) => `<circle cx="${40 + i * 30}" cy="${30 + (i % 2) * 18}" r="3" fill="#5ec8ff" opacity=".7"/>`).join('')}<path d="M40 30 L70 48 L100 30 L130 48 L160 30" stroke="#5ec8ff" stroke-width="1" fill="none" opacity=".45"/><path d="M138 52 L138 76 L118 116 Q115 126 126 126 L170 126 Q181 126 178 116 L158 76 L158 52 Z" fill="#dfefff" opacity=".9"/><path d="M128 100 L168 100 L176 116 Q178 123 170 123 L126 123 Q118 123 120 116 Z" fill="url(#ndg)"/><rect x="134" y="46" width="28" height="7" rx="2" fill="#eef6ff"/><circle cx="140" cy="110" r="2.5" fill="#fff" opacity=".8"/><circle cx="152" cy="106" r="1.8" fill="#fff" opacity=".7"/><rect x="58" y="120" width="56" height="6" rx="2" fill="#c9d3e6"/><rect x="82" y="66" width="8" height="54" fill="#aab8d3"/><rect x="66" y="40" width="12" height="40" rx="3" fill="#eef2fa" transform="rotate(-24 72 60)"/><circle cx="92" cy="80" r="9" fill="#c9d3e6"/>`),
    other: () => W(sky('no', '#3a2a5c', '#0b1b3a') + `<polygon points="100,0 130,140 70,140" fill="#f6d77a" opacity=".08"/>${Array.from({ length: 4 }, (r) => r).map((_, r) => Array.from({ length: 8 }, (_, c) => `<rect x="${44 + c * 14}" y="${98 + r * 10}" width="14" height="10" fill="${(r + c) % 2 ? '#1d3463' : '#e9eef8'}" opacity=".9"/>`).join('')).join('')}<path d="M80 96 l0 -20 q-6 -4 -2 -12 q6 -6 12 0 q4 8 -2 12 l0 20 z" fill="url(#nog)"/><path d="M118 96 l0 -16 l-6 -10 l8 -6 l6 4 l6 -4 l2 10 l-6 6 l0 16 z" fill="#2a4a86"/><circle cx="160" cy="110" r="13" fill="#fff"/><path d="M160 98 l5 6 -5 5 -5 -5 Z M147 110 l6 -3 3 6 -5 4 Z M173 110 l-6 -3 -3 6 5 4 Z" fill="#0b1b3a"/><path d="M156 22 l5 10 11 2 -8 8 2 11 -10 -5 -10 5 2 -11 -8 -8 11 -2 Z" fill="url(#nog)"/><rect x="20" y="34" width="44" height="32" rx="3" fill="#eef2fa" transform="rotate(-10 42 50)"/>${Array.from({ length: 4 }, (_, i) => `<rect x="25" y="${40 + i * 6}" width="${i ? 32 : 24}" height="${i ? 2 : 4}" fill="#5b6b8a" transform="rotate(-10 42 50)"/>`).join('')}`),
  });
})();

// ---------- Ілюстрації плиток, намальовані в Google Stitch (без прапорів і людей) ----------
for (const k of ['business', 'economy', 'state', 'city', 'dev', 'other']) {
  ILL[k] = () => `<svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice"><rect width="200" height="140" fill="#0b1b3a"/><image href="img/tile-${k}.webp" x="0" y="0" width="200" height="140" preserveAspectRatio="xMidYMid slice"/></svg>`;
}
