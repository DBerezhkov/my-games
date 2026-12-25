// Графика «Ночного чата»: комната, аватарки, камера приюта, карта отключений. Всё SVG-строками.
(function (root) {
  const L = {
    red: { skin: '#d9b39a', coat: '#8a2a30', hair: '#2a1b18', back: 'long', top: 'part', scarf: '#c9b68a' },
    ushanka: { skin: '#cfa78c', coat: '#4a4637', hair: '#b9b5ad', top: 'ushanka', stache: '#c4c0b8' },
    cap: { skin: '#cda084', coat: '#26364a', hair: '#3b2516', top: 'cap', beard: true },
    girl: { skin: '#e3c0aa', coat: '#8a6a9c', hair: '#8a5a2b', back: 'tails', top: 'fringe', child: true },
    helmet: { skin: '#c99b7c', coat: '#c0702a', hair: '#4a4038', top: 'helmet', stache: '#4a4038' },
    granny: { skin: '#d3ad97', coat: '#4d3a52', hair: '#9a9593', back: 'bun', top: 'part', glasses: true, scarf: '#8d7b99' },
    hood: { skin: '#d6ae93', coat: '#5b6470', hair: '#221a18', back: 'hood', top: 'fringe' },
    bald: { skin: '#d0a486', coat: '#2b2b30', hair: '#5a4a3a', glasses: true, tie: '#9c2f2f' },
    pompom: { skin: '#d8b198', coat: '#2f5d50', hair: '#7a4a26', top: 'pompom' },
    hat: { skin: '#c8a088', coat: '#5a4a38', hair: '#1c1614', top: 'hat', stache: '#1c1614', tie: '#d5c9a6' },
    blonde: { skin: '#e2bea6', coat: '#4c7048', hair: '#d3ab58', back: 'long', top: 'fringe' },
    kerchief: { skin: '#cfa78f', coat: '#6b5140', hair: '#8f8a88', back: 'kerchief', top: 'kerchief' },
    op: { skin: '#cfae98', coat: '#3a3f48', hair: '#3a2a20', top: 'part', headset: true }
  };
  const BACK = {
    long: c => `<path d="M212 250q-6-122 88-122t88 122l12 142H200z" fill="${c}"/>`, bun: c => `<circle cx="300" cy="136" r="38" fill="${c}"/><path d="M216 260q-4-116 84-116t84 116z" fill="${c}"/>`,
    tails: c => `<path d="M218 250q0-112 82-112t82 112l-4 40H222z" fill="${c}"/><path d="M222 270q-44 40-26 122q24-8 34-92zM378 270q44 40 26 122q-24-8-34-92z" fill="${c}"/>`,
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
  // Человек по пропорциям из «Автобуса». pre - приставка к id градиентов, на экране много аватарок.
  function person(look, pre) {
    const k = L[look];
    const eyes = `<path d="M252 253q18-17 36 0q-18 13-36 0zM312 253q18-17 36 0q-18 13-36 0z" fill="#e9e4da"/><g fill="#1a1712"><circle cx="270" cy="251" r="8"/><circle cx="330" cy="251" r="8"/></g><g fill="#fff"><circle cx="273" cy="248" r="2"/><circle cx="333" cy="248" r="2"/></g><path d="M251 253q19-20 38 0M311 253q19-20 38 0" fill="none" stroke="#3a241d" stroke-width="3"/>
      <g class="lids" opacity="0"><path d="M250 253q20-22 40 0q-20 15-40 0zM310 253q20-22 40 0q-20 15-40 0z" fill="${k.skin}"/><path d="M251 255q19 10 38 0M311 255q19 10 38 0" fill="none" stroke="#3a241d" stroke-width="3"/></g>`;
    const mouth = '<path d="M276 324q24-9 48 0q-24 13-48 0z" fill="#965449"/><path d="M274 324q26 4 52 0" stroke="#3f1f1b" stroke-width="2.5" fill="none"/>';
    const face = 'M226 236q0-86 74-86t74 86q2 68-30 104q-22 24-44 24t-44-24q-32-36-30-104z', body = 'M110 640q-8-206 98-240q54-14 92-14t92 14q106 34 98 240z';
    const g = `<defs><radialGradient id="${pre}f" gradientUnits="userSpaceOnUse" cx="320" cy="215" r="150"><stop offset=".3" stop-color="#9fd8ff" stop-opacity=".12"/><stop offset=".55" stop-color="#0a0f18" stop-opacity="0"/><stop offset="1" stop-color="#0a0f18" stop-opacity=".8"/></radialGradient><linearGradient id="${pre}b"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient></defs>
      ${k.back === 'hood' || k.back === 'long' || k.back === 'kerchief' ? BACK[k.back](k.hair, k.coat) : ''}
      <path d="M270 330h60v82q-30 22-60 0z" fill="${k.skin}"/><path d="M270 344h60v26q-30 26-60 0z" opacity=".32"/>
      <path d="${body}" fill="${k.coat}"/><path d="${body}" fill="url(#${pre}b)"/><path d="M300 420v220" stroke="#000" stroke-opacity=".35" stroke-width="4"/><path d="M236 394q64 58 128 0l16 24q-80 66-160 0z" fill="${k.scarf || '#000'}" fill-opacity="${k.scarf ? 1 : .3}"/>${k.tie ? `<path d="M262 398l38 46l38-46l-10 76h-56z" fill="#e5e0d2"/><path d="M290 432h20l10 76l-20 24l-20-24z" fill="${k.tie}"/>` : ''}
      ${k.back === 'bun' || k.back === 'tails' ? BACK[k.back](k.hair) : ''}<g fill="${k.skin}"><ellipse cx="226" cy="264" rx="13" ry="22"/><ellipse cx="374" cy="264" rx="13" ry="22"/></g><path d="${face}" fill="${k.skin}"/><path d="${face}" fill="url(#${pre}f)"/>
      <g fill="#59302a" opacity=".28"><ellipse cx="270" cy="267" rx="21" ry="9"/><ellipse cx="330" cy="267" rx="21" ry="9"/></g><path d="M301 250q-7 32-13 42q12 9 25 1" fill="none" stroke="#7d4f3e" stroke-width="3"/><path d="M250 229q18-11 38-2M312 227q20-9 38 2" stroke="${k.hair}" stroke-width="6" fill="none"/>${eyes}
      ${k.beard ? `<path d="M228 276q8 84 72 88q64-4 72-88q-14 34-34 36q-38-14-76 0q-20-2-34-36z" fill="${k.hair}"/>` : ''}${k.stache ? `<path d="M252 316q48-30 96 0q-20 18-48 6q-28 12-48-6z" fill="${k.stache}"/>` : ''}${mouth}${TOP[k.top] ? TOP[k.top](k.hair) : ''}
      ${k.glasses ? '<g fill="none" stroke="#2b2022" stroke-width="4"><circle cx="270" cy="253" r="25"/><circle cx="330" cy="253" r="25"/><path d="M295 251h10M245 249l-16-5M355 249l16-5"/></g>' : ''}
      ${k.headset ? '<path d="M214 262q-6-140 86-140t86 140" fill="none" stroke="#15171b" stroke-width="12"/><rect x="200" y="236" width="30" height="58" rx="12" fill="#22252b"/><rect x="370" y="236" width="30" height="58" rx="12" fill="#22252b"/><path d="M216 292q4 50 60 46" fill="none" stroke="#15171b" stroke-width="6"/><circle cx="280" cy="338" r="8" fill="#3c4048"/><circle cx="215" cy="252" r="3" fill="#ff5a3c"/>' : ''}`;
    return k.child ? `<g transform="translate(66 168) scale(.78)">${g}</g>` : g;
  }
  // Аватарка с фоном «фото с телефона». Свои id, чтобы аватарки не перекрашивали друг друга.
  function avatar(look, pre) {
    const vb = L[look].child ? '186 254 228 228' : '166 112 268 268';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><defs><radialGradient id="${pre}g" cx=".6" cy=".3" r=".9"><stop offset="0" stop-color="#3b4f63"/><stop offset="1" stop-color="#0b1018"/></radialGradient></defs><rect x="0" y="0" width="600" height="640" fill="url(#${pre}g)"/>${person(look, pre)}</svg>`;
  }
  const flakes = (n, x0, y0, w, h, cls) => { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${x0 + (i * 137) % w}" cy="${y0 + (i * 89) % h}" r="${1 + i % 3}"/>`; return `<g class="${cls}" fill="#e8eff3" opacity=".75">${s}</g>`; };
  // Тёмная комната: окно с метелью за спиной монитора, стол, ИБП, кружка.
  function room() {
    let city = '', lit = '';
    [[0, 520, 90], [80, 470, 70], [150, 540, 60], [210, 430, 110], [320, 500, 80], [400, 450, 70], [470, 520, 90]].forEach(([x, y, w]) => { city += `<rect x="${x}" y="${y}" width="${w}" height="${700 - y}"/>`; });
    [[236, 470], [262, 520], [96, 500], [420, 486]].forEach(([x, y], i) => { lit += `<rect x="${x}" y="${y}" width="12" height="16" fill="${i % 2 ? '#e8a54a' : '#d98a3a'}" opacity="${.5 + i * .12}"/>`; });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice"><defs>
      <radialGradient id="rw" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#1c2a33"/><stop offset=".6" stop-color="#0d1217"/><stop offset="1" stop-color="#030405"/></radialGradient>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1622"/><stop offset="1" stop-color="#3a4a58"/></linearGradient>
      <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#6fe0b8" stop-opacity=".22"/><stop offset="1" stop-color="#6fe0b8" stop-opacity="0"/></radialGradient>
      <linearGradient id="desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a1e"/><stop offset="1" stop-color="#120c08"/></linearGradient>
      <clipPath id="wn"><rect x="1120" y="120" width="380" height="560"/></clipPath></defs>
      <rect width="1600" height="1000" fill="url(#rw)"/>
      <g clip-path="url(#wn)"><rect x="1120" y="120" width="380" height="560" fill="url(#sky)"/><g transform="translate(1110 0)" fill="#070a0e">${city}${lit}</g>${flakes(90, 1120, 120, 380, 560, 'snow')}<path d="M1120 300l380-120M1120 460l380-140" stroke="#cfdbe2" stroke-width="22" opacity=".07"/></g>
      <path d="M1110 110h400v580h-400z" fill="none" stroke="#1a1410" stroke-width="22"/><path d="M1310 110v580M1110 400h400" stroke="#1a1410" stroke-width="14"/><path d="M1096 690h428v22h-428z" fill="#241a12"/>
      <path d="M1060 90q40 300 20 640l70 10q-20-340-30-650z" fill="#2a1a1c"/><path d="M1546 90q-30 320-10 650l-60 6q10-340 20-656z" fill="#2a1a1c"/>
      <path d="M90 200h220v300H90z" fill="#131618" stroke="#0a0b0c" stroke-width="10"/><path d="M110 230h180M110 270h150M110 310h170" stroke="#2b3236" stroke-width="10"/><text x="200" y="420" text-anchor="middle" font-family="Courier New,monospace" font-size="20" fill="#3b4448">ПЛАН ЭВАКУАЦИИ</text>
      <ellipse cx="800" cy="470" rx="760" ry="470" fill="url(#glow)"/>
      <path d="M0 820h1600v180H0z" fill="url(#desk)"/><path d="M0 820h1600v10H0z" fill="#4b3828"/>
      <g transform="translate(1280 740)"><rect width="190" height="100" rx="8" fill="#17191b" stroke="#2e3236" stroke-width="4"/><text x="20" y="40" font-family="Courier New,monospace" font-size="24" fill="#5a6066">ИБП</text><circle class="led" cx="160" cy="30" r="7" fill="#57e08a"/><rect x="20" y="62" width="120" height="12" fill="#2a2d30"/><rect x="20" y="62" width="44" height="12" fill="#e0a03a"/></g>
      <g transform="translate(180 760)"><path d="M0 0h90l-8 110q-37 14-74 0z" fill="#6b2b26"/><path d="M90 20q44 4 36 40t-40 30" fill="none" stroke="#6b2b26" stroke-width="12"/><ellipse cx="45" cy="0" rx="45" ry="10" fill="#2a120f"/><path class="steam" d="M30-20q-14-30 6-60q16-30 0-60M60-26q-12-26 4-52" fill="none" stroke="#c9d4d8" stroke-width="5" opacity=".25"/></g>
      <rect width="1600" height="1000" fill="#000" opacity=".15"/></svg>`;
  }
  // Камера в спортзале приюта: люди на матах, чужие стоят в углу.
  function webcam(people, dark, time) {
    let s = '';
    const base = 4 + people;
    for (let i = 0; i < base; i++) { const x = 40 + (i % 6) * 46 + (i > 5 ? 22 : 0), y = 150 + Math.floor(i / 6) * 26, me = i >= 4;
      s += `<g><rect x="${x - 18}" y="${y + 6}" width="40" height="12" rx="3" fill="#3f5a4c"/><ellipse cx="${x}" cy="${y + 4}" rx="16" ry="9" fill="${me ? '#9fc2a8' : '#6f8f7a'}"/><circle cx="${x - 14}" cy="${y}" r="6" fill="${me ? '#d8f0dc' : '#a8c6b0'}"/></g>`; }
    for (let i = 0; i < dark; i++) { const x = 286 - i * 22, h = 66 + i * 6;
      s += `<g class="fig"><path d="M${x - 9} ${150}q-4-${h - 16} 9-${h - 6}q13-4 9 ${h - 6}z" fill="#030605"/><ellipse cx="${x}" cy="${150 - h + 6}" rx="7" ry="9" fill="#030605"/><path d="M${x - 9} ${150 - h + 26}q-8 30-6 54M${x + 9} ${150 - h + 26}q8 30 6 54" stroke="#030605" stroke-width="4" fill="none"/><g fill="#f4fff2"><circle cx="${x - 2.5}" cy="${150 - h + 6}" r="1.3"/><circle cx="${x + 2.5}" cy="${150 - h + 6}" r="1.3"/></g></g>`; }
    let grain = ''; for (let i = 0; i < 90; i++) grain += `<rect x="${(i * 97) % 320}" y="${(i * 53) % 200}" width="2" height="1" />`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><defs><radialGradient id="wv" cx=".5" cy=".5" r=".7"><stop offset=".5" stop-opacity="0"/><stop offset="1" stop-opacity=".85"/></radialGradient></defs>
      <rect width="320" height="200" fill="#1d2b24"/><path d="M0 0h320v96H0z" fill="#2b3d33"/><g fill="#13201a"><rect x="30" y="14" width="40" height="50"/><rect x="140" y="14" width="40" height="50"/></g><g stroke="#3f5848" stroke-width="3"><path d="M220 12v84M232 12v84M244 12v84M256 12v84M268 12v84M216 24h56M216 40h56M216 56h56M216 72h56"/></g>
      <path d="M0 96h320v104H0z" fill="#26362d"/><path d="M0 96h320" stroke="#476452" stroke-width="2"/><path d="M60 200l40-104M160 200V96M260 200l-40-104" stroke="#334a3c" stroke-width="2"/>
      <ellipse cx="160" cy="6" rx="60" ry="12" fill="#cfe8d4" opacity=".25"/>${s}
      <g fill="#cfe8d4" opacity=".18">${grain}</g><rect width="320" height="200" fill="url(#wv)"/>
      <circle class="rec" cx="14" cy="14" r="5" fill="#ff4a3a"/><text x="24" y="18" font-family="Courier New,monospace" font-size="12" fill="#d8f0dc">КАМ 2 ПРИЮТ</text><text x="314" y="192" text-anchor="end" font-family="Courier New,monospace" font-size="12" fill="#d8f0dc">${time}</text></svg>`;
  }
  // Карта отключений: шесть районов, река, статусы.
  const SHAPES = { 'Центральный': ['M150 110l90-10l30 70l-70 40l-60-30z', 190, 150], 'Заречный': ['M290 60l100-20l0 120l-80 10l-30-60z', 340, 100], 'Северный': ['M60 20l140-10l40 90l-90 10l-80-20z', 135, 55],
    'Промзона': ['M290 190l100-10v100l-110 10z', 340, 235], 'Старый город': ['M40 110l100 0l10 70l-30 60l-90-20z', 85, 175], 'Лесной': ['M130 240l60-30l80 10l10 80l-150 0z', 200, 270] };
  function map(st) {
    let s = '';
    const names = { evac: 'ЭВАКУИРОВАН', partial: 'частично', dark: 'нет света' };
    Object.keys(SHAPES).forEach(d => { const [p, x, y] = SHAPES[d], k = st[d];
      s += `<path d="${p}" fill="${k === 'evac' ? '#4a1414' : k === 'partial' ? '#3a3216' : '#13223a'}" stroke="#9fb3c0" stroke-width="2"/>${k === 'evac' ? `<path d="${p}" fill="url(#hx)"/>` : k === 'partial' ? `<path d="${p}" fill="url(#hp)"/>` : ''}
        <text x="${x}" y="${y}" text-anchor="middle" font-family="Courier New,monospace" font-size="13" font-weight="700" fill="#eef4f7">${d}</text><text x="${x}" y="${y + 16}" text-anchor="middle" font-family="Courier New,monospace" font-size="11" font-weight="700" fill="${k === 'evac' ? '#ff8c7a' : k === 'partial' ? '#ffd27a' : '#9fc6e8'}">${names[k]}</text>`; });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 320"><defs><pattern id="hx" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0l10 10M10 0L0 10" stroke="#ff5a3c" stroke-width="1.2" opacity=".5"/></pattern><pattern id="hp" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8l8-8" stroke="#ffc65e" stroke-width="1.2" opacity=".35"/></pattern></defs>
      <rect width="420" height="320" fill="#070b10"/><g stroke="#16202a" stroke-width="1">${[40, 80, 120, 160, 200, 240, 280].map(y => `<path d="M0 ${y}h420"/>`).join('')}${[60, 120, 180, 240, 300, 360].map(x => `<path d="M${x} 0v320"/>`).join('')}</g>
      ${s}<path d="M280 0q-20 80 10 160q30 80-10 160" fill="none" stroke="#2c5f86" stroke-width="12" opacity=".9"/><circle cx="70" cy="282" r="7" fill="#57e08a"/><text x="82" y="296" font-family="Courier New,monospace" font-size="11" fill="#57e08a">приют, школа №4</text></svg>`;
  }
  // Кадр с камеры приюта крупно: фигура смотрит в объектив.
  function scare() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="#1d2b24"/><path d="M0 0h600v260H0z" fill="#2b3d33"/>
      <path d="M150 600q-10-260 150-300q160 40 150 300z" fill="#020403"/><ellipse cx="300" cy="230" rx="96" ry="128" fill="#020403"/><path d="M220 330q-60 120-50 270M380 330q60 120 50 270" stroke="#020403" stroke-width="30" fill="none"/>
      <g fill="#f4fff2"><ellipse cx="262" cy="214" rx="9" ry="6"/><ellipse cx="338" cy="214" rx="9" ry="6"/></g><path d="M250 290q50 30 100 0" stroke="#0e1712" stroke-width="5" fill="none"/>
      <text x="22" y="40" font-family="Courier New,monospace" font-size="28" fill="#d8f0dc">КАМ 2 ПРИЮТ</text><circle cx="560" cy="30" r="12" fill="#ff4a3a"/></svg>`;
  }
  const api = { person, avatar, room, webcam, map, scare };
  if (typeof module !== 'undefined') module.exports = api; else root.Art = api;
})(this);
