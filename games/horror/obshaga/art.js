// Вся графика общежития: вестибюль, карточка жильца, журнал, доска ключей, фасад. Только SVG-строки.
(function (root) {
  const L = {
    ushanka: { skin: '#cfa78c', coat: '#4a4637', hair: '#b9b5ad', top: 'ushanka', stache: '#c4c0b8', mark: 'scar' },
    cap: { skin: '#cda084', coat: '#26364a', hair: '#3b2516', top: 'cap', beard: true, mark: 'mole' },
    bald: { skin: '#d0a486', coat: '#2b2b30', hair: '#5a4a3a', glasses: true, tie: '#9c2f2f', mark: 'mole' },
    hat: { skin: '#c8a088', coat: '#5a4a38', hair: '#1c1614', top: 'hat', stache: '#1c1614', mark: 'scar' },
    hood: { skin: '#d6ae93', coat: '#5b6470', hair: '#221a18', back: 'hood', top: 'fringe', mark: 'scar' },
    knit: { skin: '#c99b7c', coat: '#3f5560', hair: '#4a4038', top: 'knit', stache: '#4a4038', mark: 'mole' },
    red: { skin: '#d9b39a', coat: '#8a2a30', hair: '#2a1b18', back: 'long', top: 'part', scarf: '#c9b68a', mark: 'mole' },
    granny: { skin: '#d3ad97', coat: '#4d3a52', hair: '#9a9593', back: 'bun', top: 'part', glasses: true, scarf: '#8d7b99', mark: 'mole' },
    blonde: { skin: '#e2bea6', coat: '#4c7048', hair: '#d3ab58', back: 'long', top: 'fringe', mark: 'scar' },
    kerchief: { skin: '#cfa78f', coat: '#6b5140', hair: '#8f8a88', back: 'kerchief', top: 'kerchief', mark: 'mole' },
    pompom: { skin: '#d8b198', coat: '#2f5d50', hair: '#7a4a26', top: 'pompom', mark: 'scar' }
  };
  const BACK = {
    long: c => `<path d="M212 250q-6-122 88-122t88 122l12 142H200z" fill="${c}"/>`, bun: c => `<circle cx="300" cy="136" r="38" fill="${c}"/><path d="M216 260q-4-116 84-116t84 116z" fill="${c}"/>`,
    hood: (c, k) => `<path d="M196 400q-24-280 104-280t104 280z" fill="${k}"/><path d="M212 380q-16-236 88-236t88 236z" fill="#15181c"/>`, kerchief: () => '<path d="M204 372q-20-246 96-246t96 246q-96 60-192 0z" fill="#a83a3a"/>'
  };
  const TOP = {
    part: c => `<path d="M226 246q0-92 74-92t74 92q-10-52-56-66q-52 8-92 66z" fill="${c}"/>`, fringe: c => `<path d="M226 248q-2-98 74-98t74 98q-6-42-24-44q-62 10-100 0q-18 4-24 44z" fill="${c}"/>`,
    ushanka: () => '<path d="M208 214q-4-96 92-96t92 96q-90-34-184 0z" fill="#3a2f26"/><path d="M206 214q94-46 188 0l-3 26q-90-32-182 0z" fill="#64523f"/><path d="M206 214q-14 66 8 98l16-6v-76zM394 214q14 66-8 98l-16-6v-76z" fill="#574634"/>',
    cap: () => '<path d="M220 212q0-84 80-84t80 84q-80-22-160 0z" fill="#59636e"/><path d="M214 212q86-30 172 0q4 16-12 18q-74-18-148 0q-16-2-12-18z" fill="#3c444d"/>',
    knit: () => '<path d="M216 214q0-100 84-100t84 100z" fill="#2c3f6a"/><path d="M212 200q88-22 176 0v24q-88-20-176 0z" fill="#3c5590"/><path d="M240 140v60M270 124v76M300 118v82M330 124v76M360 140v60" stroke="#22325a" stroke-width="5"/>',
    pompom: () => '<circle cx="300" cy="112" r="24" fill="#e8e2d4"/><path d="M218 214q0-92 82-92t82 92z" fill="#a33a2e"/><path d="M220 176q80-20 160 0" stroke="#e8e2d4" stroke-width="10" fill="none"/><path d="M214 204q86-20 172 0v24q-86-18-172 0z" fill="#e8e2d4"/>',
    hat: () => '<path d="M232 206q-4-96 36-96q32 12 64 0q40 0 36 96z" fill="#3a2c20"/><path d="M230 186q70-14 140 0v20H230z" fill="#120c08"/><path d="M176 212q124-34 248 0q-124 22-248 0z" fill="#46362a"/>',
    kerchief: () => '<path d="M214 262q-6-136 86-136t86 136q-18-74-86-74t-86 74z" fill="#a83a3a"/><g fill="#e8c86a"><circle cx="250" cy="176" r="6"/><circle cx="300" cy="156" r="6"/><circle cx="350" cy="176" r="6"/><circle cx="228" cy="214" r="5"/><circle cx="372" cy="214" r="5"/></g>'
  };
  const R16 = [101, 102, 103, 104, 201, 202, 203, 204, 301, 302, 303, 304, 401, 402, 403, 404];
  const MARK = { mole: '<circle cx="262" cy="296" r="8" fill="#3a1d16"/>', scar: '<path d="M246 276l22 46M248 292l14-6M254 308l14-6" stroke="#8b4136" stroke-width="5" fill="none" stroke-linecap="round"/>' };
  // o: pre - приставка id, mirror - примета на другой стороне, snow - в снегу, neck - голова свёрнута, hand - пальцев на ручке (0 - без руки), still - без моргания.
  function person(look, o = {}) {
    const k = L[look], pre = o.pre || 'p';
    const eyes = `<path d="M252 253q18-17 36 0q-18 13-36 0zM312 253q18-17 36 0q-18 13-36 0z" fill="#e9e4da"/><g fill="#1a1712"><circle cx="270" cy="251" r="8"/><circle cx="330" cy="251" r="8"/></g><g fill="#fff"><circle cx="273" cy="248" r="2"/><circle cx="333" cy="248" r="2"/></g><path d="M251 253q19-20 38 0M311 253q19-20 38 0" fill="none" stroke="#3a241d" stroke-width="3"/>
        <g class="${o.still ? '' : 'lids'}" opacity="0"><path d="M250 253q20-22 40 0q-20 15-40 0zM310 253q20-22 40 0q-20 15-40 0z" fill="${k.skin}"/><path d="M251 255q19 10 38 0M311 255q19 10 38 0" fill="none" stroke="#3a241d" stroke-width="3"/></g>`;
    const mouth = o.neck ? '<path d="M270 322q30-10 60 0q-30 30-60 0z" fill="#2a0708"/>' : '<path d="M276 324q24-9 48 0q-24 13-48 0z" fill="#965449"/><path d="M274 324q26 4 52 0" stroke="#3f1f1b" stroke-width="2.5" fill="none"/>';
    const mark = o.mirror ? `<g transform="matrix(-1 0 0 1 600 0)">${MARK[k.mark]}</g>` : MARK[k.mark];
    const face = 'M226 236q0-86 74-86t74 86q2 68-30 104q-22 24-44 24t-44-24q-32-36-30-104z', body = 'M110 640q-8-206 98-240q54-14 92-14t92 14q106 34 98 240z';
    let snow = '', hs = '';
    if (o.snow) { for (let i = 0; i < 46; i++) { const x = 176 + (i * 73) % 250, d = Math.abs(x - 300); snow += `<circle cx="${x}" cy="${(d < 62 ? 404 : 378 + d * .33) + (i * 37) % 22}" r="${3 + i % 4}"/>`; } for (let i = 0; i < 24; i++) { const x = 238 + (i * 41) % 126; hs += `<circle cx="${x}" cy="${136 + Math.pow((x - 300) / 12, 2) + (i * 13) % 14}" r="${3 + i % 4}"/>`; } snow = `<g fill="#eef4f7">${snow}</g>`; hs = `<g fill="#eef4f7">${hs}</g>`; }
    let hand = '';
    if (o.hand) { for (let i = 0; i < o.hand; i++) hand += `<rect x="-38" y="${-34 + i * 15}" width="54" height="14" rx="7" fill="${k.skin}" stroke="#5c3b2c" stroke-width="1.6"/>`;
      hand = `<g transform="translate(500 392) scale(1.25)"><path d="M-70 -60l140 220" stroke="#1d2a5a" stroke-width="9" stroke-linecap="round"/><path d="M60 140l14 26" stroke="#c9c2a8" stroke-width="5"/><path d="M-90 ${o.hand * 15 + 10}h-70l-20 140h120z" fill="${k.coat}"/><ellipse cx="-34" cy="${o.hand * 7.5 - 20}" rx="30" ry="${o.hand * 7.5 + 12}" fill="${k.skin}" stroke="#5c3b2c" stroke-width="1.6"/>${hand}</g>`; }
    const back = k.back === 'hood' || k.back === 'long' || k.back === 'kerchief' ? BACK[k.back](k.hair, k.coat) : '';
    const head = `${k.back === 'bun' ? BACK.bun(k.hair) : ''}<g fill="${k.skin}"><ellipse cx="226" cy="264" rx="13" ry="22"/><ellipse cx="374" cy="264" rx="13" ry="22"/></g><path d="${face}" fill="${k.skin}"/><path d="${face}" fill="url(#${pre}f)"/>
      <g fill="#59302a" opacity=".28"><ellipse cx="270" cy="267" rx="21" ry="9"/><ellipse cx="330" cy="267" rx="21" ry="9"/></g><path d="M301 250q-7 32-13 42q12 9 25 1" fill="none" stroke="#7d4f3e" stroke-width="3"/><path d="M250 229q18-11 38-2M312 227q20-9 38 2" stroke="${k.hair}" stroke-width="6" fill="none"/>${eyes}
      ${k.beard ? `<path d="M228 276q8 84 72 88q64-4 72-88q-14 34-34 36q-38-14-76 0q-20-2-34-36z" fill="${k.hair}"/>` : ''}${k.stache ? `<path d="M252 316q48-30 96 0q-20 18-48 6q-28 12-48-6z" fill="${k.stache}"/>` : ''}${mouth}${TOP[k.top] ? TOP[k.top](k.hair) : ''}
      ${k.glasses ? '<g fill="none" stroke="#2b2022" stroke-width="4"><circle cx="270" cy="253" r="25"/><circle cx="330" cy="253" r="25"/><path d="M295 251h10M245 249l-16-5M355 249l16-5"/></g>' : ''}${mark}${hs}`;
    const tilt = s => o.neck ? `<g transform="rotate(-104 300 384)">${s}</g>` : s;
    return `<defs><radialGradient id="${pre}f" gradientUnits="userSpaceOnUse" cx="292" cy="225" r="140"><stop offset=".3" stop-color="#200f0a" stop-opacity="0"/><stop offset="1" stop-color="#200f0a" stop-opacity=".75"/></radialGradient><linearGradient id="${pre}b"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient></defs>
      ${tilt(back)}${o.neck ? '<path d="M268 330h64v90q-32 20-64 0z" fill="' + k.skin + '"/><path d="M272 350q30 30 60 10" stroke="#6b2a22" stroke-width="5" fill="none"/>' : `<path d="M270 330h60v82q-30 22-60 0z" fill="${k.skin}"/><path d="M270 344h60v26q-30 26-60 0z" opacity=".32"/>`}
      <path d="${body}" fill="${k.coat}"/><path d="${body}" fill="url(#${pre}b)"/><path d="M300 420v220" stroke="#000" stroke-opacity=".35" stroke-width="4"/><path d="M236 394q64 58 128 0l16 24q-80 66-160 0z" fill="${k.scarf || '#000'}" fill-opacity="${k.scarf ? 1 : .3}"/>${k.tie ? `<path d="M262 398l38 46l38-46l-10 76h-56z" fill="#e5e0d2"/><path d="M290 432h20l10 76l-20 24l-20-24z" fill="${k.tie}"/>` : ''}${snow}
      ${tilt(head)}${hand}`;
  }
  const sign = (name, x, y, mirror, size = 26) => `<g ${mirror ? `transform="translate(${2 * x + name.length * size * .5} 0) scale(-1 1)"` : ''}><text x="${x}" y="${y}" font-size="${size}" font-style="italic" font-family="'Segoe Script','Brush Script MT','URW Chancery L',cursive" fill="#1b2a6b">${name}</text><path d="M${x} ${y + 6}q${name.length * size * .25} 10 ${name.length * size * .55} -6" stroke="#1b2a6b" stroke-width="2" fill="none"/></g>`;
  const flakes = (n, w, h, x0 = 0, y0 = 0) => { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${x0 + (i * 137) % w}" cy="${y0 + (i * 89) % h}" r="${1 + i % 3}"/>`; return `<g class="snow" fill="#e8eff3" opacity=".8">${s}</g>`; };
  // Вестибюль со стороны стойки. v - кто стоит у стойки или null.
  function scene(v) {
    let tiles = ''; for (let r = 0; r < 6; r++) for (let c = -6; c < 7; c++) { const y0 = 430 + r * r * 6 + r * 14, y1 = 430 + (r + 1) * (r + 1) * 6 + (r + 1) * 14, k0 = 1 + r * .55, k1 = 1 + (r + 1) * .55; if ((r + c) % 2) tiles += `<path d="M${500 + c * 80 * k0} ${y0}h${80 * k0}L${500 + (c + 1) * 80 * k1} ${y1}h${-80 * k1}z"/>`; }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4a3e"/><stop offset="1" stop-color="#7c7a64"/></linearGradient>
      <radialGradient id="tb" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#e8f2d8" stop-opacity=".35"/><stop offset="1" stop-color="#e8f2d8" stop-opacity="0"/></radialGradient><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1320"/><stop offset="1" stop-color="#3a4c5c"/></linearGradient>
      <radialGradient id="vg" cx=".5" cy=".45" r=".75"><stop offset=".45" stop-opacity="0"/><stop offset="1" stop-opacity=".88"/></radialGradient></defs>
      <rect width="1000" height="600" fill="url(#wl)"/><path d="M0 260h1000v170H0z" fill="#2c4638"/><path d="M0 260h1000" stroke="#1a2a22" stroke-width="6"/><path d="M0 430h1000v170H0z" fill="#5b4a3a"/><g fill="#3a2e24">${tiles}</g>
      <g transform="translate(380 100)"><rect width="240" height="332" fill="#3d2a1c"/><rect x="14" y="14" width="100" height="300" fill="url(#gs)"/><rect x="126" y="14" width="100" height="300" fill="url(#gs)"/>${flakes(30, 100, 300, 14, 14)}${flakes(30, 100, 300, 126, 14)}<path d="M14 230h100M126 230h212" stroke="#3d2a1c" stroke-width="10"/><rect x="100" y="160" width="8" height="40" fill="#a98b4a"/><rect x="132" y="160" width="8" height="40" fill="#a98b4a"/></g>
      <path d="M380 432h240l40 20H340z" fill="#2a3a44" opacity=".6"/>
      <g transform="translate(90 110)"><rect width="200" height="140" fill="#6b4a2c" stroke="#3a2614" stroke-width="6"/><rect x="16" y="14" width="70" height="90" fill="#d9d2b8" transform="rotate(-3 50 60)"/><rect x="100" y="20" width="80" height="56" fill="#c9b98a" transform="rotate(4 140 48)"/><rect x="104" y="84" width="60" height="44" fill="#e2dcc6"/><text x="51" y="40" font-size="13" text-anchor="middle" fill="#7a2020" font-family="serif" transform="rotate(-3 50 60)">ПАМЯТКА</text><g stroke="#666" stroke-width="2"><path d="M26 54h50M26 66h46M26 78h50M26 90h36" transform="rotate(-3 50 60)"/></g></g>
      <g transform="translate(720 300)"><rect width="190" height="110" rx="6" fill="#b9b3a0"/><path d="M14 0v110M38 0v110M62 0v110M86 0v110M110 0v110M134 0v110M158 0v110M182 0v110" stroke="#8d8774" stroke-width="10"/></g>
      <g transform="translate(700 90)"><path d="M0 0h220v10H0z" fill="#3a2614"/><path d="M50 10v14M160 10v14" stroke="#a98b4a" stroke-width="5"/><g transform="translate(-30 -200) scale(.8)"><path d="M100 256q-14 4-26 24l-20 210h92l-20-210q-12-20-26-24z" fill="#4a3a52"/><path d="M100 270v218" stroke="#000" stroke-opacity=".4" stroke-width="4"/></g><g transform="translate(58 -200) scale(.8)"><path d="M140 256q-14 4-26 24l-20 210h92l-20-210q-12-20-26-24z" fill="#5b2a2a"/><path d="M140 270v218" stroke="#000" stroke-opacity=".4" stroke-width="4"/></g></g>
      <rect x="420" y="20" width="160" height="12" rx="6" fill="#f0f6e4"/><rect width="1000" height="600" fill="url(#tb)"/>
      ${v ? `<g class="${v.drunk ? 'sway' : ''}" transform="translate(240 70) scale(.86)">${person(v.look, { pre: 's', mirror: v.faceMirror, snow: v.snow, neck: v.neck, hand: v.fingers ? 7 : 4 })}</g>` : ''}
      <path d="M0 540h1000v60H0z" fill="#4a2f1c"/><path d="M0 540h1000" stroke="#6b4a2c" stroke-width="10"/><rect width="1000" height="600" fill="url(#vg)" pointer-events="none"/></svg>`;
  }
  const photo = (look, x, y, w, h) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="165 120 270 330" preserveAspectRatio="xMidYMid slice"><rect x="0" y="0" width="600" height="640" fill="#b7bcb4"/>${person(look, { pre: 'ph', still: true })}</svg>`;
  // Карточка из картотеки: того, кто пришёл, или того, к кому пришёл гость.
  function card(r) {
    if (!r) return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 260"><rect x="4" y="4" width="452" height="252" rx="6" fill="#d8d2bc"/><text x="230" y="120" text-anchor="middle" font-size="24" font-family="serif" fill="#3b3326">Такой карточки нет.</text><text x="230" y="156" text-anchor="middle" font-size="17" font-family="serif" fill="#6b5f48">Смотри список персонала в памятке.</text></svg>';
    const st = r.status === 'moved' ? 'Выбыл(а) ' + r.since : r.status === 'away' ? 'В отъезде до ' + r.until : 'Проживает';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 260"><rect x="4" y="4" width="452" height="252" rx="6" fill="#e6dfc6"/><path d="M4 40h452" stroke="#b0453a" stroke-width="3"/><path d="M150 100h290M150 150h290M150 200h290" stroke="#9fb0c8" stroke-width="1.5"/>
      <text x="20" y="30" font-size="18" font-family="serif" fill="#7a2b2b" font-weight="bold">КАРТОЧКА ЖИЛЬЦА</text><text x="440" y="30" text-anchor="end" font-size="24" font-family="Courier New,monospace" font-weight="bold" fill="#1d1610">${r.room}</text>
      <rect x="18" y="52" width="120" height="150" fill="#222"/>${photo(r.look, 21, 55, 114, 144)}
      <text x="152" y="72" font-size="14" fill="#6d5a47" font-family="serif">Ф. И. О.</text><text x="152" y="94" font-size="20" font-family="Courier New,monospace" font-weight="bold" fill="#1d1610">${r.name[0]} ${r.name[1]}</text>
      <text x="152" y="122" font-size="14" fill="#6d5a47" font-family="serif">Статус</text><text x="152" y="144" font-size="19" font-family="Courier New,monospace" font-weight="bold" fill="${r.status === 'moved' ? '#a02020' : '#1d1610'}">${st}</text>
      <text x="152" y="174" font-size="14" fill="#6d5a47" font-family="serif">Подпись</text>${sign(r.name[0], 160, 200, false)}
      ${r.status === 'moved' ? '<g transform="rotate(-12 330 230)" opacity=".7"><rect x="250" y="208" width="160" height="40" fill="none" stroke="#b02020" stroke-width="4"/><text x="330" y="238" text-anchor="middle" font-size="26" font-weight="bold" fill="#b02020" font-family="serif">ВЫБЫЛ</text></g>' : ''}</svg>`;
  }
  // Журнал: кто уходил до смены, и подпись того, кто стоит у стойки сейчас.
  function logbook(g, v) {
    const rows = g.log.map(l => [l.time, l.text, '']);
    if (v) rows.push([g.clock(), v.kind === 'cleaner' ? 'Персонал: ' + v.name[0] : v.kind === 'guest' ? 'Гость к ' + v.room + ': ' + v.name[0] : (v.sex === 'm' ? 'Пришёл: ' : 'Пришла: ') + v.name[0] + ', ' + v.room, v.name[0]]);
    const h = 70 + rows.length * 34;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 ${h}"><rect x="4" y="4" width="452" height="${h - 8}" rx="4" fill="#ece6d2"/><path d="M60 4v${h - 8}" stroke="#c87060" stroke-width="2"/>
      <text x="230" y="34" text-anchor="middle" font-size="18" font-family="serif" fill="#3b3326" font-weight="bold">Журнал вахты. Ночь на 17 января</text>
      ${rows.map(([t, s, sg], i) => { const y = 74 + i * 34, now = i === rows.length - 1 && v; return `<path d="M10 ${y + 8}h440" stroke="#a9bad0" stroke-width="1"/>${now ? `<rect x="8" y="${y - 24}" width="444" height="32" fill="#ffd98a" opacity=".35"/>` : ''}<text x="14" y="${y}" font-size="17" font-family="Courier New,monospace" fill="#3b3326">${t}</text><text x="70" y="${y}" font-size="18" font-family="serif" font-style="italic" fill="#1d2a5a">${s}</text>${sg ? sign(sg, 330, y, v.mirrorSign, 22) : ''}`; }).join('')}</svg>`;
  }
  // Доска с ключами. room - чей номер подсветить (о ком сейчас речь).
  function keys(g, room) {
    let s = '';
    R16.forEach((r, i) => { const x = 30 + (i % 4) * 100, y = 40 + Math.floor((15 - i) / 4) * 90 - 0, has = g.keys.has(r);
      s += `${r === room ? `<rect x="${x - 6}" y="${y - 30}" width="92" height="88" rx="6" fill="#ffd98a" opacity=".25"/>` : ''}<rect x="${x}" y="${y - 24}" width="80" height="22" rx="3" fill="#c9a03d"/><text x="${x + 40}" y="${y - 7}" text-anchor="middle" font-size="18" font-family="Courier New,monospace" font-weight="bold" fill="#2a1d0a">${r}</text><circle cx="${x + 40}" cy="${y + 8}" r="5" fill="#222"/>
        ${has ? `<g transform="translate(${x + 40} ${y + 8})"><circle cx="0" cy="8" r="8" fill="none" stroke="#b5b0a0" stroke-width="4"/><path d="M-3 16h6v24h8v5h-8v5h6v5h-12z" fill="#b5b0a0"/><path d="M8 6l14 4l-4 30l-12-2z" fill="#7a3b22"/></g>` : `<path d="M${x + 34} ${y + 22}q6 6 12 0" stroke="#000" stroke-opacity=".35" stroke-width="3" fill="none"/>`}`; });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 380"><rect x="4" y="4" width="422" height="372" rx="6" fill="#5b3a20"/><rect x="14" y="14" width="402" height="352" fill="#6e4a2a"/><path d="M14 104h402M14 194h402M14 284h402" stroke="#4a2e18" stroke-width="3"/>${s}</svg>`;
  }
  // Фасад общежития. Этаж 4 сверху. Красное окно - туда ушёл чужой.
  function building(g) {
    let s = '';
    R16.forEach(r => { const f = Math.floor(r / 100), n = r % 100, x = 34 + (n - 1) * 62, y = 60 + (4 - f) * 58, c = g.red.includes(r) ? '#7a0a0a' : g.lit.has(r) ? '#e8b85a' : '#1a2230';
      s += `${g.red.includes(r) ? `<rect x="${x - 8}" y="${y - 8}" width="54" height="54" fill="#b01010" opacity=".3"/>` : ''}<rect x="${x}" y="${y}" width="38" height="38" fill="${c}" stroke="#151515" stroke-width="3"/><path d="M${x + 19} ${y}v38M${x} ${y + 15}h38" stroke="#151515" stroke-width="2"/>`; });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 320"><rect width="300" height="320" fill="#0a1220"/>${flakes(40, 300, 320)}<path d="M14 40h272v270H14z" fill="#4a4440"/><path d="M8 40h284l-10-14H18z" fill="#e8eef0"/>${s}<rect x="124" y="270" width="52" height="40" fill="#e8b85a" opacity=".8"/><path d="M0 306h300v14H0z" fill="#e8eef0"/><text x="150" y="20" text-anchor="middle" font-size="14" fill="#8fa6b8" font-family="sans-serif">Общежитие №3, вид с улицы</text></svg>`;
  }
  const scare = v => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v.neck ? '20 170 480 470' : '360 290 300 300'}"><rect x="0" y="0" width="600" height="640" fill="#000"/>${person(v.look, { pre: 'x', neck: v.neck, hand: v.fingers ? 7 : 0, still: true, snow: v.snow })}</svg>`;
  const api = { person, scene, card, logbook, keys, building, scare, L };
  if (typeof module !== 'undefined') module.exports = api; else root.Art = api;
})(this);
