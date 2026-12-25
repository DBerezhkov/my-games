// Вся графика поста: окно будки, путник в машине, паспорт, пропуск, монитор. Только SVG-строки.
(function (root) {
  const L = {
    ushanka: { skin: '#cfa78c', coat: '#4a4637', hair: '#b9b5ad', top: 'ushanka', stache: '#c4c0b8', mark: 'scar', car: '#5b5f52' },
    cap: { skin: '#cda084', coat: '#26364a', hair: '#3b2516', top: 'cap', beard: true, mark: 'mole', car: '#6e2a24' },
    bald: { skin: '#d0a486', coat: '#2b2b30', hair: '#5a4a3a', glasses: true, tie: '#9c2f2f', mark: 'mole', car: '#2d3a4a' },
    hat: { skin: '#c8a088', coat: '#5a4a38', hair: '#1c1614', top: 'hat', stache: '#1c1614', mark: 'scar', car: '#3d3d3a' },
    hood: { skin: '#d6ae93', coat: '#5b6470', hair: '#221a18', back: 'hood', top: 'fringe', mark: 'scar', car: '#7b6a3a' },
    knit: { skin: '#c99b7c', coat: '#3f5560', hair: '#4a4038', top: 'knit', stache: '#4a4038', mark: 'mole', car: '#4b2d3d' },
    red: { skin: '#d9b39a', coat: '#8a2a30', hair: '#2a1b18', back: 'long', top: 'part', scarf: '#c9b68a', mark: 'mole', car: '#8c8f93' },
    granny: { skin: '#d3ad97', coat: '#4d3a52', hair: '#9a9593', back: 'bun', top: 'part', glasses: true, scarf: '#8d7b99', mark: 'mole', car: '#3a4d3a' },
    blonde: { skin: '#e2bea6', coat: '#4c7048', hair: '#d3ab58', back: 'long', top: 'fringe', mark: 'scar', car: '#9a3d1f' },
    kerchief: { skin: '#cfa78f', coat: '#6b5140', hair: '#8f8a88', back: 'kerchief', top: 'kerchief', mark: 'mole', car: '#24455a' },
    pompom: { skin: '#d8b198', coat: '#2f5d50', hair: '#7a4a26', top: 'pompom', mark: 'scar', car: '#5e5a6e' }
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
  // Примета всегда на правой щеке человека (слева на картинке). На поддельном фото она отражена.
  const MARK = { mole: '<circle cx="262" cy="296" r="8" fill="#3a1d16"/>', scar: '<path d="M246 276l22 46M248 292l14-6M254 308l14-6" stroke="#8b4136" stroke-width="5" fill="none" stroke-linecap="round"/>' };
  // o: pre - приставка id, mirror - примета на другой стороне, noeyes - фото без глаз, melt - лицо плывёт, still - без моргания.
  function person(look, o = {}) {
    const k = L[look], pre = o.pre || 'p';
    const eyes = o.noeyes ? ''
      : `<path d="M252 253q18-17 36 0q-18 13-36 0zM312 253q18-17 36 0q-18 13-36 0z" fill="#e9e4da"/><g fill="#1a1712"><circle cx="270" cy="251" r="8"/><circle cx="330" cy="251" r="8"/></g><g fill="#fff"><circle cx="273" cy="248" r="2"/><circle cx="333" cy="248" r="2"/></g><path d="M251 253q19-20 38 0M311 253q19-20 38 0" fill="none" stroke="#3a241d" stroke-width="3"/>
        <g class="${o.still ? '' : 'lids'}" opacity="0"><path d="M250 253q20-22 40 0q-20 15-40 0zM310 253q20-22 40 0q-20 15-40 0z" fill="${k.skin}"/><path d="M251 255q19 10 38 0M311 255q19 10 38 0" fill="none" stroke="#3a241d" stroke-width="3"/></g>`;
    const mouth = o.melt ? '<path d="M270 322q30-6 60 0q-6 40-30 64q-24-24-30-64z" fill="#2a0708"/>' : '<path d="M276 324q24-9 48 0q-24 13-48 0z" fill="#965449"/><path d="M274 324q26 4 52 0" stroke="#3f1f1b" stroke-width="2.5" fill="none"/>';
    const melt = o.melt ? `<g class="melt" fill="${k.skin}"><path d="M232 300q-10 80 6 170q14-60 10-160zM262 340q-6 90 8 190q12-80 6-180zM300 350q-4 110 10 230q10-110 4-226zM336 340q4 80 0 170q16-70 14-170zM366 300q12 70 0 150q18-60 12-150z"/></g><g fill="#120405" opacity=".8"><path d="M262 262q-6 50 4 96q8-46 4-96zM330 262q6 60 0 110q12-56 6-110z"/></g>` : '';
    const mark = o.mirror ? `<g transform="matrix(-1 0 0 1 600 0)">${MARK[k.mark]}</g>` : MARK[k.mark];
    const face = 'M226 236q0-86 74-86t74 86q2 68-30 104q-22 24-44 24t-44-24q-32-36-30-104z', body = 'M110 640q-8-206 98-240q54-14 92-14t92 14q106 34 98 240z';
    return `<defs><radialGradient id="${pre}f" gradientUnits="userSpaceOnUse" cx="292" cy="225" r="140"><stop offset=".3" stop-color="#200f0a" stop-opacity="0"/><stop offset="1" stop-color="#200f0a" stop-opacity=".75"/></radialGradient><linearGradient id="${pre}b"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient></defs>
      ${k.back === 'hood' || k.back === 'long' || k.back === 'kerchief' ? BACK[k.back](k.hair, k.coat) : ''}
      <path d="M270 330h60v82q-30 22-60 0z" fill="${k.skin}"/><path d="M270 344h60v26q-30 26-60 0z" opacity=".32"/>
      <path d="${body}" fill="${k.coat}"/><path d="${body}" fill="url(#${pre}b)"/><path d="M300 420v220" stroke="#000" stroke-opacity=".35" stroke-width="4"/><path d="M236 394q64 58 128 0l16 24q-80 66-160 0z" fill="${k.scarf || '#000'}" fill-opacity="${k.scarf ? 1 : .3}"/>${k.tie ? `<path d="M262 398l38 46l38-46l-10 76h-56z" fill="#e5e0d2"/><path d="M290 432h20l10 76l-20 24l-20-24z" fill="${k.tie}"/>` : ''}
      ${k.back === 'bun' ? BACK.bun(k.hair) : ''}<g fill="${k.skin}"><ellipse cx="226" cy="264" rx="13" ry="22"/><ellipse cx="374" cy="264" rx="13" ry="22"/></g><path d="${face}" fill="${k.skin}"/><path d="${face}" fill="url(#${pre}f)"/>
      ${o.noeyes ? '' : '<g fill="#59302a" opacity=".28"><ellipse cx="270" cy="267" rx="21" ry="9"/><ellipse cx="330" cy="267" rx="21" ry="9"/></g>'}<path d="M301 250q-7 32-13 42q12 9 25 1" fill="none" stroke="#7d4f3e" stroke-width="3"/>${o.noeyes ? '' : `<path d="M250 229q18-11 38-2M312 227q20-9 38 2" stroke="${k.hair}" stroke-width="6" fill="none"/>`}${eyes}
      ${k.beard ? `<path d="M228 276q8 84 72 88q64-4 72-88q-14 34-34 36q-38-14-76 0q-20-2-34-36z" fill="${k.hair}"/>` : ''}${k.stache ? `<path d="M252 316q48-30 96 0q-20 18-48 6q-28 12-48-6z" fill="${k.stache}"/>` : ''}${mouth}${TOP[k.top] ? TOP[k.top](k.hair) : ''}
      ${k.glasses ? '<g fill="none" stroke="#2b2022" stroke-width="4"><circle cx="270" cy="253" r="25"/><circle cx="330" cy="253" r="25"/><path d="M295 251h10M245 249l-16-5M355 249l16-5"/></g>' : ''}${mark}${melt}`;
  }
  const flakes = (n, w, h) => { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${(i * 137) % w}" cy="${(i * 89) % h}" r="${1 + i % 3}"/>`; return `<g class="snow" fill="#e8eff3" opacity=".75">${s}</g>`; };
  // Окно будки. v - машина у окна или null, dark - сколько фонарей погасло.
  function scene(v, dark) {
    let lamps = '', trees = '';
    [[70, 300, 1], [170, 264, .62], [226, 244, .4]].forEach(([x, y, k], i) => { const on = i >= dark;
      lamps += `<g transform="translate(${x} ${y}) scale(${k})">${on ? '<ellipse cx="34" cy="-150" rx="90" ry="70" fill="url(#lmp)"/><path d="M34-140l-60 230h120z" fill="#ffd98a" opacity=".1"/>' : ''}<path d="M-4-160h8v250h-8zM0-160h40v8H0z" fill="#0b0f14"/><ellipse cx="38" cy="-148" rx="12" ry="6" fill="${on ? '#fff0b8' : '#1d2226'}"/></g>`; });
    [[40, 330, 1.2], [180, 300, .9], [300, 280, .7], [420, 270, .6], [560, 268, .7], [700, 276, .9], [880, 300, 1.3], [960, 320, 1]].forEach(([x, y, k]) => { trees += `<path transform="translate(${x} ${y}) scale(${k})" d="M0-210l44 90h-24l52 86h-30l58 94H-100l58-94h-30l52-86h-24z" fill="#070b10"/>`; });
    const car = v ? `<g transform="translate(340 20)"><path d="M0 540l30-380q10-40 60-50h420q50 6 70 60l40 370z" fill="${L[v.look].car}"/><path d="M0 540l30-380q10-40 60-50h420q50 6 70 60l40 370z" fill="url(#cs)"/>
        <path d="M66 140h430q34 4 44 46l18 254H44z" fill="#0b0e12"/><g clip-path="url(#win)">${v.passenger ? `<g transform="translate(340 190) scale(.42)" opacity=".55">${person(v.passenger, { pre: 'q', still: true })}</g>` : ''}<g transform="translate(74 82) scale(.72)">${person(v.look, { pre: 's', melt: v.melt })}</g><rect width="600" height="500" fill="url(#gl)"/></g>
        <path d="M66 140h430q34 4 44 46l18 254H44z" fill="none" stroke="#111" stroke-width="10"/><path d="M0 446h620" stroke="#000" stroke-opacity=".4" stroke-width="6"/><rect x="440" y="470" width="70" height="14" rx="7" fill="#c9c6bb" opacity=".6"/><path d="M-30 300h44v66h-44z" fill="#111"/></g>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05080f"/><stop offset="1" stop-color="#1f2c3a"/></linearGradient>
      <radialGradient id="lmp"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".6"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient><radialGradient id="hd"><stop offset="0" stop-color="#fffbe8"/><stop offset=".25" stop-color="#fff1c0" stop-opacity=".7"/><stop offset="1" stop-color="#fff1c0" stop-opacity="0"/></radialGradient>
      <linearGradient id="cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>
      <linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bcd" stop-opacity=".16"/><stop offset=".4" stop-color="#bcd" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
      <clipPath id="win"><path d="M66 140h430q34 4 44 46l18 254H44z"/></clipPath><radialGradient id="vg" cx=".5" cy=".5" r=".75"><stop offset=".5" stop-opacity="0"/><stop offset="1" stop-opacity=".85"/></radialGradient></defs>
      <rect width="1000" height="600" fill="url(#sky)"/>${trees}<path d="M0 330q500-40 1000 0v270H0z" fill="#8797a3"/><path d="M0 330q500-40 1000 0" stroke="#b9c6cf" stroke-width="4" fill="none" opacity=".5"/>
      <path d="M240 304h60l560 296H-200z" fill="#262b30"/><path d="M270 306L60 600" stroke="#cfcab2" stroke-width="6" stroke-dasharray="30 40" opacity=".6"/>${lamps}
      <ellipse cx="290" cy="300" rx="80" ry="44" fill="url(#hd)"/><ellipse cx="262" cy="302" rx="8" ry="5" fill="#fffbe8"/><ellipse cx="318" cy="302" rx="8" ry="5" fill="#fffbe8"/>
      <g transform="translate(40 360)"><rect x="0" y="0" width="34" height="120" fill="#2a2a2a"/><path d="M30 18h360v22H30z" fill="#e9e4da"/><path d="M60 18h40v22H60zM140 18h40v22h-40zM220 18h40v22h-40zM300 18h40v22h-40z" fill="#b3221c"/><circle cx="17" cy="14" r="9" fill="#d23a2a"/></g>
      ${car}${flakes(90, 1000, 600)}<rect width="1000" height="600" fill="url(#vg)" pointer-events="none"/>
      <path d="M0 0h1000v40H0zM0 0h30v600H0zM970 0h30v600h-30z" fill="#14100c"/><path d="M0 548h1000v52H0z" fill="#2b2016"/><path d="M0 548h1000" stroke="#4a3826" stroke-width="6"/><path d="M30 40h940" stroke="#2a221a" stroke-width="6"/></svg>`;
  }
  // Фото для документа: вложенный svg, свои id, чтобы не мешать окну.
  const photo = (look, o, x, y, w, h) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="165 120 270 330" preserveAspectRatio="xMidYMid slice"><rect x="0" y="0" width="600" height="640" fill="#b7bcb4"/>${person(look, { ...o, pre: o.pre, still: true })}</svg>`;
  const stamp = (x, y, r, txt, c) => `<g transform="rotate(-14 ${x} ${y})" opacity=".62"><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${r - 9}" fill="none" stroke="${c}" stroke-width="2"/><text x="${x}" y="${y + 6}" fill="${c}" font-size="${r / 2.6}" text-anchor="middle" font-family="serif" font-weight="bold">${txt}</text></g>`;
  function passport(v, G) {
    const f = (y, label, val) => `<text x="210" y="${y}" font-size="15" fill="#6d5a47" font-family="serif">${label}</text><text x="210" y="${y + 24}" font-size="23" fill="#1d1610" font-family="Courier New,monospace" font-weight="bold">${val}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 340"><defs><linearGradient id="pp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ebe2c8"/><stop offset="1" stop-color="#cfc1a0"/></linearGradient></defs>
      <rect x="4" y="4" width="532" height="332" rx="14" fill="#5a1c1f"/><rect x="14" y="14" width="512" height="312" rx="8" fill="url(#pp)"/><path d="M14 60h512M14 90h512M14 120h512M14 150h512M14 180h512M14 210h512M14 240h512M14 270h512M14 300h512" stroke="#b8a888" stroke-width="1" opacity=".5"/>
      <text x="270" y="44" text-anchor="middle" font-size="20" letter-spacing="6" fill="#7a2b2b" font-family="serif" font-weight="bold">ПАСПОРТ</text>
      <rect x="30" y="62" width="160" height="200" fill="#222"/>${photo(v.photo.look, { pre: 'ph', mirror: v.photo.mirror, noeyes: v.photo.noeyes }, 34, 66, 152, 192)}${stamp(170, 250, 34, 'ПВС', '#5a3b8a')}
      ${f(76, 'Фамилия, имя', v.name[0] + ' ' + v.name[1])}${f(130, 'Отчество', v.name[2])}${f(184, 'Дата рождения', G.fmt(v.birth))}${f(238, 'Действителен до', G.fmt(v.expiry))}
      <text x="30" y="300" font-size="20" fill="#7a2b2b" font-family="Courier New,monospace" font-weight="bold">${v.num}</text></svg>`;
  }
  function permit(v) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240"><rect x="4" y="4" width="392" height="232" rx="4" fill="#d9cf98" transform="rotate(-1 200 120)"/><rect x="18" y="18" width="364" height="204" fill="none" stroke="#8a7a3c" stroke-width="2"/>
      <text x="200" y="56" text-anchor="middle" font-size="26" letter-spacing="5" font-family="serif" font-weight="bold" fill="#3b2f12">ПРОПУСК</text><text x="200" y="86" text-anchor="middle" font-size="18" font-family="serif" fill="#3b2f12">в район «Северный»</text>
      <text x="32" y="130" font-size="15" font-family="serif" fill="#6d5a2c">Выдан:</text><text x="32" y="158" font-size="21" font-family="Courier New,monospace" font-weight="bold" fill="#1d1608">${v.permit}</text>
      <text x="32" y="200" font-size="16" font-family="serif" fill="#6d5a2c">До 31.01.1999</text>${stamp(320, 190, 30, 'КПП', '#8a2a2a')}</svg>`;
  }
  // Камера над постом, смотрит в лобовое стекло. Водитель в левом кресле, на экране справа.
  function monitor(v, time) {
    const k = v && L[v.look], head = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 70q0-46 46-46t46 46z" fill="${c.coat}"/><ellipse cx="0" cy="0" rx="22" ry="27" fill="${c.skin}"/><path d="M-23-4q0-26 23-26t23 26q-10-12-23-12t-23 12z" fill="${c.hair}"/><g fill="#111"><circle cx="-8" cy="0" r="2.5"/><circle cx="8" cy="0" r="2.5"/></g></g>`;
    const seat = (x, y) => `<path d="M${x - 34} ${y + 70}v-70q0-20 34-20t34 20v70z" fill="#22252a"/><rect x="${x - 20}" y="${y - 42}" width="40" height="30" rx="10" fill="#2a2e33"/>`;
    let inside = '';
    if (v) inside = seat(130, 140) + seat(270, 140) + (v.passenger ? head(130, 130, 1, L[v.passenger]) : '') + (v.driver ? head(270, 130, 1, k) : '') + (v.child ? head(200, 122, .55, { coat: '#8a6a9c', skin: '#e3c0aa', hair: '#8a5a2b' }) + '<path d="M184 108q16-8 32 0" stroke="#111" stroke-width="2" fill="none"/>' : '') + '<circle cx="270" cy="186" r="30" fill="none" stroke="#111" stroke-width="7"/>';
    let lines = ''; for (let y = 0; y < 300; y += 4) lines += `<path d="M0 ${y}h400" stroke="#000" stroke-opacity=".22"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#0c1410"/>
      ${v ? `<path d="M10 300l30-120h320l30 120z" fill="${k.car}"/><path d="M60 182l40-120h200l40 120z" fill="#3a4448"/><clipPath id="ws"><path d="M64 180l40-114h192l40 114z"/></clipPath><g clip-path="url(#ws)"><rect width="400" height="300" fill="#1a1f22"/>${inside}</g><path d="M64 180l40-114h192l40 114z" fill="#9ab" opacity=".08"/>
      <ellipse cx="60" cy="226" rx="30" ry="16" fill="#fffbe0"/><ellipse cx="340" cy="226" rx="30" ry="16" fill="#fffbe0"/><rect x="110" y="236" width="180" height="50" rx="5" fill="#f2f0e6" stroke="#111" stroke-width="3"/><text x="200" y="272" text-anchor="middle" font-size="34" font-family="Courier New,monospace" font-weight="bold" fill="#111">${v.plate}</text>`
      : '<text x="200" y="160" text-anchor="middle" font-size="22" fill="#6c8" font-family="Courier New,monospace">НЕТ СИГНАЛА</text>'}
      <rect width="400" height="300" fill="#4f8" opacity=".14"/>${lines}<text x="12" y="24" font-size="16" fill="#9fd" font-family="Courier New,monospace">КАМ-1 ${time}</text><circle cx="384" cy="18" r="6" fill="#e33"/></svg>`;
  }
  // Крупно для испуга: лицо с документа или из окна.
  const scare = v => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="150 100 300 340"><rect x="0" y="0" width="600" height="640" fill="#000"/>${person(v.melt ? v.look : v.photo.look, { pre: 'x', melt: v.melt, noeyes: v.photo.noeyes, still: true })}</svg>`;
  const api = { person, scene, passport, permit, monitor, scare, L };
  if (typeof module !== 'undefined') module.exports = api; else root.Art = api;
})(this);
