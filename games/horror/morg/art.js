// Графика морга: посетитель за служебной дверью, холодильная на девять ящиков, фото в журнале.
(function (root) {
  const BACK = {
    long: c => `<path d="M212 250q-6-122 88-122t88 122l12 142H200z" fill="${c}"/>`, bun: c => `<circle cx="300" cy="136" r="38" fill="${c}"/><path d="M216 260q-4-116 84-116t84 116z" fill="${c}"/>`,
    hood: (c, k) => `<path d="M196 400q-24-280 104-280t104 280z" fill="${k}"/><path d="M212 380q-16-236 88-236t88 236z" fill="#15181c"/>`, kerchief: () => '<path d="M204 372q-20-246 96-246t96 246q-96 60-192 0z" fill="#a83a3a"/>'
  };
  const TOP = {
    part: c => `<path d="M226 246q0-92 74-92t74 92q-10-52-56-66q-52 8-92 66z" fill="${c}"/>`, fringe: c => `<path d="M226 248q-2-98 74-98t74 98q-6-42-24-44q-62 10-100 0q-18 4-24 44z" fill="${c}"/>`,
    bald: c => `<path d="M228 250q-4-30 6-44M372 250q4-30-6-44" stroke="${c}" stroke-width="10" fill="none"/>`,
    ushanka: () => '<path d="M208 214q-4-96 92-96t92 96q-90-34-184 0z" fill="#3a2f26"/><path d="M206 214q94-46 188 0l-3 26q-90-32-182 0z" fill="#64523f"/><path d="M206 214q-14 66 8 98l16-6v-76zM394 214q14 66-8 98l-16-6v-76z" fill="#574634"/>',
    pompom: () => '<circle cx="300" cy="112" r="24" fill="#e8e2d4"/><path d="M218 214q0-92 82-92t82 92z" fill="#a33a2e"/><path d="M220 176q80-20 160 0" stroke="#e8e2d4" stroke-width="10" fill="none"/><path d="M214 204q86-20 172 0v24q-86-18-172 0z" fill="#e8e2d4"/>',
    hat: () => '<path d="M232 206q-4-96 36-96q32 12 64 0q40 0 36 96z" fill="#3a2c20"/><path d="M230 186q70-14 140 0v20H230z" fill="#120c08"/><path d="M176 212q124-34 248 0q-124 22-248 0z" fill="#46362a"/>',
    kerchief: () => '<path d="M214 262q-6-136 86-136t86 136q-18-74-86-74t-86 74z" fill="#a83a3a"/><g fill="#e8c86a"><circle cx="250" cy="176" r="6"/><circle cx="300" cy="156" r="6"/><circle cx="350" cy="176" r="6"/><circle cx="228" cy="214" r="5"/><circle cx="372" cy="214" r="5"/></g>',
    medcap: () => '<path d="M218 220q-2-96 82-96t82 96q-82-26-164 0z" fill="#4f9a92"/><path d="M216 214q84-22 168 0v14q-84-20-168 0z" fill="#3c7a73"/>',
    beanie: () => '<path d="M218 216q0-98 82-98t82 98z" fill="#2a2d33"/><path d="M212 200q88-18 176 0v26q-88-16-176 0z" fill="#3a3e46"/><path d="M240 140v60M270 126v74M300 122v78M330 126v74M360 140v60" stroke="#1d2024" stroke-width="4"/>',
    police: () => '<path d="M226 204q-6-74 74-80q80 6 74 80z" fill="#1d2a42"/><path d="M196 196q104-46 208 0l-6 18q-98-28-196 0z" fill="#26375a"/><path d="M220 206h160v16H220z" fill="#a82a2a"/><path d="M230 222q70 18 140 0l-6 12q-64 14-128 0z" fill="#0c0f14"/><circle cx="300" cy="180" r="11" fill="#d9b85a"/>'
  };
  // k: внешность, o: { tell, dead, closed, breath, odd, pre }.
  function person(k, o = {}) {
    const t = o.tell, pre = o.pre || 'p', dead = o.dead || t === 'corpse', skin = dead ? '#b4aaa2' : k.skin;
    let eyes;
    if (o.closed) eyes = '<path d="M252 254q18 10 36 0M312 254q18 10 36 0" stroke="#4a3a34" stroke-width="3.5" fill="none"/>';
    else if (t === 'eyes') eyes = '<g fill="#050304"><ellipse cx="270" cy="252" rx="20" ry="17"/><ellipse cx="330" cy="252" rx="20" ry="17"/><path d="M262 264q-3 40 2 62q5-20 4-60zM332 266q2 50 6 70q5-30 1-72z" opacity=".75"/></g><g fill="#fff"><circle cx="272" cy="250" r="2.4"/><circle cx="332" cy="250" r="2.4"/></g>';
    else eyes = `<path d="M252 253q18-17 36 0q-18 13-36 0zM312 253q18-17 36 0q-18 13-36 0z" fill="#e9e4da"/><g fill="${dead ? '#c9ccc8' : '#1a1712'}"><circle cx="270" cy="251" r="8"/><circle cx="330" cy="251" r="8"/></g>${dead ? '' : '<g fill="#fff"><circle cx="273" cy="248" r="2"/><circle cx="333" cy="248" r="2"/></g>'}<path d="M251 253q19-20 38 0M311 253q19-20 38 0" fill="none" stroke="#3a241d" stroke-width="3"/>
        <g class="${dead ? '' : 'lids'}" opacity="0"><path d="M250 253q20-22 40 0q-20 15-40 0zM310 253q20-22 40 0q-20 15-40 0z" fill="${skin}"/><path d="M251 255q19 10 38 0M311 255q19 10 38 0" fill="none" stroke="#3a241d" stroke-width="3"/></g>`;
    const mouth = t === 'smile' ? '<path d="M212 288q88 86 176 0q-6 78-88 82q-82-4-88-82z" fill="#1d0508"/><path d="M216 294q84 72 168 0l-6 20q-78 58-156 0z" fill="#ddd3b4"/><path d="M228 300v22M244 309v23M260 316v23M276 321v23M292 323v23M308 323v23M324 321v23M340 316v23M356 309v23M372 300v22" stroke="#594b36" stroke-width="2.5"/>'
      : `<path d="M276 324q24-9 48 0q-24 13-48 0z" fill="${dead ? '#7d7680' : '#965449'}"/><path d="M274 324q26 4 52 0" stroke="#3f1f1b" stroke-width="2.5" fill="none"/>`;
    const odd = o.odd === 'blood' ? '<g fill="#7d0f12"><path d="M196 418q14-22 34-6q16 20-8 32q-30 4-26-26z"/><circle cx="240" cy="438" r="7"/><path d="M366 408q20-10 28 8q2 22-18 22q-18-8-10-30z"/></g>'
      : o.odd === 'crying' ? '<path d="M262 266q-2 30 4 52M338 266q2 30-4 52" stroke="#bfe0f0" stroke-width="4" opacity=".8" fill="none"/><g fill="#c96a6a" opacity=".45"><ellipse cx="270" cy="262" rx="20" ry="7"/><ellipse cx="330" cy="262" rx="20" ry="7"/></g>'
      : o.odd === 'rednose' ? '<ellipse cx="301" cy="288" rx="17" ry="13" fill="#d0504a" opacity=".75"/><g fill="#d0504a" opacity=".3"><circle cx="252" cy="290" r="18"/><circle cx="348" cy="290" r="18"/></g>' : '';
    const stitch = dead && !o.closed ? '<path d="M252 360l96 0M264 352v16M284 352v16M304 352v16M324 352v16M344 352v16" stroke="#3a2a2a" stroke-width="3"/>' : '';
    const breath = o.breath ? '<g class="puff" fill="#eef6fb"><ellipse cx="372" cy="342" rx="30" ry="18" opacity=".55"/><ellipse cx="420" cy="326" rx="42" ry="26" opacity=".42"/><ellipse cx="478" cy="306" rx="52" ry="34" opacity=".28"/></g>' : '';
    const face = 'M226 236q0-86 74-86t74 86q2 68-30 104q-22 24-44 24t-44-24q-32-36-30-104z', body = 'M110 640q-8-206 98-240q54-14 92-14t92 14q106 34 98 240z';
    const back = k.back && k.back !== 'bun' ? `<g>${BACK[k.back](k.hair, k.coat)}</g>` : '';
    return `<defs><radialGradient id="${pre}f" gradientUnits="userSpaceOnUse" cx="292" cy="225" r="140"><stop offset=".3" stop-color="#0a1220" stop-opacity="0"/><stop offset="1" stop-color="#0a1220" stop-opacity=".72"/></radialGradient><linearGradient id="${pre}b"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient></defs>
      ${back}<path d="M270 330h60v82q-30 22-60 0z" fill="${skin}"/><path d="M270 344h60v26q-30 26-60 0z" opacity=".32"/>
      <path d="${body}" fill="${k.coat}"/><path d="${body}" fill="url(#${pre}b)"/><path d="M300 420v220" stroke="#000" stroke-opacity=".35" stroke-width="4"/><path d="M236 394q64 58 128 0l16 24q-80 66-160 0z" fill="${k.scarf || '#000'}" fill-opacity="${k.scarf ? 1 : .3}"/>${o.odd === 'blood' ? odd : ''}
      ${k.back === 'bun' ? BACK.bun(k.hair) : ''}<g fill="${skin}"><ellipse cx="226" cy="264" rx="13" ry="22"/><ellipse cx="374" cy="264" rx="13" ry="22"/></g><path d="${face}" fill="${skin}"/><path d="${face}" fill="url(#${pre}f)"/>
      <g fill="#59302a" opacity="${dead ? .12 : .28}"><ellipse cx="270" cy="267" rx="21" ry="9"/><ellipse cx="330" cy="267" rx="21" ry="9"/></g><path d="M301 250q-7 32-13 42q12 9 25 1" fill="none" stroke="#7d4f3e" stroke-width="3"/><path d="M250 229q18-11 38-2M312 227q20-9 38 2" stroke="${k.hair}" stroke-width="6" fill="none"/>${eyes}${o.odd !== 'blood' ? odd : ''}
      ${k.beard ? `<path d="M228 276q8 84 72 88q64-4 72-88q-14 34-34 36q-38-14-76 0q-20-2-34-36z" fill="${k.hair}"/>` : ''}${k.stache ? `<path d="M252 316q48-30 96 0q-20 18-48 6q-28 12-48-6z" fill="${k.hair}"/>` : ''}${mouth}${TOP[k.top] ? TOP[k.top](k.hair) : ''}
      ${k.glasses && !o.closed ? '<g fill="none" stroke="#2b2022" stroke-width="4"><circle cx="270" cy="253" r="25"/><circle cx="330" cy="253" r="25"/><path d="M295 251h10M245 249l-16-5M355 249l16-5"/></g>' : ''}${stitch}${breath}`;
  }
  const flakes = (n, w, h) => { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${(i * 137) % w}" cy="${(i * 89) % h}" r="${1 + i % 3}"/>`; return `<g class="snow" fill="#e8eff3" opacity=".7">${s}</g>`; };
  // Служебная дверь со стеклом: снаружи посетитель под лампой.
  function door(v) {
    let wire = ''; for (let x = 160; x < 660; x += 36) wire += `M${x} 60l120 460M${x + 120} 60l-120 460`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 640"><defs><radialGradient id="lamp" cx=".5" cy=".05" r=".9"><stop offset="0" stop-color="#cfe4f0"/><stop offset=".45" stop-color="#4a6474"/><stop offset="1" stop-color="#0a121a"/></radialGradient>
      <linearGradient id="dr" x1="0" x2="1"><stop offset="0" stop-color="#2a3436"/><stop offset=".5" stop-color="#44504f"/><stop offset="1" stop-color="#252e30"/></linearGradient><clipPath id="win"><rect x="170" y="60" width="460" height="460" rx="6"/></clipPath></defs>
      <rect width="800" height="640" fill="#0b0f12"/><g clip-path="url(#win)"><rect x="170" y="60" width="460" height="460" fill="url(#lamp)"/><path d="M170 470h460v60H170z" fill="#9aabb5"/><path d="M500 90h120v380H500z" fill="#18242b"/>
      ${v ? `<g transform="translate(100 70)">${person(v.look, { tell: v.tell, breath: v.breath, odd: v.odd, pre: 'd' })}</g>` : ''}${flakes(50, 800, 640)}
      <path d="${wire}" stroke="#c9d6dc" stroke-width="1.5" opacity=".22"/><rect x="170" y="60" width="460" height="460" fill="#7fb0d0" opacity=".08"/><path d="M200 500l160-440M260 510l120-330" stroke="#fff" stroke-width="10" opacity=".05"/></g>
      <path fill-rule="evenodd" d="M80 0h640v640H80zM170 60v460h460V60z" fill="url(#dr)"/><rect x="164" y="54" width="472" height="472" rx="8" fill="none" stroke="#151b1d" stroke-width="12"/>
      <rect x="100" y="560" width="600" height="80" fill="#1d2527"/><rect x="640" y="300" width="40" height="110" rx="6" fill="#8b9294"/><rect x="600" y="330" width="70" height="16" rx="8" fill="#aab1b2"/><rect x="250" y="580" width="300" height="40" rx="4" fill="#2c3638"/><text x="400" y="608" font-size="20" fill="#9aa6a8" text-anchor="middle" font-family="sans-serif">СЛУЖЕБНЫЙ ВХОД</text>
      <rect width="800" height="640" fill="#0a1a2a" opacity=".12" pointer-events="none"/></svg>`;
  }
  // Ящик холодильной. d: { body, risen, change, fakeTag, seal }.
  function drawer(n, d, x, y, w, h) {
    const tag = d.body && !d.risen ? (d.change === 'tag' ? d.fakeTag : d.body.short) : '', melt = d.change === 'frost';
    let s = `<g class="dr" data-n="${n}"><rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" fill="#1b2224"/>`;
    if (d.risen) return s + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#050708"/><path d="M${x + 14} ${y + h - 30}h${w - 28}l14 24H${x}z" fill="#4c5658"/><path d="M${x} ${y}l-28 14v${h - 4}l28 -10z" fill="#5d686a"/><text x="${x + 12}" y="${y + 28}" font-size="22" fill="#6d7a7c" font-family="monospace">${n}</text></g>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#steel)"/>${melt ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0a1418" opacity=".28"/>` : ''}<rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" fill="none" stroke="#5f6b6d" stroke-width="3"/>
      <rect x="${x + 10}" y="${y + 10}" width="40" height="30" fill="#d8dcd6"/><text x="${x + 30}" y="${y + 33}" font-size="22" text-anchor="middle" font-family="monospace" fill="#202628">${n}</text>
      <rect x="${x + w / 2 - 50}" y="${y + h / 2 - 8}" width="100" height="16" rx="8" fill="#b9c2c3" stroke="#4d5759" stroke-width="2"/>`;
    s += melt ? `<g stroke="#8fc6e0" stroke-width="3" opacity=".8"><path d="M${x + 30} ${y + h}v26M${x + 90} ${y + h}v40M${x + 150} ${y + h}v18"/></g><ellipse cx="${x + w / 2}" cy="${y + h + 4}" rx="${w / 2 - 10}" ry="5" fill="#5f9ab8" opacity=".6"/>`
      : `<g transform="translate(${x} ${y}) scale(${w / 188} 1)"><path d="M0 0h188v10q-12 8-24 0q-14 10-30 2q-16 10-34 0q-18 10-36 2q-14 8-30-2q-14 8-24 0q-10 8-10 2z" fill="#eef7fb" opacity=".85"/><path d="M0 ${h}h188v-8q-20-6-40 0q-30-8-60 0q-30-6-60 0q-14-4-28 0z" fill="#eef7fb" opacity=".6"/></g>`;
    if (tag) s += `<path d="M${x + w / 2 + 30} ${y + h / 2 + 6}l10 26" stroke="#d8cfa8" stroke-width="2"/><g transform="rotate(-4 ${x + w / 2} ${y + h / 2 + 50})"><rect x="${x + 16}" y="${y + h / 2 + 30}" width="${w - 32}" height="36" rx="4" fill="#e9e1c4"/><circle cx="${x + w - 26}" cy="${y + h / 2 + 40}" r="4" fill="#1b2224"/><text x="${x + w / 2 - 4}" y="${y + h / 2 + 56}" font-size="15" text-anchor="middle" font-family="sans-serif" font-weight="700" fill="#2a2418">${tag}</text></g>`;
    if (d.change === 'ajar') s += `<rect x="${x}" y="${y - 2}" width="${w}" height="12" fill="#020303"/><g fill="#c9c2b6" stroke="#6a625a" stroke-width="2"><rect x="${x + 70}" y="${y - 6}" width="12" height="24" rx="6"/><rect x="${x + 86}" y="${y - 8}" width="12" height="27" rx="6"/><rect x="${x + 102}" y="${y - 7}" width="12" height="26" rx="6"/><rect x="${x + 118}" y="${y - 4}" width="11" height="21" rx="5"/></g>`;
    if (d.change === 'foot') s += `<rect x="${x}" y="${y + h - 10}" width="${w}" height="10" fill="#020303"/><g transform="translate(${x + w / 2 - 10} ${y + h - 6})"><path d="M-22 0q-6 46 4 64q12 14 40 10q18-4 18-20q-4-30-14-54z" fill="#c9c2b6" stroke="#6a625a" stroke-width="2"/><g fill="#c9c2b6" stroke="#6a625a" stroke-width="2"><circle cx="-14" cy="76" r="6"/><circle cx="0" cy="80" r="6"/><circle cx="14" cy="78" r="5.5"/><circle cx="26" cy="72" r="5"/></g><path d="M20 30l30 10" stroke="#d8cfa8" stroke-width="2"/><rect x="46" y="32" width="34" height="20" rx="3" fill="#e9e1c4"/></g>`;
    if (d.seal) s += `<path d="M${x + w / 2 - 40} ${y + h / 2}q40 24 80 0" stroke="#c9302a" stroke-width="2" fill="none"/><circle cx="${x + w / 2}" cy="${y + h / 2 + 14}" r="12" fill="#a8221c"/><circle cx="${x + w / 2}" cy="${y + h / 2 + 14}" r="6" fill="#d24a3a"/>`;
    return s + '</g>';
  }
  function room(drawers, extra, pick) {
    let s = '', tiles = ''; for (let x = 0; x < 800; x += 50) tiles += `M${x} 0v640`; for (let y = 0; y < 640; y += 50) tiles += `M0 ${y}h800`;
    for (let n = 1; n <= 9; n++) { const c = (n - 1) % 3, r = Math.floor((n - 1) / 3); s += drawer(n, drawers[n], 36 + c * 206, 44 + r * 186, 188, 150); }
    if (extra) s += drawer(10, { body: { short: '?' } }, 660, 230, 120, 150).replace('class="dr"', 'class="dr extra"').replace('fill="url(#steel)"', 'fill="url(#rust)"');
    else s += `<g><rect x="676" y="60" width="90" height="150" rx="10" fill="#d8dcd6"/><rect x="714" y="80" width="14" height="100" rx="7" fill="#fff"/><rect x="716" y="130" width="10" height="48" fill="#b12a24"/><circle cx="721" cy="186" r="12" fill="#b12a24"/><text x="721" y="230" font-size="20" fill="#cfd8da" text-anchor="middle" font-family="monospace">-4°</text></g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 640"><defs><linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aa6a8"/><stop offset=".5" stop-color="#7b878a"/><stop offset="1" stop-color="#5b6668"/></linearGradient>
      <linearGradient id="rust" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a5448"/><stop offset="1" stop-color="#3a2a24"/></linearGradient><radialGradient id="rv" cx=".45" cy=".3" r=".8"><stop offset=".4" stop-opacity="0"/><stop offset="1" stop-opacity=".8"/></radialGradient></defs>
      <rect width="800" height="640" fill="#56686a"/><path d="${tiles}" stroke="#3d4c4e" stroke-width="2"/><rect y="590" width="800" height="50" fill="#2a3436"/>${s}
      <ellipse cx="330" cy="0" rx="260" ry="40" fill="#e8f6ff" opacity=".15"/><rect width="800" height="640" fill="#1a3a4a" opacity=".12" pointer-events="none"/><rect width="800" height="640" fill="url(#rv)" pointer-events="none"/></svg>`;
  }
  // Фото в журнале: глаза закрыты, кожа серая.
  function mug(b) {
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="150 105 300 320"><rect x="0" y="0" width="600" height="640" fill="#8b9490"/>${person({ ...b.look, coat: '#d6d8d2' }, { dead: true, closed: true, pre: 'm' })}</svg>`;
    return s.replace(/(id="|url\(#)(\w+)/g, `$1n${b.n}_$2`);
  }
  const scare = v => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="160 110 280 280"><rect width="600" height="640" fill="#000"/>${person(v.look, { tell: v.tell, pre: 'x' })}</svg>`;
  const api = { person, door, room, mug, scare };
  if (typeof module !== 'undefined') module.exports = api; else root.Art = api;
})(this);
