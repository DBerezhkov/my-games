// Вся графика: SVG-строки, без внешних картинок. Кадр камеры 800x450.
(function (root) {
  const JC = { red: '#b8352e', blue: '#2f5aa6', green: '#3b8a4c', yellow: '#d4b236', purple: '#7b4ba0' };
  const PC = { yellow: '#e6be3c', green: '#4f9a45' };
  const HC = { pompom: '#e3dccb', ears: '#c08a9c', ushanka: '#6a4a30' };
  // Игрушка в руке: центр в (x, y).
  function toy(t, x, y) {
    if (t === 'bear') return `<g transform="translate(${x} ${y})"><ellipse cy="10" rx="10" ry="12" fill="#8a5a32"/><circle cy="-6" r="9" fill="#8a5a32"/><circle cx="-7" cy="-13" r="4" fill="#6e4424"/><circle cx="7" cy="-13" r="4" fill="#6e4424"/><ellipse cy="-3" rx="4" ry="3" fill="#c9a27a"/><g fill="#111"><circle cx="-3" cy="-8" r="1.4"/><circle cx="3" cy="-8" r="1.4"/></g></g>`;
    if (t === 'bunny') return `<g transform="translate(${x} ${y})"><path d="M-6-10q-6-22 0-26q5 4 2 26zM6-10q6-22 0-26q-5 4-2 26z" fill="#d9d4cc"/><ellipse cy="10" rx="9" ry="12" fill="#d9d4cc"/><circle cy="-6" r="8" fill="#e6e1d8"/><g fill="#222"><circle cx="-3" cy="-7" r="1.3"/><circle cx="3" cy="-7" r="1.3"/></g></g>`;
    if (t === 'car') return `<g transform="translate(${x} ${y})"><path d="M-16 4v-8l6-8h16l6 8h4v8z" fill="#3c6fb0" stroke="#152a44" stroke-width="1.5"/><path d="M-8-10h6v6h-10zM2-10h5l4 6H2z" fill="#bfe0f2"/><g fill="#111"><circle cx="-9" cy="5" r="4"/><circle cx="10" cy="5" r="4"/></g></g>`;
    return '';
  }
  // Ребёнок: ступни в (0,0), рост около 210. f - из Game: куртка, шапка, рюкзак, игрушка, примета.
  function kid(f, pre) {
    const J = JC[f.jacket], t = f.tell, back = f.back, gaze = f.pose === 1 ? -1 : 1, P = f.pack !== 'none' ? PC[f.pack] : null;
    const long = t === 'arms', side = f.pose === 1 ? -1 : 1;
    // Руки: [плечо, кисть]. У «длинных рук» кисть у колен.
    const arm = s => {
      let end = long ? [s * 40, -18] : [s * 44, -84];
      if (!long && f.pose === 1 && s === 1) end = [14, -100];
      if (!long && f.pose === 2 && s === -1) end = [-48, -168];
      const [ex, ey] = end, mid = long ? `q${s * 18} 50 ${ex - s * 28} ${ey + 148}` : `q${s * 14} 20 ${ex - s * 28} ${ey + 148}`;
      return { d: `M${s * 28} -146${mid}`, ex, ey };
    };
    const arms = [-1, 1].map(arm);
    let a = '';
    arms.forEach(({ d, ex, ey }) => {
      a += `<path d="${d}" stroke="${J}" stroke-width="${long ? 10 : 16}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#000" stroke-opacity=".25" stroke-width="${long ? 10 : 16}" fill="none" stroke-dasharray="2 14"/>`;
      a += long ? `<g stroke="#b9b3a8" stroke-width="3" stroke-linecap="round"><path d="M${ex} ${ey}l-4 24M${ex} ${ey}l0 27M${ex} ${ey}l4 25M${ex} ${ey}l8 20"/></g><circle cx="${ex}" cy="${ey}" r="6" fill="#c9c3b8"/>`
        : `<circle cx="${ex}" cy="${ey}" r="8.5" fill="#2c2c36"/>`;
    });
    const hand = arms[side === 1 ? 1 : 0];
    const hold = toy(f.toy, hand.ex + side * 4, hand.ey + 10);
    const packSides = P && !back ? `<rect x="-40" y="-150" width="80" height="70" rx="14" fill="${P}" stroke="#141414" stroke-width="2"/>` : '';
    const straps = P && !back ? `<path d="M-16 -150v52M16 -150v52" stroke="${P}" stroke-width="6"/><path d="M-16 -150v52M16 -150v52" stroke="#000" stroke-opacity=".3" stroke-width="6" stroke-dasharray="3 9"/>` : '';
    const packBack = P && back ? `<rect x="-27" y="-148" width="54" height="64" rx="11" fill="${P}" stroke="#141414" stroke-width="2"/><rect x="-18" y="-112" width="36" height="20" rx="5" fill="#000" opacity=".18"/><path d="M-27 -132q27-10 54 0" stroke="#141414" stroke-width="2" fill="none"/>` : '';
    const coat = `<path d="M-29 -154q29-12 58 0l11 86q-40 10-80 0z" fill="${J}"/><path d="M-29 -154q29-12 58 0l11 86q-40 10-80 0z" fill="url(#${pre}j)"/><path d="M-34 -118q34 8 68 0M-37 -92q37 8 74 0" stroke="#000" stroke-opacity=".22" stroke-width="2.5" fill="none"/>${back ? '' : '<path d="M0 -150v80" stroke="#000" stroke-opacity=".35" stroke-width="2.5"/>'}`;
    const legs = '<path d="M-22 -74h19v62h-19zM3 -74h19v62H3z" fill="#262a36"/><path d="M-27 -14h21v14h-24q-1-9 3-14zM6 -14h21q5 5 3 14H6z" fill="#17161a"/><path d="M-28 -3h58" stroke="#e8eef2" stroke-width="3" opacity=".6"/>';
    // Голова.
    const H = f.hat, face = 'M-23 -184q0-27 23-27t23 27q0 22-10 32q-6 6-13 6t-13-6q-10-10-10-32z';
    let head;
    if (back) head = `<path d="M-24 -182q0-30 24-30t24 30q0 26-24 30q-24-4-24-30z" fill="#4a3022"/>`;
    else if (t === 'doll') head = `<path d="${face}" fill="#f2ebe4"/><path d="${face}" fill="url(#${pre}d)"/><g fill="#e98a96" opacity=".85"><circle cx="-12" cy="-170" r="5.5"/><circle cx="12" cy="-170" r="5.5"/></g>
      <g fill="#050505"><circle cx="-9" cy="-182" r="6.5"/><circle cx="9" cy="-182" r="6.5"/></g><g fill="#fff"><circle cx="-7" cy="-184" r="1.8"/><circle cx="11" cy="-184" r="1.8"/></g>
      <path d="M-16 -189l-3-5M-12 -190l-1-6M12 -190l1-6M16 -189l3-5" stroke="#111" stroke-width="1.4"/><path d="M-4 -163q4 3 8 0q-4 4-8 0z" fill="#c4182c"/><path d="M6 -206l-4 10l5 6l-3 9" stroke="#7a6a60" stroke-width="1.2" fill="none"/>`;
    else {
      const eye = t === 'stare'
        ? `<g fill="#eaffd8" opacity=".35"><circle cx="-9" cy="-182" r="7"/><circle cx="9" cy="-182" r="7"/></g><g fill="#f4ffe8"><circle cx="-9" cy="-182" r="4.6"/><circle cx="9" cy="-182" r="4.6"/></g><g fill="#0a0a0a"><circle cx="-9" cy="-182" r="2.2"/><circle cx="9" cy="-182" r="2.2"/></g><g fill="#fff"><circle cx="-8" cy="-183.5" r="1"/><circle cx="10" cy="-183.5" r="1"/></g>`
        : `<g fill="#e6dfd2"><ellipse cx="-9" cy="-181" rx="4.5" ry="3"/><ellipse cx="9" cy="-181" rx="4.5" ry="3"/></g><g fill="#1b1410"><circle cx="${-9 + gaze * 2.4}" cy="-180.5" r="2.3"/><circle cx="${9 + gaze * 2.4}" cy="-180.5" r="2.3"/></g>
          <g class="lids" opacity="0"><ellipse cx="-9" cy="-181" rx="5" ry="3.6" fill="#d6ad94"/><ellipse cx="9" cy="-181" rx="5" ry="3.6" fill="#d6ad94"/></g>`;
      head = `<path d="${face}" fill="#e0b9a0"/><path d="${face}" fill="url(#${pre}s)"/><g fill="#d4565a" opacity=".35"><ellipse cx="-13" cy="-169" rx="6" ry="4"/><ellipse cx="13" cy="-169" rx="6" ry="4"/></g>
        <path d="M-15 -190q6-4 12-1M3 -191q6-3 12 1" stroke="#4a3022" stroke-width="2.4" fill="none"/>${eye}<path d="M${gaze * 2} -172q-2 6 1 8" stroke="#9c6b55" stroke-width="1.6" fill="none"/><path d="M-5 -161q5 2 10 0" stroke="#7a3a35" stroke-width="2" fill="none"/>`;
    }
    let hat = '';
    if (H === 'pompom') hat = `<path d="M-26 -192q0-34 26-34t26 34z" fill="${HC.pompom}"/><path d="M-27 -196h54v10h-54z" fill="#bdb29c"/><circle cy="-230" r="9" fill="#f2ecdf"/><path d="M-14 -220q14-6 28 0" stroke="#b4232b" stroke-width="4" fill="none"/>`;
    if (H === 'ears') hat = `<path d="M-26 -190q0-34 26-34t26 34z" fill="${HC.ears}"/><path d="M-24 -208l-6-22l20 10zM24 -208l6-22l-20 10z" fill="${HC.ears}"/><path d="M-22 -210l-4-12l10 6zM22 -210l4-12l-10 6z" fill="#e8b7c4"/><path d="M-27 -194h54v8h-54z" fill="#a46c80"/>`;
    if (H === 'ushanka') hat = `<path d="M-30 -190q0-38 30-38t30 38z" fill="${HC.ushanka}"/><path d="M-31 -194q31-12 62 0v12q-31-10-62 0z" fill="#8a6a4a"/><path d="M-31 -190q-6 26 2 36l9-3v-31zM31 -190q6 26-2 36l-9-3v-31z" fill="#7a5a3c"/>`;
    if (H === 'hood') hat = back ? `<path d="M-30 -176q-2-44 30-44t30 44q-4 26-30 30q-26-4-30-30z" fill="${J}"/><path d="M-30 -176q-2-44 30-44t30 44q-4 26-30 30q-26-4-30-30z" fill="#000" opacity=".22"/>`
      : `<path d="M-33 -150q-8-74 33-74t33 74l-8 2q2-62-25-64q-27 2-25 64z" fill="${J}"/><path d="M-33 -150q-8-74 33-74t33 74l-8 2q2-62-25-64q-27 2-25 64z" fill="#000" opacity=".2"/><path d="M-25 -148q-4-64 25-66t25 66" stroke="#d8cfbf" stroke-width="6" fill="none" stroke-dasharray="3 2"/>`;
    const hairFringe = !back && H !== 'hood' ? '<path d="M-22 -190q10 6 22 0q10 6 22 0v-4h-44z" fill="#4a3022"/>' : '';
    const breath = f.breath ? `<g class="steam" fill="#eef4f6" opacity=".55"><ellipse cx="${back ? 30 : gaze * 24}" cy="${back ? -176 : -158}" rx="9" ry="5"/><ellipse cx="${back ? 42 : gaze * 38}" cy="${back ? -184 : -166}" rx="12" ry="6" opacity=".6"/><ellipse cx="${back ? 52 : gaze * 52}" cy="${back ? -192 : -173}" rx="10" ry="5" opacity=".35"/></g>` : '';
    const neck = '<path d="M-10 -160h20v10h-20z" fill="#c99d84"/>';
    let body = `${packSides}${legs}${coat}${straps}${packBack}${neck}${a}${hairFringe}${head}${hat}${hold}${breath}`;
    if (back) body = `${packSides}${legs}${a}${coat}${packBack}${neck}${head}${hat}${hold}${breath}`;
    const drift = f.hide ? `<path d="M-96 6q-2-96 52-118q44-16 88 0q56 22 54 118z" fill="url(#${pre}w)"/><path d="M-60 -98q50-24 104 0" stroke="#fff" stroke-width="4" opacity=".55" fill="none"/>` : '';
    return `<g transform="translate(${f.x} 412) scale(${f.age < 8 ? .95 : 1.2})">${body}${drift}</g>`;
  }
  function tracks(x, y, from, s) {
    let t = '';
    for (let i = 0; i < 11; i++) { const k = i / 10, px = x + from * (30 + k * 320), py = y + 4 + k * 46 + (i % 2 ? 5 : -5) * s; t += `<ellipse cx="${px}" cy="${py}" rx="${7 * s * (1 + k * .5)}" ry="${3.2 * s * (1 + k * .5)}" transform="rotate(${-from * 8} ${px} ${py})"/>`; }
    return `<g fill="#43505c" opacity=".7">${t}</g>`;
  }
  function adult(a) {
    return `${tracks(a.x, 342, a.from, .8)}<g transform="translate(${a.x} 344) scale(.82)" fill="#16181e"><path d="M-30 0l4-60h20l2 60zM6 0l2-60h20l4 60z"/><path d="M-40 -60q-6-120 40-140q46 20 40 140z"/><path d="M-26 -196q0-46 26-46t26 46q0 20-26 26q-26-6-26-26z"/><ellipse cx="0" cy="-192" rx="14" ry="16" fill="#0a0b0e"/></g>
      <g class="steam" fill="#eef4f6" opacity=".4"><ellipse cx="${a.x + 18}" cy="${344 - 160}" rx="10" ry="5"/><ellipse cx="${a.x + 30}" cy="${344 - 168}" rx="12" ry="6" opacity=".6"/></g>`;
  }
  const snow = (n, frozen) => { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${(i * 137) % 800}" cy="${(i * 89) % 450}" r="${1 + i % 3}"/>`; return `<g class="${frozen ? '' : 'snow'}" fill="#e8eff3" opacity=".75">${s}</g>`; };
  const win = (x, y, w, h, lit) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${lit ? '#d9b86a' : '#141922'}" opacity="${lit ? .8 : 1}"/>`;
  const ground = (y, pre) => `<path d="M0 ${y}q400-16 800 0v${450 - y}H0z" fill="url(#${pre}g)"/>`;
  const lamp = (x, y, pre) => `<path d="M${x} ${y}v${300 - y + 30}" stroke="#1c2229" stroke-width="7"/><path d="M${x} ${y}q0-14 24-14h14" stroke="#1c2229" stroke-width="6" fill="none"/><ellipse cx="${x + 38}" cy="${y - 10}" rx="12" ry="5" fill="#ffe7a8"/><path d="M${x + 26} ${y - 8}l-90 330h256l-90-330z" fill="url(#${pre}c)" opacity=".5"/>`;
  const BG = {
    street: p => { let w = ''; [[0, 60, 220], [230, 20, 210], [460, 80, 180], [650, 40, 150]].forEach(([x, y, wd], b) => { w += `<rect x="${x}" y="${y}" width="${wd}" height="${300 - y}" fill="#${b % 2 ? '161b24' : '1b212b'}"/>`; for (let r = y + 20; r < 270; r += 44) for (let c = x + 16; c < x + wd - 30; c += 46) w += win(c, r, 26, 28, (r * 7 + c * 3 + b) % 11 === 0); });
      return `${w}${ground(300, p)}<path d="M0 318q400-14 800 0" stroke="#7b8792" stroke-width="5" fill="none"/>${lamp(610, 70, p)}<g><path d="M30 352q0-36 40-44l30-26h90l34 30q26 4 26 40z" fill="#202832"/><path d="M28 318q10-38 76-44h86q34 4 44 34q-110-16-206 10z" fill="#d7e0e6"/><path d="M100 286h40l-6 22h-44zM146 286h38l18 22h-50z" fill="#0d131a"/><g fill="#0b0d10"><circle cx="76" cy="352" r="17"/><circle cx="208" cy="352" r="17"/></g></g>`; },
    stop: p => `<rect width="800" height="300" fill="#141a22"/><path d="M0 120h800" stroke="#1d2530" stroke-width="80"/>${ground(310, p)}<g><path d="M430 110h350v14H430z" fill="#2a333d"/><path d="M430 104h350v8H430z" fill="#e1e8ec"/><path d="M440 124h6v210h-6zM764 124h6v210h-6z" fill="#2a333d"/><path d="M446 124h318v180H446z" fill="#4f6575" opacity=".28"/><path d="M470 150l60 140M560 150l60 140M650 150l60 140" stroke="#a9c2cf" stroke-width="3" opacity=".25"/>
      <path d="M470 268h270v12H470zM480 280h8v36h-8zM722 280h8v36h-8z" fill="#3b2e26"/><rect x="560" y="132" width="120" height="30" fill="#1f4f7a" stroke="#c9d6dc" stroke-width="2"/><text x="620" y="153" fill="#fff" font-size="16" font-family="sans-serif" text-anchor="middle">ОСТАНОВКА</text></g>${lamp(140, 60, p)}<path d="M0 330q400-12 800 0" stroke="#6e7a85" stroke-width="4" fill="none" opacity=".6"/>`,
    yard: p => `<rect width="800" height="300" fill="#121821"/><g fill="#0b0f14"><path d="M40 300l40-160 40 160zM680 300l50-190 50 190zM300 300l30-110 30 110z"/></g><path d="M0 250h800" stroke="#2b333c" stroke-width="3"/><path d="M0 230h800" stroke="#2b333c" stroke-width="3"/>${[...Array(21)].map((_, i) => `<path d="M${i * 40} 222v50" stroke="#2b333c" stroke-width="3"/>`).join('')}${ground(290, p)}
      <g stroke="#3d4a56" stroke-width="7" fill="none"><path d="M70 330l40-150 40 150M210 330l40-150 40 150M110 180h140"/></g><g stroke="#2a3138" stroke-width="2"><path d="M150 182v90M190 182v90"/></g><rect x="142" y="270" width="56" height="8" fill="#5b3a2a"/><path d="M146 268h48" stroke="#e8eef2" stroke-width="3"/>
      <g fill="#3d4a56"><path d="M560 330v-130h14v130zM620 330v-130h14v130z"/><path d="M552 200h90v14h-90z"/></g><path d="M634 210l120 110l-18 10l-112-104z" fill="#7a3a34"/><path d="M640 205l118 108" stroke="#e8eef2" stroke-width="4"/>${lamp(400, 80, p)}`,
    tunnel: p => `<rect width="800" height="320" fill="#1a1f24"/><path d="M220 320V120h360v200z" fill="#0b0e11"/><path d="M240 320V140h320v180z" fill="url(#${p}t)"/>${[...Array(8)].map((_, i) => `<path d="M${260 + i * 10} ${320 - i * 18}h${280 - i * 20}" stroke="#2f363d" stroke-width="6"/>`).join('')}
      <rect x="300" y="160" width="200" height="8" fill="#d8f0e4" class="flick"/><path d="M190 120h420v-30H190z" fill="#26313a"/><text x="400" y="112" fill="#cfdde6" font-size="17" font-family="sans-serif" text-anchor="middle">ПОДЗЕМНЫЙ ПЕРЕХОД</text>
      <g fill="#20262c"><path d="M0 320V60h220v260zM580 320V60h220v260z"/></g>${[...Array(12)].map((_, i) => `<path d="M0 ${80 + i * 20}h220M580 ${80 + i * 20}h220" stroke="#2a3138" stroke-width="2"/>`).join('')}${ground(318, p)}<path d="M200 300l-30 30M600 300l30 30" stroke="#3a454f" stroke-width="6"/>`,
    shop: p => `<rect width="800" height="310" fill="#1a1d24"/><rect x="120" y="100" width="380" height="180" fill="#e5c879" opacity=".85"/><g fill="#5c4a2c" opacity=".7"><path d="M130 150h360v8H130zM130 200h360v8H130zM130 250h360v8H130z"/>${[...Array(18)].map((_, i) => `<rect x="${140 + i * 20}" y="${130 + (i % 3) * 50}" width="12" height="20"/>`).join('')}</g><path d="M120 100h380v180H120z" fill="none" stroke="#2b2e36" stroke-width="10"/><path d="M310 100v180" stroke="#2b2e36" stroke-width="6"/>
      <rect x="560" y="120" width="120" height="190" fill="#0d1014" stroke="#2b2e36" stroke-width="8"/><rect x="578" y="140" width="84" height="80" fill="#c9ad66" opacity=".55"/><rect x="150" y="40" width="320" height="44" fill="#13202c"/><text x="310" y="72" fill="#7ce0b0" font-size="28" font-family="sans-serif" text-anchor="middle" letter-spacing="3">ПРОДУКТЫ 24</text>${ground(312, p)}<path d="M120 318h380l60 90H60z" fill="#f3d88a" opacity=".16"/>`,
    bridge: p => `<rect width="800" height="260" fill="#0d121a"/><g fill="#0a0e14"><path d="M0 190h60v-50h40v30h50v-70h40v90h60v-40h50v40h80v-60h40v60h70v-30h50v30h60v-50h50v50h50v70H0z"/></g><g fill="#d9b86a" opacity=".7">${[...Array(16)].map((_, i) => `<rect x="${20 + i * 50}" y="${150 + (i * 23) % 40}" width="4" height="4"/>`).join('')}</g>
      <path d="M0 230h800v80H0z" fill="#0a1118"/><path d="M60 260h140M300 250h160M520 270h200" stroke="#5a6b78" stroke-width="3" opacity=".5"/>${ground(306, p)}<g stroke="#2c353f"><path d="M0 250h800M0 274h800" stroke-width="6"/>${[...Array(21)].map((_, i) => `<path d="M${i * 40} 250v62" stroke-width="5"/>`).join('')}</g><path d="M0 248h800" stroke="#e8eef2" stroke-width="4" opacity=".6"/>${lamp(120, 70, p)}${lamp(560, 70, p)}`
  };
  // Кадр камеры. slot - { kid, adult } из Game, frozen - время на камере стоит.
  function feed(cam, slot, o = {}) {
    const p = o.pre || cam, k = slot && slot.kid, ad = slot && slot.adult;
    const people = (ad ? adult(ad) : '') + (k ? (k.tracks ? tracks(k.x, 412, k.from, k.age < 8 ? 1 : 1.2) : '') + `<g class="kid" data-x="${k.x}">${kid(k, p)}</g>` : '');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs>
      <linearGradient id="${p}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d9ba6"/><stop offset="1" stop-color="#d3dde3"/></linearGradient>
      <linearGradient id="${p}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".7"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></linearGradient>
      <linearGradient id="${p}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d4a44"/><stop offset="1" stop-color="#0b0f12"/></linearGradient>
      <linearGradient id="${p}j"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".45" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
      <radialGradient id="${p}s" cx=".45" cy=".35" r=".7"><stop offset=".4" stop-color="#2a140c" stop-opacity="0"/><stop offset="1" stop-color="#2a140c" stop-opacity=".55"/></radialGradient>
      <radialGradient id="${p}d" cx=".45" cy=".35" r=".7"><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#9a8a80" stop-opacity=".5"/></radialGradient>
      <linearGradient id="${p}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6eef2"/><stop offset="1" stop-color="#9eacb6"/></linearGradient>
      <radialGradient id="${p}v" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".8"/></radialGradient>
      <pattern id="${p}l" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.4" fill="#000" opacity=".28"/></pattern></defs>
      <rect width="800" height="450" fill="#0c1016"/>${BG[cam](p)}${people}${snow(90, o.frozen)}
      <rect width="800" height="450" fill="#3d6b55" opacity=".16"/><rect width="800" height="450" fill="url(#${p}l)"/><rect width="800" height="450" fill="url(#${p}v)"/></svg>`;
  }
  function noSignal() {
    let s = ''; for (let i = 0; i < 140; i++) s += `<rect x="${(i * 211) % 800}" y="${(i * 97) % 450}" width="${2 + i % 9}" height="2" fill="#fff" opacity="${.08 + (i % 5) * .05}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><rect width="800" height="450" fill="#030404"/><g class="static">${s}</g><text x="400" y="236" fill="#8c958f" font-size="34" font-family="monospace" text-anchor="middle" letter-spacing="4">НЕТ СИГНАЛА</text></svg>`;
  }
  const api = { kid, feed, noSignal };
  if (typeof module !== 'undefined') module.exports = api; else root.Art = api;
})(this);
