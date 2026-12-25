// Вся графика: SVG-строки, без внешних картинок.
(function (root) {
  // Ночная камера: всё в зелёном. Тени, середина, свет, блик.
  const D = '#08140a', M = '#2c5532', L = '#7fc488', H = '#d4ffd2';
  function bear(x, y, s = 1, r = 0) {
    return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><circle cx="-16" cy="-30" r="9" fill="${M}"/><circle cx="16" cy="-30" r="9" fill="${M}"/><ellipse cy="10" rx="24" ry="26" fill="${M}"/><circle cy="-16" r="20" fill="${M}"/>
      <ellipse cy="-10" rx="9" ry="7" fill="${L}" opacity=".6"/><circle cx="-7" cy="-20" r="2.6" fill="${D}"/><circle cx="7" cy="-20" r="2.6" fill="${D}"/><circle cy="-12" r="3" fill="${D}"/><ellipse cy="12" rx="13" ry="14" fill="${L}" opacity=".35"/></g>`;
  }
  // Голова Миши. mode: open, cry, sleep, glow.
  function head(x, y, mode, tilt = 0) {
    const eyes = mode === 'sleep'
      ? `<path d="M-19 0q7 6 14 0M5 0q7 6 14 0" stroke="${D}" stroke-width="3" fill="none" stroke-linecap="round"/>`
      : mode === 'glow'
        ? `<circle cx="-12" r="16" fill="${H}" opacity=".35"/><circle cx="12" r="16" fill="${H}" opacity=".35"/><circle cx="-12" r="7" fill="#fff"/><circle cx="12" r="7" fill="#fff"/><path d="M-12 0h-40M12 0h40" stroke="#fff" stroke-width="2" opacity=".7"/>`
        : `<ellipse cx="-12" rx="6" ry="${mode === 'cry' ? 4 : 6}" fill="${D}"/><ellipse cx="12" rx="6" ry="${mode === 'cry' ? 4 : 6}" fill="${D}"/><circle cx="-10" cy="-2" r="2" fill="${H}"/><circle cx="14" cy="-2" r="2" fill="${H}"/>
           <g class="lids" opacity="0"><path d="M-19 0q7 5 14 0M5 0q7 5 14 0" stroke="${D}" stroke-width="3" fill="none"/><ellipse cx="-12" rx="7" ry="6" fill="${L}"/><ellipse cx="12" rx="7" ry="6" fill="${L}"/></g>`;
    const mouth = mode === 'cry' ? `<ellipse cy="24" rx="10" ry="8" fill="${D}"/><path d="M-12 6q-2 10 0 14M12 6q2 10 0 14" stroke="${H}" stroke-width="2" opacity=".7"/>`
      : mode === 'glow' ? `<path d="M-8 24q8 4 16 0" stroke="${D}" stroke-width="3" fill="none"/>` : `<path d="M-6 22q6 ${mode === 'sleep' ? 2 : 4} 12 0" stroke="${D}" stroke-width="3" fill="none"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${tilt})"><ellipse cx="-34" cy="4" rx="7" ry="10" fill="${L}"/><ellipse cx="34" cy="4" rx="7" ry="10" fill="${L}"/><circle r="36" fill="${L}"/><circle r="36" fill="url(#hsh)"/>
      <path d="M-34-8q4-34 34-32q30-2 34 30q-12-18-26-16q-4-10-14-4q-16-8-28 22z" fill="${M}"/><path d="M-4-36q6-10 14-6" stroke="${M}" stroke-width="5" fill="none"/>
      <ellipse cx="-20" cy="14" rx="8" ry="5" fill="${H}" opacity=".25"/><ellipse cx="20" cy="14" rx="8" ry="5" fill="${H}" opacity=".25"/>${eyes}<path d="M0 6q-3 6 0 8" stroke="${M}" stroke-width="2.5" fill="none"/>${mouth}</g>`;
  }
  const body = (x, y, w, h) => `<path d="M${x - w / 2} ${y + h}q-4-${h}${w / 2 - 6}-${h}h12q${w / 2 - 6} 0 ${w / 2 - 6} ${h}z" fill="#4a8a52"/><path d="M${x - w / 2 + 8} ${y + 16}h${w - 16}M${x - w / 2 + 4} ${y + 36}h${w - 8}M${x - w / 2 + 2} ${y + 56}h${w - 4}" stroke="${H}" stroke-width="5" opacity=".45"/>`;
  function mishaIn(pose) {
    if (pose === 'sit' || pose === 'glow') return body(320, 228, 92, 110) + `<path d="M282 262q-26 20-10 50M358 262q26 20 10 50" stroke="${L}" stroke-width="16" fill="none" stroke-linecap="round"/>` + head(320, 192, pose === 'glow' ? 'glow' : 'cry', -4);
    if (pose === 'stand' || pose === 'topa') return body(320, 172, 88, 160) + `<path d="M284 200q-30 10-44 38M356 200q30 10 44 38" stroke="${L}" stroke-width="15" fill="none" stroke-linecap="round"/><g fill="${L}"><circle cx="238" cy="240" r="10"/><circle cx="402" cy="240" r="10"/></g>` + head(320, 136, pose === 'topa' ? 'cry' : 'open', pose === 'topa' ? -14 : 0);
    const sleep = pose === 'asleep' || pose === 'figure';
    return `<path d="M200 300q0-30 40-30h200q40 0 40 30v30H200z" fill="${M}"/><path d="M290 300q0-26 30-26h150q24 0 24 26v30H290z" fill="${L}" opacity=".55"/>` + head(248, 292, sleep ? 'sleep' : 'cry', -80) + (sleep ? bear(300, 300, .8, -20) : '');
  }
  // Кадр с камеры в детской. pose: sit, stand, lie, floor, topa, empty, asleep, figure, glow; null - нет сигнала.
  function cam(pose, time) {
    const stamp = `<text x="20" y="34" font-family="Courier New,monospace" font-size="20" fill="${H}">КАМ 1  ${time}</text><circle cx="598" cy="28" r="8" fill="#ff4d4d"/><text x="540" y="34" font-family="Courier New,monospace" font-size="18" fill="#ff8d8d">ЗАП</text>`;
    let grain = ''; for (let i = 0; i < 260; i++) grain += `<rect x="${(i * 137) % 640}" y="${(i * 83 + i * i) % 480}" width="2" height="2"/>`;
    if (!pose) {
      let st = ''; for (let i = 0; i < 70; i++) st += `<rect x="${(i * 191) % 640}" y="${(i * 37) % 480}" width="${40 + (i * 29) % 120}" height="${2 + i % 5}" fill="${i % 3 ? '#9aa89c' : '#e5efe6'}" opacity="${.2 + (i % 5) / 10}"/>`;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#1b1f1c"/><g class="static">${st}</g><g fill="#fff" opacity=".4">${grain}</g>
        <rect x="170" y="210" width="300" height="56" fill="#000" opacity=".7"/><text x="320" y="248" text-anchor="middle" font-family="Courier New,monospace" font-size="26" fill="#e5efe6">НЕТ СИГНАЛА</text>${stamp}</svg>`;
    }
    let bars = ''; for (let x = 172; x <= 470; x += 26) bars += `<rect x="${x}" y="232" width="7" height="140" rx="3"/>`;
    const floor = pose === 'floor' ? body(540, 380, 84, 80) + `<path d="M506 404q-20 18-8 40M574 404q20 18 8 40" stroke="${L}" stroke-width="14" fill="none" stroke-linecap="round"/>` + head(540, 346, 'cry', 10) : '';
    const inCrib = ['sit', 'glow', 'stand', 'topa', 'lie', 'asleep', 'figure'].includes(pose) ? mishaIn(pose) : '';
    const crib = `<path d="M160 330h320v54H160z" fill="${M}"/><path d="M168 326h304" stroke="${L}" stroke-width="6" opacity=".5"/>`;
    const blanket = pose === 'empty' ? `<path d="M210 320q40-30 110-22q80-6 140 22v8H210z" fill="${M}"/><path d="M230 318q70-24 150-4" stroke="${L}" stroke-width="4" fill="none" opacity=".5"/>` + bear(400, 300, .8, 14) : '';
    const topa = pose === 'topa' ? bear(92, 420, .9, -70) : pose === 'floor' ? bear(460, 430, .8, 40) : (['sit', 'stand', 'lie', 'glow'].includes(pose) ? bear(420, 306, .7, 10) : '');
    const figure = pose === 'figure' ? `<g><path d="M560 480q-10-220 10-360q10-50-30-70q-60-20-110 30q-40 40-30 110" stroke="${D}" stroke-width="70" fill="none" stroke-linecap="round" opacity=".92"/>
      <ellipse cx="388" cy="172" rx="34" ry="44" fill="${D}" transform="rotate(-30 388 172)"/><g fill="${H}"><circle cx="376" cy="178" r="5"/><circle cx="398" cy="166" r="5"/></g>
      <path d="M430 150q-60 40-120 110q-10 20-30 30M470 140q-30 80-70 150" stroke="${D}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M280 290l-14 14M286 292l-6 18M292 290l2 18" stroke="${D}" stroke-width="5"/></g>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><defs>
      <radialGradient id="ir" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#3f7a46"/><stop offset=".6" stop-color="#1a3a1f"/><stop offset="1" stop-color="${D}"/></radialGradient>
      <radialGradient id="hsh" cx=".4" cy=".35" r=".7"><stop offset=".5" stop-color="${D}" stop-opacity="0"/><stop offset="1" stop-color="${D}" stop-opacity=".55"/></radialGradient>
      <radialGradient id="cv" cx=".5" cy=".5" r=".7"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>
      <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.4" fill="#000" opacity=".35"/></pattern></defs>
      <rect width="640" height="480" fill="url(#ir)"/><path d="M0 400h640v80H0z" fill="${M}" opacity=".6"/><path d="M0 400h640" stroke="${L}" stroke-width="2" opacity=".3"/>
      <rect x="30" y="80" width="100" height="140" fill="${D}" opacity=".7"/><path d="M30 80q30 80 0 140M130 80q-30 80 0 140" fill="${M}"/><path d="M500 90h110v8H500z" fill="${M}"/>${bear(540, 76, .5)}
      <g fill="${M}"><rect x="160" y="222" width="320" height="12" rx="6"/><rect x="150" y="210" width="16" height="200" rx="5"/><rect x="474" y="210" width="16" height="200" rx="5"/></g>
      ${crib}${blanket}${inCrib}<g fill="${L}" opacity=".75">${bars}</g><rect x="160" y="226" width="320" height="10" rx="5" fill="${L}"/>${floor}${topa}${figure}
      <rect width="640" height="480" fill="url(#scan)"/><g fill="${H}" opacity=".35">${grain}</g><rect width="640" height="480" fill="url(#cv)"/>${stamp}</svg>`;
  }
  // Волна звука в радионяне: 600 на 90. t - время в секундах.
  function wave(kind, t) {
    if (!kind) return 'M0 45H600';
    const amp = { child: 26, adult: 38, crash: 30, quiet: 8 }[kind], fr = { child: .55, adult: .16, crash: .45, quiet: .7 }[kind];
    let d = 'M0 45';
    for (let x = 0; x <= 600; x += 3) {
      const env = Math.max(0, Math.sin(x / 600 * Math.PI * 3 + t * 2)) * (kind === 'crash' && x < 90 ? 1.7 : 1);
      d += `L${x} ${(45 + Math.sin(x * fr + t * 20) * amp * env * (.6 + .4 * Math.sin(x * 1.7 + t * 13))).toFixed(1)}`;
    }
    return d;
  }
  // Кухня: стол с радионяней, холодильник с запиской, тёмный коридор.
  function kitchen(o) {
    let tiles = ''; for (let x = 300; x < 900; x += 40) for (let y = 330; y < 450; y += 40) tiles += `<rect x="${x + 2}" y="${y + 2}" width="36" height="36" fill="#1c2a2e"/>`;
    const hall = (o.fear >= 2 ? `<path d="M96 640q-10-200 12-320q12-30 32-30t30 30q16 120 2 320z" fill="#000"/><path d="M108 340q-40 100-30 230M172 340q40 100 26 220" stroke="#000" stroke-width="12" fill="none"/><ellipse cx="140" cy="270" rx="22" ry="30" fill="#000"/>` : '') +
      (o.fear >= 1 ? `<g fill="#e9ffd9"><circle cx="131" cy="268" r="4"/><circle cx="149" cy="266" r="4"/></g>` : '');
    const led = (x, on, c) => `<circle cx="${x}" cy="487" r="6" fill="${on ? c : '#203020'}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750"><defs>
      <radialGradient id="lamp" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#ffc979" stop-opacity=".35"/><stop offset="1" stop-color="#ffc979" stop-opacity="0"/></radialGradient>
      <linearGradient id="wall" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0d1517"/><stop offset="1" stop-color="#1c2628"/></linearGradient>
      <linearGradient id="fr" x1="0" x2="1"><stop offset="0" stop-color="#5d6768"/><stop offset=".4" stop-color="#8a9495"/><stop offset="1" stop-color="#4a5253"/></linearGradient>
      <radialGradient id="moon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e8f0ff"/><stop offset=".3" stop-color="#cfdcf2" stop-opacity=".5"/><stop offset="1" stop-color="#cfdcf2" stop-opacity="0"/></radialGradient>
      <radialGradient id="hallg" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#1a2620"/><stop offset="1" stop-color="#020303"/></radialGradient><radialGradient id="kv" cx=".5" cy=".55" r=".75"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient></defs>
      <rect width="1200" height="750" fill="url(#wall)"/>${tiles}
      <rect x="40" y="150" width="200" height="490" fill="url(#hallg)"/><rect x="118" y="330" width="44" height="90" fill="#0b1210"/><rect x="138" y="332" width="4" height="86" fill="#7a8f5a" opacity=".6"/><path d="M40 150h200v490H40z" fill="none" stroke="#2a2018" stroke-width="12"/><path d="M60 640l60-170h40l60 170z" fill="#070909"/>${hall}
      <g><rect x="400" y="70" width="240" height="200" fill="#06101a"/><circle cx="580" cy="120" r="70" fill="url(#moon)"/><circle cx="580" cy="120" r="20" fill="#e8f0ff"/><path d="M400 250q60-70 110-80q20-30 60-40M470 270q20-60 70-80" stroke="#020406" stroke-width="6" fill="none"/>
        <path d="M400 70h240v200H400zM520 70v200M400 170h240" fill="none" stroke="#2c2420" stroke-width="10"/></g>
      <g><circle cx="770" cy="130" r="46" fill="#d9d2c0" stroke="#3a3128" stroke-width="6"/><path d="M770 130v-30M770 130l22 10" stroke="#1c1712" stroke-width="5" stroke-linecap="round"/></g>
      <g id="fridge" class="obj"><rect x="930" y="110" width="230" height="530" rx="14" fill="url(#fr)"/><path d="M930 300h230" stroke="#3a4142" stroke-width="5"/><rect x="944" y="200" width="10" height="70" rx="4" fill="#cfd6d6"/><rect x="944" y="330" width="10" height="110" rx="4" fill="#cfd6d6"/>
        <g transform="rotate(4 1060 400)"><rect x="1000" y="330" width="130" height="160" fill="#efe6c8"/><path d="M1014 360h96M1014 380h104M1014 400h84M1014 420h100M1014 440h70M1014 460h92" stroke="#7a6a4a" stroke-width="3"/><circle cx="1065" cy="336" r="9" fill="#c8453a"/></g>
        <circle cx="990" cy="170" r="12" fill="#3f7fc8"/><rect x="1060" y="150" width="70" height="56" fill="#e7dfc9" transform="rotate(-6 1095 178)"/><path d="M1074 176l12-14 12 20 10-10" stroke="#c8453a" stroke-width="3" fill="none" transform="rotate(-6 1095 178)"/></g>
      <ellipse cx="600" cy="560" rx="460" ry="240" fill="url(#lamp)"/>
      <path d="M600 0v240" stroke="#111" stroke-width="3"/><path d="M540 280q60-50 120 0z" fill="#3a2e22"/><ellipse cx="600" cy="282" rx="30" ry="6" fill="#ffe2a8"/>
      <path d="M250 520h700v24H250z" fill="#4a3424"/><path d="M250 544h700v12H250z" fill="#2a1c12"/><path d="M290 556v190M910 556v190" stroke="#2a1c12" stroke-width="20"/>
      <g><path d="M760 470h44v48h-44z" fill="#d9d2c0"/><path d="M804 480q20 4 0 26" stroke="#d9d2c0" stroke-width="7" fill="none"/></g>
      <g id="unit" class="obj"><rect x="470" y="400" width="200" height="122" rx="18" fill="#e9e6de"/><rect x="484" y="412" width="130" height="64" rx="6" fill="${o.call ? '#2a5a33' : '#0d1a10'}"/>
        ${o.call ? `<path d="M492 444l10-10 8 18 10-22 10 26 8-16 10 10 10-14 8 12 10-8 10 4 10 0" stroke="#9cff9c" stroke-width="3" fill="none"/>` : '<path d="M492 444h114" stroke="#2c4a30" stroke-width="2"/>'}
        <path d="M640 400v-70" stroke="#c9c5bb" stroke-width="10" stroke-linecap="round"/><circle cx="646" cy="430" r="12" fill="#bdb8ad"/>
        ${[0, 1, 2, 3, 4].map(i => led(498 + i * 24, o.call ? i < 4 : i < 1, i > 2 ? '#ff5d4d' : '#7dff8d')).join('')}${o.call ? '<circle class="ping" cx="570" cy="460" r="104" fill="none" stroke="#ffd98a" stroke-width="3"/>' : ''}</g>
      <rect width="1200" height="750" fill="url(#kv)" pointer-events="none"/></svg>`;
  }
  const api = { cam, wave, kitchen };
  if (typeof module !== 'undefined') module.exports = api; else root.Art = api;
})(this);
