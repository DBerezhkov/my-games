// Графика метро: перрон через окно кабины, тоннель, камера последнего вагона.
(function (root) {
  const COAT = { red: '#8a2a30', green: '#2f5d50', blue: '#2a3d5c', grey: '#5b6470', brown: '#5a4532', mustard: '#94742a' };
  const SKIN = ['#d9b39a', '#cfa78c', '#cda084', '#e3c0aa', '#c99b7c', '#d3ad97'];
  const T = {
    part: { hair: '#2a1b18', back: 'long', top: 'part', scarf: '#c9b68a' }, fringe: { hair: '#8a5a2b', back: 'long', top: 'fringe' },
    ushanka: { hair: '#b9b5ad', top: 'ushanka', stache: '#c4c0b8' }, cap: { hair: '#3b2516', top: 'cap', beard: true },
    helmet: { hair: '#4a4038', top: 'helmet', stache: '#4a4038' }, pompom: { hair: '#7a4a26', top: 'pompom' },
    hat: { hair: '#1c1614', top: 'hat', stache: '#1c1614', tie: '#d5c9a6' }, kerchief: { hair: '#8f8a88', back: 'kerchief', top: 'kerchief' },
    bun: { hair: '#9a9593', back: 'bun', top: 'part', glasses: true, scarf: '#8d7b99' }, hood: { hair: '#221a18', back: 'hood', top: 'fringe' },
    bald: { hair: '#5a4a3a', glasses: true, tie: '#9c2f2f' }, tails: { hair: '#8a5a2b', back: 'tails', top: 'fringe', child: true },
    beret: { hair: '#d3ab58', back: 'long', top: 'beret', scarf: '#e0d8c8' }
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
    kerchief: () => '<path d="M214 262q-6-136 86-136t86 136q-18-74-86-74t-86 74z" fill="#a83a3a"/><g fill="#e8c86a"><circle cx="250" cy="176" r="6"/><circle cx="300" cy="156" r="6"/><circle cx="350" cy="176" r="6"/><circle cx="228" cy="214" r="5"/><circle cx="372" cy="214" r="5"/></g>',
    beret: () => '<path d="M206 200q10-80 110-78q80 4 84 60q-90-22-194 18z" fill="#6e1f3a"/><circle cx="318" cy="122" r="7" fill="#6e1f3a"/>'
  };
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
  const FACE = 'M226 236q0-86 74-86t74 86q2 68-30 104q-22 24-44 24t-44-24q-32-36-30-104z', COATP = 'M126 720q-22-290 82-320q54-14 92-14t92 14q104 30 82 320z';
  // Человек в полный рост, ноги стоят на y=900. o: tell, kind, pre, still (не дышит).
  function person(p, o = {}) {
    const k = T[p.look.top], coat = COAT[p.look.coat], skin = SKIN[hash(p.look.top + p.look.coat) % SKIN.length], t = p.tell, pre = o.pre || 'p';
    const up = t === 'tall' ? -170 : 0, back = t === 'wall', sleep = p.kind === 'drunk', step = t === 'frozen', blink = !(t === 'frozen' || t === 'station' || sleep);
    const delay = `style="animation-delay:-${(hash(pre) % 23) / 10}s"`;
    const eyes = sleep ? '<path d="M252 256q18 10 36 0M312 256q18 10 36 0" fill="none" stroke="#3a241d" stroke-width="4"/>'
      : `<path d="M252 253q18-17 36 0q-18 13-36 0zM312 253q18-17 36 0q-18 13-36 0z" fill="#e9e4da"/><g fill="#1a1712"><circle cx="270" cy="251" r="8"/><circle cx="330" cy="251" r="8"/></g><g fill="#fff"><circle cx="273" cy="248" r="2"/><circle cx="333" cy="248" r="2"/></g><path d="M251 253q19-20 38 0M311 253q19-20 38 0" fill="none" stroke="#3a241d" stroke-width="3"/>
        ${blink ? `<g class="lids" opacity="0" ${delay}><path d="M250 253q20-22 40 0q-20 15-40 0zM310 253q20-22 40 0q-20 15-40 0z" fill="${skin}"/></g>` : ''}`;
    const mouth = t === 'smile' ? '<path d="M206 286q94 92 188 0q-6 84-94 88q-88-4-94-88z" fill="#1d0508"/><path d="M212 292q88 78 176 0l-6 22q-82 62-164 0z" fill="#ddd3b4"/><path d="M226 300v22M244 309v23M262 316v23M280 321v23M298 323v23M316 323v23M334 321v23M352 316v23M370 309v23" stroke="#594b36" stroke-width="2.5"/>'
      : sleep ? '<path d="M280 326q20 8 40 0" stroke="#5a2a24" stroke-width="4" fill="none"/>' : '<path d="M276 324q24-9 48 0q-24 13-48 0z" fill="#965449"/><path d="M274 324q26 4 52 0" stroke="#3f1f1b" stroke-width="2.5" fill="none"/>';
    const leg = (x, a, lift) => `<g transform="rotate(${a} ${x + 30} 690)"><path d="M${x} 690h60l-4 ${190 - lift}h-52z" fill="#1d1f24"/><path d="M${x - 6} ${876 - lift}h66q10 0 10 14v10h-80z" fill="#0d0d0f"/></g>`;
    const legs = sleep ? '<path d="M200 690q-20 120 40 210h110q-90-90-60-210zM300 690q40 120 140 190l40-26q-110-70-110-164z" fill="#1d1f24"/><path d="M226 890h110v16H220zM444 852l50-28l10 14l-46 30z" fill="#0d0d0f"/>'
      : step ? leg(222, 16, 0) + leg(318, -24, 38) : leg(222, 0, 0) + leg(318, 0, 0);
    const front = back ? '' : `<path d="M300 420v290" stroke="#000" stroke-opacity=".35" stroke-width="4"/><path d="M236 394q64 58 128 0l16 24q-80 66-160 0z" fill="${k.scarf || '#000'}" fill-opacity="${k.scarf ? 1 : .3}"/>${k.tie ? `<path d="M262 398l38 46l38-46l-10 76h-56z" fill="#e5e0d2"/><path d="M290 432h20l10 76l-20 24l-20-24z" fill="${k.tie}"/>` : ''}<g fill="#00000055"><circle cx="300" cy="520" r="6"/><circle cx="300" cy="590" r="6"/><circle cx="300" cy="660" r="6"/></g>`;
    const arms = `<path d="M150 440q-30 120-30 250h40q6-120 30-220zM450 440q30 120 30 250h-40q-6-120-30-220z" fill="${coat}"/><path d="M150 440q-30 120-30 250h40q6-120 30-220zM450 440q30 120 30 250h-40q-6-120-30-220z" fill="#000" opacity=".25"/>${back ? '' : `<g fill="${skin}"><ellipse cx="140" cy="708" rx="22" ry="26"/><ellipse cx="460" cy="708" rx="22" ry="26"/></g>`}`;
    const busk = p.kind === 'busker' ? '<g><rect x="188" y="470" width="44" height="150" rx="6" fill="#141414"/><rect x="368" y="470" width="44" height="150" rx="6" fill="#141414"/><path d="M232 476h136v138H232z" fill="#7a1f1f"/><path d="M250 476v138M268 476v138M286 476v138M304 476v138M322 476v138M340 476v138" stroke="#3a0b0b" stroke-width="5"/><g fill="#e8e2d4"><circle cx="210" cy="500" r="6"/><circle cx="210" cy="530" r="6"/><circle cx="210" cy="560" r="6"/><circle cx="390" cy="500" r="6"/><circle cx="390" cy="530" r="6"/></g></g>' : '';
    const head = back
      ? `<g fill="${skin}"><ellipse cx="226" cy="264" rx="13" ry="22"/><ellipse cx="374" cy="264" rx="13" ry="22"/></g><path d="${FACE}" fill="${p.look.top === 'bald' ? skin : k.hair}"/>${p.look.top === 'bald' ? `<path d="M228 270q72 40 144 0q-4 60-30 80q-40 20-84 0q-26-20-30-80z" fill="${k.hair}"/>` : ''}${k.back === 'bun' ? `<circle cx="300" cy="200" r="40" fill="${k.hair}"/>` : ''}${['long', 'kerchief', 'hood'].includes(k.back) ? BACK[k.back](k.hair, coat) : ''}${TOP[k.top] && !['part', 'fringe'].includes(k.top) ? TOP[k.top](k.hair) : ''}<path d="${FACE}" fill="url(#${pre}f)" opacity=".8"/><path d="M240 392q60 30 120 0l10 22q-70 30-140 0z" fill="#000" opacity=".35"/>`
      : `<g fill="${skin}"><ellipse cx="226" cy="264" rx="13" ry="22"/><ellipse cx="374" cy="264" rx="13" ry="22"/></g><path d="${FACE}" fill="${skin}"/><path d="${FACE}" fill="url(#${pre}f)"/>
      <g fill="#59302a" opacity=".28"><ellipse cx="270" cy="267" rx="21" ry="9"/><ellipse cx="330" cy="267" rx="21" ry="9"/></g><path d="M301 250q-7 32-13 42q12 9 25 1" fill="none" stroke="#7d4f3e" stroke-width="3"/><path d="M250 229q18-11 38-2M312 227q20-9 38 2" stroke="${k.hair}" stroke-width="6" fill="none"/>${eyes}
      ${k.beard ? `<path d="M228 276q8 84 72 88q64-4 72-88q-14 34-34 36q-38-14-76 0q-20-2-34-36z" fill="${k.hair}"/>` : ''}${k.stache ? `<path d="M252 316q48-30 96 0q-20 18-48 6q-28 12-48-6z" fill="${k.stache}"/>` : ''}${mouth}${TOP[k.top] ? TOP[k.top](k.hair) : ''}
      ${k.glasses ? '<g fill="none" stroke="#2b2022" stroke-width="4"><circle cx="270" cy="253" r="25"/><circle cx="330" cy="253" r="25"/><path d="M295 251h10M245 249l-16-5M355 249l16-5"/></g>' : ''}`;
    const behind = k.back && !back && ['hood', 'long', 'kerchief'].includes(k.back) ? BACK[k.back](k.hair, coat) : '';
    const fore = k.back && !back && ['bun', 'tails'].includes(k.back) ? BACK[k.back](k.hair) : '';
    let g = `<defs><radialGradient id="${pre}f" gradientUnits="userSpaceOnUse" cx="292" cy="225" r="140"><stop offset=".3" stop-color="#200f0a" stop-opacity="0"/><stop offset="1" stop-color="#200f0a" stop-opacity=".7"/></radialGradient><linearGradient id="${pre}b"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient></defs>
      ${legs}<g transform="translate(0 ${up})">${behind}</g><path d="M270 ${330 + up}h60v${82 - up}q-30 22-60 0z" fill="${skin}"/><path d="M270 ${344 + up}h60v${26 - up}q-30 26-60 0z" opacity=".32"/>
      <path d="${COATP}" fill="${coat}"/><path d="${COATP}" fill="url(#${pre}b)"/>${front}${arms}${busk}<g transform="translate(0 ${up})">${fore}${head}</g>`;
    if (sleep) g = `<g transform="translate(0 200) rotate(-9 300 900)">${g}</g><g transform="translate(470 820)"><path d="M0 0h22v-50q0-14 6-20v-24h10v24q6 6 6 20v50z" fill="#2d4a2a" opacity=".9"/></g>`;
    if (k.child) g = `<g transform="translate(66 198) scale(.78)">${g}</g>`;
    const cls = blink || sleep ? (p.kind === 'busker' ? 'play' : 'idle') : '';
    return cls ? `<g class="${cls}" ${delay}>${g}</g>` : g;
  }
  const S = .36, FLOOR = 470;
  const frame = '<path fill-rule="evenodd" d="M0 0h1000v600H0zM30 18h940q14 0 14 14v532q0 14-14 14H30q-14 0-14-14V32q0-14 14-14z" fill="#0a0c0e"/><path d="M16 32q0-14 14-14h940q14 0 14 14v532q0 14-14 14H30q-14 0-14-14z" fill="none" stroke="#2c3236" stroke-width="5"/><path d="M0 586h1000v14H0z" fill="#16191c"/>';
  function platform(st, mark, xs) {
    const n = st.people.length, ghost = st.fake;
    let ppl = '', refl = '', marks = '', tiles = '';
    st.people.forEach((p, i) => {
      const x = xs[i], body = person(p, { pre: 'm' + p.id });
      ppl += `<g class="pas" data-id="${p.id}"><rect x="${x - 80}" y="${FLOOR - 330}" width="160" height="340" fill="#000" opacity="0"/><g transform="translate(${x - 300 * S} ${FLOOR - 900 * S}) scale(${S})">${body}</g></g>`;
      if (p.tell !== 'noreflect') refl += `<g transform="translate(${x - 300 * S} ${FLOOR + 900 * S * .55 + 4}) scale(${S} ${-S * .55})">${person(p, { pre: 'r' + p.id })}</g>`;
      if (p.kind === 'busker') ppl += `<g transform="translate(${x + 70} ${FLOOR - 6})"><ellipse rx="30" ry="9" fill="#2a1d14"/><path d="M-22-2q22-34 44 0z" fill="#3a2a1c"/><g fill="#d8c27a"><circle cx="-6" cy="2" r="3"/><circle cx="8" cy="3" r="3"/></g></g>`;
      marks += `<g pointer-events="none"><circle cx="${x}" cy="${FLOOR + 36}" r="15" fill="#0a0c0e" opacity=".8"/><text x="${x}" y="${FLOOR + 43}" text-anchor="middle" font-family="monospace" font-size="20" fill="#ffd25e">${i + 3}</text></g>`;
      if (p.id === mark) marks += `<g pointer-events="none"><path d="M${x - 18} ${FLOOR - 352 + (p.tell === 'tall' ? -62 : 0)}h36l-18 26z" fill="#ff5a3c"/><ellipse cx="${x}" cy="${FLOOR + 4}" rx="64" ry="12" fill="none" stroke="#ff5a3c" stroke-width="4"/></g>`;
    });
    for (let y = 130; y < 400; y += 26) tiles += `<path d="M0 ${y}h1000" />`;
    for (let x = 0; x < 1000; x += 52) tiles += `<path d="M${x} 130v270" />`;
    const [hh, mm] = st.time.split(':').map(Number), ha = (hh % 12 + mm / 60) * 30, ma = mm * 6;
    const hands = ghost ? '' : `<path d="M880 72v-18" stroke="#111" stroke-width="5" stroke-linecap="round" transform="rotate(${ha} 880 72)"/><path d="M880 72v-27" stroke="#111" stroke-width="3" stroke-linecap="round" transform="rotate(${ma} 880 72)"/><circle cx="880" cy="72" r="3.5" fill="#111"/>`;
    let ticks = ''; for (let i = 0; i < 12; i++) ticks += `<path d="M880 42v6" transform="rotate(${i * 30} 880 72)"/>`;
    const name = ghost ? `<text x="500" y="88" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-style="italic" font-size="38" fill="#b8473a" transform="rotate(-1.5 500 80)" letter-spacing="3">${st.name}</text>`
      : `<text x="500" y="86" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="32" fill="#f1ede0" letter-spacing="1">${st.name.toUpperCase()}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600"><defs>
      <linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ghost ? '#4c5a4a' : '#b7ad8f'}"/><stop offset="1" stop-color="${ghost ? '#232b24' : '#6f6a58'}"/></linearGradient>
      <linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3532"/><stop offset="1" stop-color="#121110"/></linearGradient>
      <linearGradient id="fd" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#121110" stop-opacity="0"/><stop offset="1" stop-color="#0b0a09" stop-opacity=".85"/></linearGradient>
      <radialGradient id="vg" cx=".5" cy=".45" r=".75"><stop offset=".5" stop-opacity="0"/><stop offset="1" stop-opacity=".75"/></radialGradient>
      <clipPath id="fc"><rect x="0" y="${FLOOR}" width="1000" height="${600 - FLOOR}"/></clipPath></defs>
      <rect width="1000" height="${FLOOR}" fill="url(#wl)"/><g stroke="#000" stroke-opacity=".16" stroke-width="2">${tiles}</g>
      <path d="M0 0h1000v130H0z" fill="${ghost ? '#1c221c' : '#3b3a33'}"/><g fill="${ghost ? '#9fb79a' : '#fff4cf'}" opacity="${ghost ? .5 : .9}"><rect x="120" y="14" width="140" height="10" rx="5"/><rect x="430" y="14" width="140" height="10" rx="5"/><rect x="740" y="14" width="140" height="10" rx="5"/></g>
      <path d="M0 400h1000v70H0z" fill="${ghost ? '#1d241f' : '#3d2f2a'}"/><path d="M0 400h1000" stroke="#000" stroke-opacity=".4" stroke-width="4"/>
      <rect x="320" y="42" width="360" height="62" rx="4" fill="${ghost ? '#151815' : '#1c2c44'}" stroke="${ghost ? '#4b4a3c' : '#9aa3a8'}" stroke-width="4"/>${name}
      <circle cx="880" cy="72" r="38" fill="#2a2a2a"/><circle cx="880" cy="72" r="33" fill="${ghost ? '#b9bba8' : '#ecebe3'}"/><g stroke="#333" stroke-width="2.5">${ticks}</g>${hands}
      <rect y="${FLOOR}" width="1000" height="${600 - FLOOR}" fill="url(#fl)"/><g clip-path="url(#fc)" opacity=".5">${refl}</g><rect y="${FLOOR}" width="1000" height="${600 - FLOOR}" fill="url(#fd)"/>
      <path d="M0 ${FLOOR}h1000" stroke="#000" stroke-opacity=".5" stroke-width="3"/>
      ${ppl}${marks}<path d="M0 548h1000v10H0z" fill="#c9a22e" opacity=".85"/><rect width="1000" height="600" fill="url(#vg)" pointer-events="none"/>${ghost ? '<rect width="1000" height="600" fill="#3b5a3a" opacity=".16" pointer-events="none"/>' : ''}${frame}</svg>`;
  }
  // Раскладка толпы по перрону: просто равномерно, с лёгким сдвигом.
  function spots(n) { const a = []; for (let i = 0; i < n; i++) a.push(Math.round(130 + i * (740 / Math.max(1, n - 1)) + (i % 2 ? 12 : -12))); return a; }
  function tunnel() {
    let l = ''; for (let i = 0; i < 6; i++) { const k = .2 + i * .16; l += `<g class="run" style="animation-delay:-${i * .25}s"><circle cx="${500 - 470 * k}" cy="${300 - 120 * k}" r="${3 + 6 * k}" fill="#ffd98a"/><circle cx="${500 + 470 * k}" cy="${300 - 120 * k}" r="${3 + 6 * k}" fill="#ffd98a"/></g>`; }
    let rings = ''; for (let i = 1; i < 7; i++) { const k = i / 7; rings += `<ellipse cx="500" cy="300" rx="${80 + 440 * k * k}" ry="${60 + 300 * k * k}" fill="none" stroke="#1d1f1e" stroke-width="${2 + 6 * k}"/>`; }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600"><defs><radialGradient id="tg" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#000"/><stop offset=".25" stop-color="#0b0d0c"/><stop offset="1" stop-color="#2c2f2b"/></radialGradient><radialGradient id="hl" cx=".5" cy=".8" r=".5"><stop offset="0" stop-color="#fff1c0" stop-opacity=".35"/><stop offset="1" stop-color="#fff1c0" stop-opacity="0"/></radialGradient></defs>
      <rect width="1000" height="600" fill="url(#tg)"/>${rings}<path d="M440 300L120 600M560 300L880 600M470 300L330 600M530 300L670 600" stroke="#6d6a63" stroke-width="5"/><path class="sleep" d="M500 300V600" stroke="#2a2723" stroke-width="420" stroke-dasharray="6 40" opacity=".7"/>
      <path d="M0 340q120-20 200-20M1000 340q-120-20-200-20" stroke="#3a3c38" stroke-width="10" fill="none"/>${l}<rect width="1000" height="600" fill="url(#hl)"/>${frame}</svg>`;
  }
  function cam(n) {
    let f = ''; [[214, 100, 1], [104, 102, .95], [262, 96, .8]].slice(0, n).forEach(([x, y, s]) => { f += `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20 40q-2-44 20-50q22 6 20 50z" fill="#020303"/><ellipse cy="-22" rx="14" ry="18" fill="#020303"/><g fill="#e6f0d2"><circle cx="-5" cy="-24" r="2"/><circle cx="5" cy="-24" r="2"/></g></g>`; });
    let scan = ''; for (let y = 0; y < 180; y += 4) scan += `<path d="M0 ${y}h320"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#1d2620"/><path d="M0 0h320l-90 70H90z" fill="#2c382f"/><path d="M90 70h140v40H90z" fill="#141a16"/><path d="M90 110h140l90 70H0z" fill="#242c25"/>
      <path d="M0 40l90 46v26L0 150zM320 40l-90 46v26l90 38z" fill="#38463b"/><path d="M8 60l70 34M8 120l70-14M312 60l-70 34M312 120l-70-14" stroke="#141a16" stroke-width="5"/><path d="M110 8h100" stroke="#cfe0c4" stroke-width="5" opacity=".7"/>
      ${f}<g stroke="#000" stroke-opacity=".22">${scan}</g><text x="10" y="170" font-family="monospace" font-size="13" fill="#cfe0c4">ВАГОН 8  КАМ 2</text><circle cx="304" cy="14" r="5" fill="#d33" class="rec"/></svg>`;
  }
  const api = { person, platform, spots, tunnel, cam };
  if (typeof module !== 'undefined') module.exports = api; else root.Art = api;
})(this);
