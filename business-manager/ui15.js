'use strict';
/* БІЗНЕС ІМПЕРІЯ — v5.0: дизайн, створений у Sleek (sleek.design): іконки Phosphor, плаваюче нижнє меню, меню «Ще» як нижня шторка. */

const NAV_PH = {
  home: 'house', personal: 'user-circle', empire: 'chart-bar', achievements: 'trophy', dashboard: 'squares-four', map: 'city',
  businesses: 'briefcase', hq: 'building-office', finance: 'coins', ranking: 'crown', rivals: 'sword', world: 'globe-hemisphere-west',
  news: 'newspaper', politics: 'bank', media: 'megaphone', settings: 'game-controller',
};
const NAV_GOLD = new Set(['achievements', 'ranking']);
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
  const tile = (id) => { const x = byId[id]; if (!x) return ''; used.add(id); return `<button class="mtile" data-act="nav" data-v="${id}"><span class="mic ${NAV_GOLD.has(id) ? 'gold' : ''}">${NAV_PH[id] ? phIcon(NAV_PH[id] + '-fill', 24) : x[1]}</span><span class="mlbl">${MENU_LABEL[id] || x[2]}</span></button>`; };
  const groups = NAV_GROUPS.map(([g, ids]) => { const t = ids.map(tile).join(''); return t ? `<div class="mgrp"><h3>${g}</h3><div class="mgrid">${t}</div></div>` : ''; }).join('');
  const rest = NAV.filter((x) => !used.has(x[0])).map((x) => tile(x[0])).join('');
  showModal(`<div class="msheet"><div class="grab"></div><div class="row between"><h2>Ще</h2><small class="muted">v${GAME_VERSION}</small></div>${groups}${rest ? `<div class="mgrp"><div class="mgrid">${rest}</div></div>` : ''}<div class="row end"><button class="btn" data-act="whatsNew">🆕 Що нового</button><button class="btn" data-act="modalClose">Закрити</button></div></div>`);
  document.getElementById('modal').classList.add('as-sheet');
};
const _hideModal15 = hideModal;
hideModal = function () { const m = document.getElementById('modal'); if (m) m.classList.remove('as-sheet'); return _hideModal15.apply(this, arguments); };
const _showModal15 = showModal;
showModal = function () { const m = document.getElementById('modal'); if (m) m.classList.remove('as-sheet'); return _showModal15.apply(this, arguments); };
