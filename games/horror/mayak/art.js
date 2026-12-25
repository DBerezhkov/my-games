// Вся графика: SVG-строки, без внешних картинок.
(function (root) {
  const LOOK = {
    chayka: ['#7d2a25', '#d9d2bd'], buran: ['#1f3550', '#c9c4b2'], lebed: ['#cfc8b4', '#5a6a72'], sokol: ['#2f4a35', '#d6cdb5'],
    zarya: ['#8a5a1e', '#e0d6bd'], volna: ['#28566a', '#d2cbb7'], krechet: ['#4a2f45', '#cfc8b4'], yakor: ['#22262c', '#b9a77d'],
    groza: ['#5b2f1f', '#c4bca6'], priboy: ['#3d5f7a', '#ddd5c0'], nadezhda: ['#2b4a4a', '#cfc8b4'], delfin: ['#6a6f75', '#d6cfbb']
  };
  // Дождь одной строкой, чтобы рисовать его поверх любой сцены.
  function rain(w, h, n, op) { let s = ''; for (let i = 0; i < n; i++) { const x = (i * 97) % (w + 200) - 100, y = (i * 61) % h; s += `M${x} ${y}l-14 46`; } return `<path class="rain" d="${s}" stroke="#a9c2c9" stroke-width="1.6" opacity="${op}"/>`; }
  function sailor(x, k, tall) {
    const hy = tall ? 92 : 292;
    const neck = tall ? `<path d="M${x - 5} 318q-10-110 2-216h6q12 106 2 216z" fill="#c9b39f"/><path d="M${x - 5} 318q-10-110 2-216" stroke="#5c4636" stroke-width="2" fill="none"/>` : '';
    return `<g>${neck}<path d="M${x - 24} 372q-2-46 10-56q14-8 14-8t14 8q12 10 10 56z" fill="#b8892a"/><path d="M${x - 24} 372q-2-46 10-56q14-8 14-8t14 8q12 10 10 56z" fill="url(#oil)"/>
      <path d="M${x - 17} ${hy + 10}q0-26 17-26t17 26v14h-34z" fill="#c39431"/><ellipse cx="${x}" cy="${hy + 12}" rx="11" ry="13" fill="#d8b89c"/><ellipse cx="${x}" cy="${hy + 12}" rx="11" ry="13" fill="url(#fsh)"/>
      <g fill="#1a1210"><circle cx="${x - 4}" cy="${hy + 10}" r="1.9"/><circle cx="${x + 4}" cy="${hy + 10}" r="1.9"/></g>
      <g class="lids" opacity="0"><path d="M${x - 7} ${hy + 10}h6M${x + 1} ${hy + 10}h6" stroke="#8a6650" stroke-width="3"/></g>
      <path d="M${x - 4} ${hy + 18}q4 2 8 0" stroke="#6b4436" stroke-width="1.6" fill="none"/><path d="M${x - 18} ${hy + 6}q18-26 36 0" fill="none" stroke="#8e6a1f" stroke-width="3"/></g>`;
  }
  // Лодка носом к смотрителю: красный огонь левого борта виден справа, зелёный правого - слева.
  function boat(v, opt = {}) {
    const [hull, house] = LOOK[v.id], n = v.crew;
    const left = v.swap ? '#ff3a2e' : '#36ff8c', right = v.swap ? '#36ff8c' : '#ff3a2e';
    const step = n > 1 ? Math.min(54, 150 / (n - 1)) : 0;
    let crew = ''; for (let i = 0; i < n; i++) crew += sailor(300 + (i - (n - 1) / 2) * step, i, v.tell === 'tall' && i === Math.floor(n / 2));
    const name = `<text x="300" y="240" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${v.name.length > 6 ? 21 : 25}" fill="#1a1716" letter-spacing="1">${v.name}</text>`;
    let eyes = ''; if (v.tell === 'eyes') for (let i = 0; i < 26; i++) { const x = 232 + (i * 53) % 136, y = 256 + (i * 17) % 32; eyes += `<circle cx="${x}" cy="${y}" r="2.6"/><circle cx="${x + 8}" cy="${y}" r="2.6"/>`; }
    const windows = v.tell === 'eyes'
      ? `<g fill="#050505"><rect x="228" y="252" width="44" height="40"/><rect x="278" y="252" width="44" height="40"/><rect x="328" y="252" width="44" height="40"/></g><g fill="#f4ffb0">${eyes}</g><g fill="#f4ffb0"><circle cx="190" cy="400" r="3"/><circle cx="199" cy="400" r="3"/><circle cx="402" cy="404" r="3"/><circle cx="411" cy="404" r="3"/><circle cx="300" cy="440" r="3"/><circle cx="309" cy="440" r="3"/></g>`
      : `<g fill="url(#win)" stroke="#1d1a17" stroke-width="3"><rect x="228" y="252" width="44" height="40"/><rect x="278" y="252" width="44" height="40"/><rect x="328" y="252" width="44" height="40"/></g>`;
    const light = (x, c) => `<circle cx="${x}" cy="306" r="34" fill="${c}" opacity=".22"/><circle cx="${x}" cy="306" r="16" fill="${c}" opacity=".35"/><rect x="${x - 9}" y="294" width="18" height="24" fill="#111"/><circle cx="${x}" cy="306" r="7" fill="${c}"/><circle cx="${x - 2}" cy="304" r="2.5" fill="#fff" opacity=".8"/>`;
    const foam = v.wake
      ? `<g fill="none" stroke="#dfeef0" stroke-linecap="round"><path d="M300 478q-60 0-150 22q-80 18-160 52M300 478q60 0 150 22q80 18 160 52" stroke-width="5" opacity=".7" stroke-dasharray="26 10"/>
         <path d="M140 470q40 14 90 4q40 12 70 12q30 0 70-12q50 10 90-4" stroke-width="9" opacity=".85"/><path d="M120 486q60 20 120 8M360 494q60 12 120-8" stroke-width="4" opacity=".6"/></g>
         <g fill="#e8f4f5" opacity=".8"><circle cx="230" cy="470" r="6"/><circle cx="252" cy="478" r="4"/><circle cx="356" cy="476" r="5"/><circle cx="380" cy="468" r="7"/><circle cx="300" cy="490" r="5"/></g>`
      : `<path d="M140 476h320" stroke="#020607" stroke-width="10" opacity=".8"/><g transform="matrix(1 0 0 -.5 0 715)" opacity=".28"><path d="M150 360Q160 440 300 478Q440 440 450 360Z" fill="${hull}"/></g>`;
    const walker = v.tell === 'water' ? `<g><path d="M86 505q-6-90 4-150q6-18 16-18t16 18q10 60 4 150z" fill="#aeb6b2" opacity=".9"/><path d="M96 360q-30 60-40 132M118 360q30 64 42 128" stroke="#aeb6b2" stroke-width="7" fill="none" stroke-linecap="round"/>
        <ellipse cx="106" cy="320" rx="15" ry="19" fill="#c9cfcb" transform="rotate(-18 106 320)"/><g fill="#050505"><circle cx="100" cy="318" r="3"/><circle cx="111" cy="314" r="3"/></g>
        <path d="M80 508q30-8 54 0" stroke="#cfd8d6" stroke-width="3" fill="none"/><path d="M90 512q-4 60 4 110M120 512q6 60 0 100" stroke="#aeb6b2" stroke-width="5" opacity=".25"/></g>` : '';
    return `<g class="bob">${walker}
      <path d="M300 194v-104M268 132h64" stroke="#1d1d1d" stroke-width="6"/><circle cx="300" cy="90" r="26" fill="#fffbe0" opacity=".2"/><circle cx="300" cy="90" r="6" fill="#fffbe0"/>
      <rect x="288" y="148" width="24" height="26" rx="4" fill="#2a2a2a"/><circle cx="300" cy="160" r="9" fill="#4a4636"/><g id="sl"${opt.signal ? '' : ' opacity="0"'}><circle cx="300" cy="160" r="70" fill="#ffe9a0" opacity=".3"/><circle cx="300" cy="160" r="30" fill="#fff3c4" opacity=".6"/><circle cx="300" cy="160" r="10" fill="#fffdf0"/></g>
      <path d="M206 196h188v138H206z" fill="${house}"/><path d="M206 196h188v138H206z" fill="url(#hs)"/><path d="M196 190h208l-6 12H202z" fill="#2a2724"/>
      <rect x="226" y="214" width="148" height="34" fill="#efe7d0" stroke="#3a332c" stroke-width="2"/>${v.mirror ? `<g transform="matrix(-1 0 0 1 600 0)">${name}</g>` : name}
      ${windows}${light(188, left)}${light(412, right)}
      ${crew}
      <path d="M150 360Q160 440 300 478Q440 440 450 360Q300 342 150 360z" fill="${hull}"/><path d="M150 360Q160 440 300 478Q440 440 450 360Q300 342 150 360z" fill="url(#hull)"/>
      <path d="M150 360Q300 342 450 360" stroke="#e9e2cf" stroke-width="7" fill="none"/><path d="M300 352v124" stroke="#000" stroke-opacity=".35" stroke-width="5"/>
      <path d="M162 392q138-20 276 0" stroke="#e9e2cf" stroke-opacity=".55" stroke-width="5" fill="none"/><g fill="#141414"><circle cx="246" cy="372" r="6"/><circle cx="354" cy="372" r="6"/></g>
      ${foam}</g>`;
  }
  const defs = `<linearGradient id="oil" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
    <radialGradient id="fsh" cx=".4" cy=".35" r=".7"><stop offset=".4" stop-color="#2a160c" stop-opacity="0"/><stop offset="1" stop-color="#2a160c" stop-opacity=".6"/></radialGradient>
    <linearGradient id="hs" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".5" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>
    <linearGradient id="hull" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".5" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></linearGradient>
    <linearGradient id="win" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e8c46a"/><stop offset="1" stop-color="#7a5a22"/></linearGradient>`;
  const waves = (y0, n, c, op) => { let s = ''; for (let i = 0; i < n; i++) { const y = y0 + i * i * 4 + i * 12, a = 6 + i * 2; s += `M${-40 + (i * 37) % 60} ${y}q40 -${a} 80 0` + ' t80 0'.repeat(9); } return `<path d="${s}" fill="none" stroke="${c}" stroke-width="2.5" opacity="${op}"/>`; };
  function scope(v, opt = {}) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs>${defs}
      <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#070d10"/><stop offset="1" stop-color="#243a40"/></linearGradient>
      <linearGradient id="sea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1b3036"/><stop offset="1" stop-color="#03090b"/></linearGradient>
      <radialGradient id="vig" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset=".9" stop-color="#000" stop-opacity=".7"/><stop offset="1" stop-color="#000"/></radialGradient>
      <clipPath id="c"><circle cx="300" cy="300" r="298"/></clipPath></defs>
      <g clip-path="url(#c)"><rect width="600" height="600" fill="url(#sky)"/>
      <g fill="#0c1518" opacity=".8"><ellipse cx="120" cy="70" rx="200" ry="60"/><ellipse cx="470" cy="40" rx="220" ry="70"/><ellipse cx="320" cy="150" rx="260" ry="40" fill="#162529"/></g>
      <rect y="250" width="600" height="350" fill="url(#sea)"/><path d="M0 250q150-8 300 0t300 0" stroke="#2f4b52" stroke-width="3" fill="none"/>
      ${waves(268, 9, '#4b6d74', .55)}${boat(v, opt)}${rain(600, 600, 70, .35)}
      <rect class="flashsky" width="600" height="600" fill="#d8eef5" opacity="0" pointer-events="none"/></g>
      <circle cx="300" cy="300" r="300" fill="url(#vig)"/><circle cx="300" cy="300" r="296" fill="none" stroke="#3b3024" stroke-width="8"/></svg>`;
  }
  // Вид из окна маяка: море, деревня на берегу, причал с огнём гавани.
  function view(o) {
    let houses = '';
    const H = [[760, 330], [820, 318], [880, 330], [940, 312], [1000, 326], [1060, 306], [1120, 320], [850, 270], [960, 262], [1070, 252]];
    H.forEach(([x, y], i) => {
      const lit = i >= o.dark;
      houses += `<g><path d="M${x - 26} ${y}l26-22l26 22v34h-52z" fill="#141a1d"/><path d="M${x - 30} ${y + 2}l30-26l30 26" stroke="#0a0e10" stroke-width="5" fill="none"/>
        ${lit ? `<circle cx="${x}" cy="${y + 15}" r="15" fill="#ffc66a" opacity=".16"/><rect x="${x - 8}" y="${y + 8}" width="16" height="14" fill="#ffcf6a"/><path d="M${x} ${y + 8}v14M${x - 8} ${y + 15}h16" stroke="#7a4f1e" stroke-width="2"/>` : `<rect x="${x - 8}" y="${y + 8}" width="16" height="14" fill="#06090a"/>`}</g>`;
    });
    let moored = ''; for (let i = 0; i < o.saved; i++) moored += `<g transform="translate(${712 - i * 24} ${446 + (i % 2) * 6})"><path d="M-10 0h20l-4 8h-12z" fill="#2a3236"/><path d="M0 0v-14" stroke="#2a3236" stroke-width="2"/><circle cy="-14" r="1.6" fill="#fff6d0"/></g>`;
    const ship = o.boat ? `<g class="obj" id="far"><circle cx="440" cy="470" r="40" fill="#000" opacity=".01"/><circle cx="440" cy="448" r="10" fill="#fffbe0" opacity=".3"/><circle cx="440" cy="448" r="3" fill="#fffbe0"/>
        <path d="M424 478q16 6 32 0l-3 8h-26z" fill="#0b1012"/><path d="M432 466h16v12h-16z" fill="#0f1518"/><circle cx="428" cy="472" r="3" fill="${o.boat.swap ? '#ff3a2e' : '#36ff8c'}"/><circle cx="452" cy="472" r="3" fill="${o.boat.swap ? '#36ff8c' : '#ff3a2e'}"/>
        ${o.boat.wake ? '<path d="M420 487q20 4 40 0" stroke="#cfe0e2" stroke-width="2" opacity=".6"/>' : ''}<circle class="ping" cx="440" cy="470" r="26" fill="none" stroke="#ffd98a" stroke-width="2"/></g>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750"><defs>
      <linearGradient id="vs" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#05090b"/><stop offset="1" stop-color="#1e3237"/></linearGradient>
      <linearGradient id="vsea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#152a2f"/><stop offset="1" stop-color="#020607"/></linearGradient>
      <linearGradient id="beam" x1="0" x2="1"><stop offset="0" stop-color="#fff4c8" stop-opacity=".5"/><stop offset="1" stop-color="#fff4c8" stop-opacity="0"/></linearGradient>
      <linearGradient id="sill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2a2018"/><stop offset="1" stop-color="#0a0705"/></linearGradient><radialGradient id="hb" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9dffbf" stop-opacity=".8"/><stop offset="1" stop-color="#9dffbf" stop-opacity="0"/></radialGradient></defs>
      <rect width="1200" height="750" fill="url(#vs)"/>
      <g fill="#0b1316" opacity=".9"><ellipse cx="200" cy="80" rx="420" ry="90"/><ellipse cx="900" cy="60" rx="460" ry="100"/><ellipse cx="620" cy="220" rx="520" ry="50" fill="#132226"/></g>
      <rect y="360" width="1200" height="390" fill="url(#vsea)"/>${waves(380, 10, '#3e5d64', .5).replace('<path', '<path transform="scale(2 1)"')}
      <path d="M680 380q60-80 160-110q120-40 200-60q100-10 160 0v200q-120 30-230 20q-120 0-290-50z" fill="#0d1416"/><path d="M680 380q60-80 160-110q120-40 200-60q100-10 160 0" stroke="#22302f" stroke-width="3" fill="none"/>
      ${houses}<path d="M740 432h-140v-8h150z" fill="#2a2420"/><path d="M610 432v20M650 432v20M690 432v20M730 432v20" stroke="#1a1512" stroke-width="5"/>
      <rect x="596" y="372" width="12" height="56" fill="#3a3330"/><circle cx="602" cy="368" r="${o.harbor ? 46 : 0}" fill="url(#hb)"/><circle cx="602" cy="368" r="8" fill="${o.harbor ? '#c8ffd8' : '#162018'}"/>
      ${moored}${ship}
      <g class="beam"><path d="M-60 120L1260 20L1260 240z" fill="url(#beam)" opacity=".22"/></g>
      ${rain(1200, 750, 160, .28)}<rect class="flashsky" width="1200" height="750" fill="#d8eef5" opacity="0" pointer-events="none"/>
      <path d="M0 560h1200v190H0z" fill="url(#sill)"/><path d="M0 560h1200" stroke="#4a3b2b" stroke-width="10"/>
      <path d="M0 0h1200v24H0zM0 0h40v560H0zM1160 0h40v560h-40zM390 0h20v560h-20zM790 0h20v560h-20z" fill="#14110e"/>
      <g id="book" class="obj"><path d="M70 700l30-96h150l10 96z" fill="#3a2a1c"/><path d="M82 690l26-80h66l4 80zM182 690l-4-80h66l12 80z" fill="#cbbd98"/><path d="M180 610v80" stroke="#6d5a3e" stroke-width="3"/><path d="M110 630h56M106 646h58M102 662h62M190 630h50M192 646h52M194 662h54" stroke="#5a4a34" stroke-width="2.5"/></g>
      <g id="radio" class="obj"><rect x="900" y="604" width="230" height="110" rx="8" fill="#2c2a25" stroke="#14120f" stroke-width="4"/><rect x="918" y="622" width="110" height="40" rx="3" fill="#0f2a1c"/><path d="M928 642h90" stroke="#5dff9e" stroke-width="2" opacity=".7"/><circle cx="1080" cy="642" r="22" fill="#3d3a33" stroke="#14120f" stroke-width="3"/><path d="M1080 642l12-12" stroke="#c9b98a" stroke-width="3"/><g fill="#14120f"><circle cx="930" cy="690" r="4"/><circle cx="946" cy="690" r="4"/><circle cx="962" cy="690" r="4"/><circle cx="978" cy="690" r="4"/><circle cx="994" cy="690" r="4"/></g><path d="M1110 604l20-70" stroke="#3d3a33" stroke-width="4"/></g></svg>`;
  }
  function lights(swap) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="150 180 300 170" width="150" height="85"><defs>${defs}</defs><rect x="150" y="180" width="300" height="170" fill="#0b1418"/>${boat({ id: 'chayka', crew: 0, name: '', swap, wake: true }).replace('class="bob"', '')}</svg>`;
  }
  const api = { scope, view, lights };
  if (typeof module !== 'undefined') module.exports = api; else root.Art = api;
})(this);
