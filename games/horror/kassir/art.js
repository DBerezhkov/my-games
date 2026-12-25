// Графика заправки: покупатель за прилавком, товары, деньги, две камеры. Только SVG-строки.
(function (root) {
  const L = {
    red: { skin: '#d9b39a', coat: '#8a2a30', hair: '#2a1b18', back: 'long', top: 'part', scarf: '#c9b68a' },
    ushanka: { skin: '#cfa78c', coat: '#4a4637', hair: '#b9b5ad', top: 'ushanka', stache: '#c4c0b8' },
    cap: { skin: '#cda084', coat: '#26364a', hair: '#3b2516', top: 'cap', beard: true },
    helmet: { skin: '#c99b7c', coat: '#c0702a', hair: '#4a4038', top: 'helmet', stache: '#4a4038' },
    granny: { skin: '#d3ad97', coat: '#4d3a52', hair: '#9a9593', back: 'bun', top: 'part', glasses: true, scarf: '#8d7b99' },
    hood: { skin: '#d6ae93', coat: '#5b6470', hair: '#221a18', back: 'hood', top: 'fringe' },
    bald: { skin: '#d0a486', coat: '#2b2b30', hair: '#5a4a3a', glasses: true, tie: '#9c2f2f' },
    pompom: { skin: '#d8b198', coat: '#2f5d50', hair: '#7a4a26', top: 'pompom' },
    hat: { skin: '#c8a088', coat: '#5a4a38', hair: '#1c1614', top: 'hat', stache: '#1c1614', tie: '#d5c9a6' },
    blonde: { skin: '#e2bea6', coat: '#4c7048', hair: '#d3ab58', back: 'long', top: 'fringe' },
    kerchief: { skin: '#cfa78f', coat: '#6b5140', hair: '#8f8a88', back: 'kerchief', top: 'kerchief' }
  };
  const HAT = { ushanka: '#64523f', cap: '#59636e', helmet: '#d8b02e', pompom: '#a33a2e', hat: '#3a2c20', kerchief: '#a83a3a', hood: '#5b6470' };
  const BACK = {
    long: c => `<path d="M212 250q-6-122 88-122t88 122l12 142H200z" fill="${c}"/>`, bun: c => `<circle cx="300" cy="136" r="38" fill="${c}"/><path d="M216 260q-4-116 84-116t84 116z" fill="${c}"/>`,
    hood: (c, k) => `<path d="M196 400q-24-280 104-280t104 280z" fill="${k}"/><path d="M212 380q-16-236 88-236t88 236z" fill="#15181c"/>`, kerchief: () => '<path d="M204 372q-20-246 96-246t96 246q-96 60-192 0z" fill="#a83a3a"/>'
  };
  const TOP = {
    part: c => `<path d="M226 246q0-92 74-92t74 92q-10-52-56-66q-52 8-92 66z" fill="${c}"/>`, fringe: c => `<path d="M226 248q-2-98 74-98t74 98q-6-42-24-44q-62 10-100 0q-18 4-24 44z" fill="${c}"/>`,
    ushanka: () => '<path d="M208 214q-4-96 92-96t92 96q-90-34-184 0z" fill="#3a2f26"/><path d="M206 214q94-46 188 0l-3 26q-90-32-182 0z" fill="#64523f"/><path d="M206 214q-14 66 8 98l16-6v-76zM394 214q14 66-8 98l-16-6v-76z" fill="#574634"/>',
    cap: () => '<path d="M220 212q0-84 80-84t80 84q-80-22-160 0z" fill="#59636e"/><path d="M214 212q86-30 172 0q4 16-12 18q-74-18-148 0q-16-2-12-18z" fill="#3c444d"/>',
    helmet: () => '<path d="M212 208q0-92 88-92t88 92z" fill="#d8b02e"/><path d="M288 116h24v92h-24z" fill="#a88318"/><path d="M200 208q100-24 200 0v14q-100-20-200 0z" fill="#e6c14a"/>',
    pompom: () => '<circle cx="300" cy="112" r="24" fill="#e8e2d4"/><path d="M218 214q0-92 82-92t82 92z" fill="#a33a2e"/><path d="M220 176q80-20 160 0" stroke="#e8e2d4" stroke-width="10" fill="none"/><path d="M214 204q86-20 172 0v24q-86-18-172 0z" fill="#e8e2d4"/>',
    hat: () => '<path d="M232 206q-4-96 36-96q32 12 64 0q40 0 36 96z" fill="#3a2c20"/><path d="M230 186q70-14 140 0v20H230z" fill="#120c08"/><path d="M176 212q124-34 248 0q-124 22-248 0z" fill="#46362a"/>',
    kerchief: () => '<path d="M214 262q-6-136 86-136t86 136q-18-74-86-74t-86 74z" fill="#a83a3a"/><g fill="#e8c86a"><circle cx="250" cy="176" r="6"/><circle cx="300" cy="156" r="6"/><circle cx="350" cy="176" r="6"/><circle cx="228" cy="214" r="5"/><circle cx="372" cy="214" r="5"/></g>'
  };
  // Лицо и плечи в координатах 600x640. pre - приставка к id градиентов.
  function person(v, pre = 'p') {
    const k = L[v.look], t = v.tell, up = t === 'tall' ? -150 : 0;
    const eyes = t === 'eyes' ? '<g fill="#050304"><ellipse cx="270" cy="252" rx="20" ry="17"/><ellipse cx="330" cy="252" rx="20" ry="17"/><path d="M262 264q-3 40 2 62q5-20 4-60zM332 266q2 50 6 70q5-30 1-72z" opacity=".75"/></g><g fill="#fff"><circle cx="272" cy="250" r="2.4"/><circle cx="332" cy="250" r="2.4"/></g>'
      : `<path d="M252 253q18-17 36 0q-18 13-36 0zM312 253q18-17 36 0q-18 13-36 0z" fill="#e9e4da"/><g fill="#1a1712"><circle cx="270" cy="251" r="8"/><circle cx="330" cy="251" r="8"/></g><g fill="#fff"><circle cx="273" cy="248" r="2"/><circle cx="333" cy="248" r="2"/></g><path d="M251 253q19-20 38 0M311 253q19-20 38 0" fill="none" stroke="#3a241d" stroke-width="3"/>
        <g class="lids" opacity="0"><path d="M250 253q20-22 40 0q-20 15-40 0zM310 253q20-22 40 0q-20 15-40 0z" fill="${k.skin}"/><path d="M251 255q19 10 38 0M311 255q19 10 38 0" fill="none" stroke="#3a241d" stroke-width="3"/></g>`;
    const mouth = t === 'smile' ? '<path d="M212 288q88 86 176 0q-6 78-88 82q-82-4-88-82z" fill="#1d0508"/><path d="M216 294q84 72 168 0l-6 20q-78 58-156 0z" fill="#ddd3b4"/><path d="M228 300v22M244 309v23M260 316v23M276 321v23M292 323v23M308 323v23M324 321v23M340 316v23M356 309v23M372 300v22" stroke="#594b36" stroke-width="2.5"/>'
      : '<path d="M276 324q24-9 48 0q-24 13-48 0z" fill="#965449"/><path d="M274 324q26 4 52 0" stroke="#3f1f1b" stroke-width="2.5" fill="none"/>';
    const blood = v.odd === 'nurse' ? '<g fill="#7d0f12"><path d="M196 418q14-22 34-6q16 20-8 32q-30 4-26-26z"/><circle cx="240" cy="438" r="7"/><circle cx="214" cy="454" r="6"/><path d="M366 408q20-10 28 8q2 22-18 22q-18-8-10-30z"/><path d="M332 430l6 26l6-24z"/></g>' : '';
    const face = 'M226 236q0-86 74-86t74 86q2 68-30 104q-22 24-44 24t-44-24q-32-36-30-104z', body = 'M110 640q-8-206 98-240q54-14 92-14t92 14q106 34 98 240z';
    return `<defs><radialGradient id="${pre}f" gradientUnits="userSpaceOnUse" cx="292" cy="225" r="140"><stop offset=".3" stop-color="#0f1a14" stop-opacity="0"/><stop offset="1" stop-color="#0f1a14" stop-opacity=".7"/></radialGradient><linearGradient id="${pre}b"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient></defs>
      ${k.back === 'hood' || k.back === 'long' || k.back === 'kerchief' ? `<g transform="translate(0 ${up})">${BACK[k.back](k.hair, k.coat)}</g>` : ''}
      <path d="M270 ${330 + up}h60v${82 - up}q-30 22-60 0z" fill="${k.skin}"/><path d="M270 ${344 + up}h60v${26 - up}q-30 26-60 0z" opacity=".32"/>
      <path d="${body}" fill="${k.coat}"/><path d="${body}" fill="url(#${pre}b)"/><path d="M300 420v220" stroke="#000" stroke-opacity=".35" stroke-width="4"/><path d="M236 394q64 58 128 0l16 24q-80 66-160 0z" fill="${k.scarf || '#000'}" fill-opacity="${k.scarf ? 1 : .3}"/>${k.tie ? `<path d="M262 398l38 46l38-46l-10 76h-56z" fill="#e5e0d2"/><path d="M290 432h20l10 76l-20 24l-20-24z" fill="${k.tie}"/>` : ''}${blood}
      <g transform="translate(0 ${up})">${k.back === 'bun' ? BACK.bun(k.hair) : ''}<g fill="${k.skin}"><ellipse cx="226" cy="264" rx="13" ry="22"/><ellipse cx="374" cy="264" rx="13" ry="22"/></g><path d="${face}" fill="${k.skin}"/><path d="${face}" fill="url(#${pre}f)"/>
      <g fill="#59302a" opacity=".28"><ellipse cx="270" cy="267" rx="21" ry="9"/><ellipse cx="330" cy="267" rx="21" ry="9"/></g><path d="M301 250q-7 32-13 42q12 9 25 1" fill="none" stroke="#7d4f3e" stroke-width="3"/><path d="M250 229q18-11 38-2M312 227q20-9 38 2" stroke="${k.hair}" stroke-width="6" fill="none"/>${eyes}
      ${k.beard ? `<path d="M228 276q8 84 72 88q64-4 72-88q-14 34-34 36q-38-14-76 0q-20-2-34-36z" fill="${k.hair}"/>` : ''}${k.stache ? `<path d="M252 316q48-30 96 0q-20 18-48 6q-28 12-48-6z" fill="${k.stache}"/>` : ''}${mouth}${TOP[k.top] ? TOP[k.top](k.hair) : ''}
      ${k.glasses ? '<g fill="none" stroke="#2b2022" stroke-width="4"><circle cx="270" cy="253" r="25"/><circle cx="330" cy="253" r="25"/><path d="M295 251h10M245 249l-16-5M355 249l16-5"/></g>' : ''}</g>`;
  }
  // Товары: [картинка, ширина], низ на линии b.
  const ITEM = {
    bread: (x, b) => [`<ellipse cx="${x + 38}" cy="${b - 18}" rx="38" ry="19" fill="#a8692e"/><path d="M${x + 14} ${b - 28}l10 12M${x + 32} ${b - 33}l10 12M${x + 50} ${b - 33}l10 12" stroke="#e0b070" stroke-width="4"/>`, 80],
    milk: (x, b) => [`<path d="M${x} ${b}v-62l10-14h26l10 14v62z" fill="#eef2f4"/><path d="M${x} ${b - 40}h46v24H${x}z" fill="#3c78b4"/><path d="M${x + 23} ${b}V${b - 62}" stroke="#000" stroke-opacity=".12" stroke-width="20"/>`, 48],
    coffee: (x, b) => [`<path d="M${x} ${b - 52}h38l-5 52H${x + 5}z" fill="#f1ebe0"/><path d="M${x - 3} ${b - 58}h44v8H${x - 3}z" fill="#3b2a20"/><path d="M${x + 3} ${b - 34}h32v14H${x + 3}z" fill="#8a3a2a"/><path d="M${x + 12} ${b - 66}q-6-10 4-18M${x + 24} ${b - 66}q-6-10 4-18" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/>`, 44],
    chips: (x, b) => [`<path d="M${x} ${b}l4-70q24 6 48 0l4 70q-28 6-56 0z" fill="#c4372b"/><circle cx="${x + 28}" cy="${b - 36}" r="13" fill="#f2c64a"/>`, 58],
    cig: (x, b) => [`<rect x="${x}" y="${b - 46}" width="32" height="46" fill="#f2f0ea"/><rect x="${x}" y="${b - 46}" width="32" height="16" fill="#b3241e"/><rect x="${x + 4}" y="${b - 24}" width="24" height="16" fill="#2a2a2a"/>`, 36],
    water: (x, b) => [`<path d="M${x + 8} ${b - 84}h12v10l8 10v64H${x}v-64l8-10z" fill="#9ccde4" fill-opacity=".7" stroke="#d8f0fa" stroke-width="2"/><rect x="${x}" y="${b - 52}" width="28" height="18" fill="#2c6fa8"/>`, 32],
    choc: (x, b) => [`<rect x="${x}" y="${b - 22}" width="74" height="22" rx="3" fill="#5a2f7a"/><text x="${x + 37}" y="${b - 6}" font-size="13" fill="#f0e2ff" text-anchor="middle" font-family="sans-serif">шоколад</text>`, 78],
    sandwich: (x, b) => [`<path d="M${x} ${b}l34-52l34 52z" fill="#e2c48c"/><path d="M${x + 8} ${b - 6}l26-38l26 38z" fill="#7fae52"/><path d="M${x} ${b}l34-52l34 52z" fill="#d6ecf2" fill-opacity=".35" stroke="#e8f4f8" stroke-width="2"/>`, 70],
    can: (x, b) => [`<rect x="${x}" y="${b - 54}" width="28" height="54" rx="5" fill="#1f8a3a"/><path d="M${x + 16} ${b - 46}l-8 18h8l-6 18" stroke="#e8f05a" stroke-width="4" fill="none"/><rect x="${x}" y="${b - 54}" width="28" height="6" fill="#c9d0cc"/>`, 30],
    bandage: (x, b) => [`<rect x="${x}" y="${b - 36}" width="40" height="36" rx="6" fill="#f2f2ee"/><path d="M${x + 20} ${b - 30}v24M${x + 8} ${b - 18}h24" stroke="#c42a2a" stroke-width="7"/>`, 44],
    salt: (x, b) => [`<rect x="${x}" y="${b - 50}" width="34" height="50" fill="#f4f4f6"/><rect x="${x}" y="${b - 36}" width="34" height="16" fill="#2a4fa0"/><text x="${x + 17}" y="${b - 23}" font-size="11" fill="#fff" text-anchor="middle" font-family="sans-serif">СОЛЬ</text>`, 36],
    meat: (x, b) => [`<path d="M${x} ${b}h86l-6-16H${x + 6}z" fill="#e8e8e0"/><path d="M${x + 10} ${b - 14}q6-26 36-24q36 2 32 22q-30 8-68 2z" fill="#a3152a"/><path d="M${x + 26} ${b - 26}q14-8 30 0" stroke="#f2d4d4" stroke-width="5" fill="none"/>`, 90],
    ice: (x, b) => [`<path d="M${x} ${b}q-4-40 10-62h44q14 22 10 62z" fill="#cfeaf5" fill-opacity=".85" stroke="#f4fbff" stroke-width="2"/><g fill="#fff" fill-opacity=".8"><rect x="${x + 12}" y="${b - 44}" width="16" height="16"/><rect x="${x + 32}" y="${b - 30}" width="16" height="16"/><rect x="${x + 14}" y="${b - 22}" width="14" height="14"/></g><text x="${x + 32}" y="${b - 50}" font-size="11" fill="#2a5a7a" text-anchor="middle" font-family="sans-serif">ЛЁД</text>`, 68]
  };
  function counterItems(items) {
    let s = '', x = 0;
    items.forEach(it => { const [svg, w] = ITEM[it](x, 0); s += svg; x += w + 8; });
    const k = Math.min(1, 330 / x);
    return `<g transform="translate(${200 + (330 - x * k) / 2} 486) scale(${k})">${s}</g>`;
  }
  function payment(p) {
    if (p.kind === 'coins') { let s = ''; for (let i = 0; i < 14; i++) s += `<ellipse cx="${620 + (i * 37) % 120}" cy="${478 - (i % 4) * 6}" rx="18" ry="7" fill="${i % 3 ? '#b8a070' : '#c9c9c0'}" stroke="#5a4a2a" stroke-width="2"/>`; return s; }
    if (p.kind === 'card') return `<g transform="translate(572 382) rotate(-4)"><rect width="214" height="128" rx="12" fill="#1d3550"/><rect width="214" height="128" rx="12" fill="url(#cardg)"/><rect x="20" y="30" width="36" height="28" rx="4" fill="#d9b85a"/><text x="20" y="84" font-size="16" fill="#c8d6e6" font-family="monospace">2202 **** 4821</text><text x="20" y="114" font-size="22" fill="#fff" font-family="sans-serif" font-weight="700">${p.name}</text></g>`;
    const old = p.year === 1961;
    return `<g transform="translate(566 388) rotate(3)"><rect width="224" height="104" fill="${old ? '#b58a55' : '#8fae95'}"/><rect x="6" y="6" width="212" height="92" fill="none" stroke="${old ? '#6b4520' : '#3f6a4c'}" stroke-width="3"/><circle cx="58" cy="52" r="30" fill="${old ? '#8c6234' : '#6c9479'}"/><text x="58" y="62" font-size="28" fill="${old ? '#3d250e' : '#1f3d29'}" text-anchor="middle" font-family="serif">${old ? '10' : '1000'}</text>
      <text x="152" y="34" font-size="13" fill="${old ? '#3d250e' : '#1f3d29'}" text-anchor="middle" font-family="serif">${old ? 'ГОСБАНК СССР' : 'БАНК РОССИИ'}</text><text x="152" y="62" font-size="13" fill="${old ? '#3d250e' : '#1f3d29'}" text-anchor="middle" font-family="serif">образца</text><text x="152" y="88" font-size="26" fill="${old ? '#3d250e' : '#1f3d29'}" text-anchor="middle" font-family="serif" font-weight="700">${p.year}</text></g>`;
  }
  const BOX = ['#b8402e', '#d9a43a', '#3a7aa8', '#6aa04a', '#e8e0cc', '#8a4ea0', '#c76a2a', '#2f8a7a'];
  function aisle(n, x, w, dark) {
    let s = `<rect x="${x}" y="110" width="${w}" height="372" fill="#2a312e"/>`;
    for (let r = 0; r < 5; r++) { const y = 130 + r * 70; s += `<rect x="${x + 6}" y="${y + 52}" width="${w - 12}" height="8" fill="#8d9893"/>`; for (let c = 0, cx = x + 12; cx < x + w - 30; c++) { const bw = 18 + (n * 7 + r * 5 + c * 11) % 16, bh = 28 + (n + r * 3 + c * 7) % 22; s += `<rect x="${cx}" y="${y + 52 - bh}" width="${bw}" height="${bh}" fill="${BOX[(n + r * 3 + c) % 8]}"/>`; cx += bw + 4; } }
    s += `<rect x="${x + w / 2 - 50}" y="66" width="100" height="34" rx="3" fill="${dark ? '#1a1d1c' : '#e6efe8'}"/><text x="${x + w / 2}" y="91" font-size="22" text-anchor="middle" font-family="sans-serif" fill="${dark ? '#3a3f3c' : '#20402c'}">РЯД ${n + 1}</text>`;
    if (dark) s += `<rect x="${x}" y="104" width="${w}" height="378" fill="#020303" opacity=".95"/><g fill="#e8f0d0"><circle cx="${x + w / 2 - 8}" cy="${200 + n * 40}" r="3"/><circle cx="${x + w / 2 + 8}" cy="${200 + n * 40}" r="3"/></g>`;
    return s;
  }
  // dark: сколько рядов погасло; гаснут в порядке 3, 1, 2.
  function shop(v, dark) {
    const off = [2, 0, 1].slice(0, dark);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 640"><defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f8c84"/><stop offset="1" stop-color="#3b4541"/></linearGradient>
      <radialGradient id="vg" cx=".5" cy=".45" r=".7"><stop offset=".5" stop-opacity="0"/><stop offset="1" stop-opacity=".8"/></radialGradient><linearGradient id="cardg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <linearGradient id="ctr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3ccc5"/><stop offset="1" stop-color="#7e8a83"/></linearGradient></defs>
      <rect width="800" height="640" fill="url(#wall)"/><rect width="800" height="44" fill="#1f2422"/>
      ${aisle(0, 10, 240, off.includes(0))}${aisle(1, 280, 240, off.includes(1))}${aisle(2, 550, 240, off.includes(2))}<rect y="44" width="800" height="440" fill="#08120d" opacity=".32"/>
      <g class="tube"><rect x="120" y="16" width="560" height="12" rx="6" fill="#f4fff6"/><ellipse cx="400" cy="30" rx="330" ry="40" fill="#e8fff0" opacity=".18"/></g>
      ${v ? `<g transform="translate(130 64) scale(.9)">${person(v, 's')}</g>` : ''}
      <rect x="0" y="470" width="800" height="22" fill="url(#ctr)"/><rect x="0" y="492" width="800" height="148" fill="#3b2320"/><path d="M0 520h800M0 600h800" stroke="#7a2b22" stroke-width="10"/><text x="400" y="575" font-size="30" text-anchor="middle" font-family="sans-serif" fill="#c9a65a" letter-spacing="6">ЗАПРАВКА 212 КМ</text>
      <g><rect x="22" y="392" width="150" height="86" rx="6" fill="#262b29"/><rect x="34" y="404" width="96" height="36" fill="#0d2a18"/><text x="124" y="430" font-size="22" text-anchor="end" font-family="monospace" fill="#5cf08a">${v ? (v.items.length * 87 + 1200) + ',00' : '0,00'}</text><g fill="#4a524e"><rect x="34" y="448" width="22" height="10"/><rect x="62" y="448" width="22" height="10"/><rect x="90" y="448" width="22" height="10"/><rect x="140" y="404" width="22" height="54"/></g></g>
      ${v ? counterItems(v.items) + payment(v.pay) : ''}<rect width="800" height="640" fill="#a6e0b8" opacity=".05" pointer-events="none"/><rect width="800" height="640" fill="url(#vg)" pointer-events="none"/></svg>`;
  }
  // Серые тона для камер, чуть в зелень.
  function gray(hex) { const n = parseInt(hex.slice(1), 16), l = ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) * .85 + 20; const h = x => Math.round(Math.min(255, x)).toString(16).padStart(2, '0'); return '#' + h(l * .86) + h(l) + h(l * .9); }
  function frame(id, title, time, body) {
    let lines = ''; for (let y = 0; y < 280; y += 4) lines += `M0 ${y}h400`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280"><defs><radialGradient id="${id}v" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-opacity=".85"/></radialGradient></defs><rect width="400" height="280" fill="#0b120e"/>${body}
      <path d="${lines}" stroke="#000" stroke-opacity=".28" stroke-width="1.5"/><rect width="400" height="280" fill="#7dff9e" opacity=".06"/><rect width="400" height="280" fill="url(#${id}v)"/>
      <text x="12" y="24" font-size="16" font-family="monospace" fill="#cfe8d4">${title}</text><text x="388" y="24" font-size="16" font-family="monospace" fill="#cfe8d4" text-anchor="end">${time}</text><circle cx="18" cy="264" r="6" fill="#e03a2a" class="rec"/><text x="30" y="270" font-size="14" font-family="monospace" fill="#cfe8d4">ЗАП</text></svg>`;
  }
  // ghost: в зале никого, а на камере у кассы кто-то уже стоит и смотрит вверх.
  function cam1(v, time, ghost) {
    let fig = '';
    if (!v && ghost) fig = '<g opacity=".8"><ellipse cx="200" cy="218" rx="60" ry="40" fill="#0c100e"/><ellipse cx="200" cy="184" rx="26" ry="32" fill="#0c100e"/><g fill="#e8ffe8"><circle cx="191" cy="180" r="2.4"/><circle cx="209" cy="180" r="2.4"/></g></g>';
    if (v && v.cam !== 'none') {
      const k = L[v.look], coat = gray(k.coat), top = gray(HAT[k.top] || HAT[k.back] || k.hair);
      fig = `<ellipse cx="200" cy="214" rx="76" ry="44" fill="${coat}"/><path d="M134 220q66 34 132 0" stroke="#000" stroke-opacity=".3" stroke-width="6" fill="none"/>`;
      if (v.cam === 'back') fig += `<ellipse cx="200" cy="176" rx="31" ry="27" fill="${top}"/><path d="M178 160q22-12 44 0" stroke="#fff" stroke-opacity=".12" stroke-width="5" fill="none"/>`;
      if (v.cam === 'face') fig += `<ellipse cx="200" cy="182" rx="30" ry="34" fill="${gray(k.skin)}"/><path d="M170 168q30-34 60 0q-8-28-30-30q-22 2-30 30z" fill="${top}"/><g fill="#050806"><ellipse cx="188" cy="182" rx="7" ry="8"/><ellipse cx="212" cy="182" rx="7" ry="8"/></g><g fill="#e8ffe8"><circle cx="190" cy="181" r="1.6"/><circle cx="212" cy="181" r="1.6"/></g><path d="M188 202q12 6 24 0" stroke="#050806" stroke-width="3" fill="none"/>`;
      if (v.cam === 'tall') fig += `<rect x="186" y="0" width="28" height="186" fill="${gray(k.skin)}"/><path d="M186 0v186M214 0v186" stroke="#000" stroke-opacity=".3" stroke-width="4"/><path d="M160 0h80l-14 26h-52z" fill="${top}"/>`;
    }
    let goods = ''; if (v) v.items.slice(0, 8).forEach((it, i) => { goods += `<rect x="${158 + i * 12}" y="${84 - (i % 2) * 4}" width="10" height="12" fill="#a9b6ad"/>`; });
    return frame('c1', 'КАМ 1  КАССА', time, `<path d="M0 280h400L330 92H70z" fill="#2c3630"/><path d="M50 280L96 92M150 280l20-188M250 280l-20-188M350 280L304 92M40 200h320M58 140h284" stroke="#3b4741" stroke-width="2"/>
      <rect x="0" y="40" width="64" height="240" fill="#1e2622"/><rect x="336" y="40" width="64" height="240" fill="#1e2622"/><path d="M0 90h64M0 150h64M0 210h64M336 90h64M336 150h64M336 210h64" stroke="#56635b" stroke-width="5"/>
      <ellipse cx="200" cy="74" rx="34" ry="14" fill="#55625a"/><circle cx="200" cy="56" r="14" fill="#3c4842"/><rect x="96" y="80" width="208" height="30" fill="#6e7c73"/><rect x="96" y="78" width="208" height="8" fill="#93a198"/><rect x="104" y="70" width="34" height="18" fill="#3a4540"/>${goods}${fig}`);
  }
  function flakes(n, w, h) { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${(i * 137) % w}" cy="${(i * 89) % h}" r="${1 + i % 2}"/>`; return `<g class="snow" fill="#e8f2ec" opacity=".75">${s}</g>`; }
  function cam2(v, time) {
    let s = '';
    if (v && v.car) {
      const c = gray(v.paint);
      if (v.tracks) s += `<path d="M-10 250q60-10 84-42M-10 282q90-12 126-70M-10 266q40-4 64-20" stroke="#2c3530" stroke-width="13" fill="none"/>`;
      s += v.car === 'truck'
        ? `<rect x="20" y="104" width="150" height="96" fill="#7d8a82"/><rect x="170" y="128" width="62" height="72" rx="6" fill="${c}"/><rect x="198" y="136" width="28" height="26" fill="#121a16"/><g fill="#0c100e"><circle cx="50" cy="204" r="14"/><circle cx="90" cy="204" r="14"/><circle cx="210" cy="204" r="14"/></g><rect x="20" y="100" width="150" height="6" fill="#e6eee8"/>`
        : `<path d="M40 200v-28q4-14 22-16l26-26h72l30 26q18 2 20 16v28z" fill="${c}"/><path d="M94 136h28v22H76zM130 136h26l22 22h-48z" fill="#121a16"/><path d="M92 130h66l6 4H88z" fill="#e6eee8"/><g fill="#0c100e"><circle cx="78" cy="204" r="15"/><circle cx="178" cy="204" r="15"/></g><g fill="#5a6660"><circle cx="78" cy="204" r="6"/><circle cx="178" cy="204" r="6"/></g>`;
    } else if (v) { for (let i = 0; i < 11; i++) s += `<ellipse cx="${10 + i * 32}" cy="${272 - i * 7 + (i % 2) * 6}" rx="6" ry="3" fill="#4a554e"/>`; }
    return frame('c2', 'КАМ 2  КОЛОНКИ', time, `<rect width="400" height="130" fill="#0e1512"/><path d="M0 130h400v150H0z" fill="#8e9b93"/><path d="M0 130h400v14H0z" fill="#6d7a72"/>
      <rect x="342" y="84" width="54" height="112" fill="#d3e2d6" opacity=".55"/><rect x="342" y="84" width="54" height="112" fill="none" stroke="#2a332e" stroke-width="5"/>
      <rect x="20" y="30" width="300" height="20" fill="#2e3833"/><rect x="40" y="50" width="260" height="5" fill="#e8f4ec" opacity=".8"/><rect x="96" y="50" width="10" height="150" fill="#3b4741"/><rect x="250" y="50" width="10" height="150" fill="#3b4741"/>
      <rect x="226" y="120" width="34" height="80" fill="#4f5d55"/><rect x="232" y="128" width="22" height="14" fill="#b9d8c2"/><text x="243" y="162" font-size="16" text-anchor="middle" font-family="monospace" fill="#cfe8d4">2</text>${s}${flakes(60, 400, 280)}`);
  }
  // Крупное лицо для испуга.
  const scare = v => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="160 110 280 280"><rect x="0" y="0" width="600" height="640" fill="#000"/>${person(v, 'x')}</svg>`;
  const api = { person, shop, cam1, cam2, scare, ITEM };
  if (typeof module !== 'undefined') module.exports = api; else root.Art = api;
})(this);
