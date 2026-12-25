// Графика автобуса: пассажиры, дверь на остановке, салон в зеркале, дорога.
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
    kerchief: { skin: '#cfa78f', coat: '#6b5140', hair: '#8f8a88', back: 'kerchief', top: 'kerchief' }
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
  // pre - приставка к id градиентов: на одном экране бывает много людей.
  function person(p, o = {}) {
    const k = L[p.look], t = p.tell, pre = o.pre || 'p', up = t === 'tall' && !o.seat ? -150 : 0;
    const eyes = t === 'eyes' ? '<g fill="#050304"><ellipse cx="270" cy="252" rx="20" ry="17"/><ellipse cx="330" cy="252" rx="20" ry="17"/><path d="M262 264q-3 40 2 62q5-20 4-60zM332 266q2 50 6 70q5-30 1-72z" opacity=".75"/></g>'
      : `<path d="M252 253q18-17 36 0q-18 13-36 0zM312 253q18-17 36 0q-18 13-36 0z" fill="#e9e4da"/><g fill="#1a1712"><circle cx="270" cy="251" r="8"/><circle cx="330" cy="251" r="8"/></g><g fill="#fff"><circle cx="273" cy="248" r="2"/><circle cx="333" cy="248" r="2"/></g><path d="M251 253q19-20 38 0M311 253q19-20 38 0" fill="none" stroke="#3a241d" stroke-width="3"/>
        <g class="${t === 'noblink' ? '' : 'lids'}" opacity="0"><path d="M250 253q20-22 40 0q-20 15-40 0zM310 253q20-22 40 0q-20 15-40 0z" fill="${k.skin}"/><path d="M251 255q19 10 38 0M311 255q19 10 38 0" fill="none" stroke="#3a241d" stroke-width="3"/></g>`;
    const mouth = t === 'smile' ? '<path d="M212 288q88 86 176 0q-6 78-88 82q-82-4-88-82z" fill="#1d0508"/><path d="M216 294q84 72 168 0l-6 20q-78 58-156 0z" fill="#ddd3b4"/><path d="M228 300v22M244 309v23M260 316v23M276 321v23M292 323v23M308 323v23M324 321v23M340 316v23M356 309v23M372 300v22" stroke="#594b36" stroke-width="2.5"/>'
      : '<path d="M276 324q24-9 48 0q-24 13-48 0z" fill="#965449"/><path d="M274 324q26 4 52 0" stroke="#3f1f1b" stroke-width="2.5" fill="none"/>';
    let hand = '';
    if (!o.seat) { const n = t === 'fingers' ? 7 : 4, w = n > 4 ? 11 : 15; for (let i = 0; i < n; i++) hand += `<rect x="${-w / 2}" y="-82" width="${w}" height="66" rx="${w / 2}" transform="rotate(${-26 + i * 52 / (n - 1)})" fill="${k.skin}" stroke="#5c3b2c" stroke-width="1.6"/>`;
      hand = `<g transform="translate(${k.child ? 424 : 446} 480)"><path d="M-26 10h52l22 150h-90z" fill="${k.coat}"/>${hand}<rect x="-52" y="-32" width="16" height="50" rx="8" transform="rotate(-38 -30 0)" fill="${k.skin}" stroke="#5c3b2c" stroke-width="1.6"/><ellipse cy="-2" rx="30" ry="30" fill="${k.skin}"/></g>`; }
    let snow = '', hs = '';
    if (p.snow && !o.seat) { for (let i = 0; i < 46; i++) { const x = 176 + (i * 73) % 250, d = Math.abs(x - 300); snow += `<circle cx="${x}" cy="${(d < 62 ? 404 : 378 + d * .33) + (i * 37) % 22}" r="${3 + i % 4}"/>`; } for (let i = 0; i < 24; i++) { const x = 238 + (i * 41) % 126; hs += `<circle cx="${x}" cy="${136 + Math.pow((x - 300) / 12, 2) + (i * 13) % 14}" r="${3 + i % 4}"/>`; } snow = `<g fill="#eef4f7">${snow}</g>`; hs = `<g fill="#eef4f7">${hs}</g>`; }
    const face = 'M226 236q0-86 74-86t74 86q2 68-30 104q-22 24-44 24t-44-24q-32-36-30-104z', body = 'M110 640q-8-206 98-240q54-14 92-14t92 14q106 34 98 240z';
    const g = `<defs><radialGradient id="${pre}f" gradientUnits="userSpaceOnUse" cx="292" cy="225" r="140"><stop offset=".3" stop-color="#200f0a" stop-opacity="0"/><stop offset="1" stop-color="#200f0a" stop-opacity=".75"/></radialGradient><linearGradient id="${pre}b"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient></defs>
      ${k.back === 'hood' || k.back === 'long' || k.back === 'kerchief' ? `<g transform="translate(0 ${up})">${BACK[k.back](k.hair, k.coat)}</g>` : ''}
      <path d="M270 ${330 + up}h60v${82 - up}q-30 22-60 0z" fill="${k.skin}"/><path d="M270 ${344 + up}h60v${26 - up}q-30 26-60 0z" opacity=".32"/>
      <path d="${body}" fill="${k.coat}"/><path d="${body}" fill="url(#${pre}b)"/><path d="M300 420v220" stroke="#000" stroke-opacity=".35" stroke-width="4"/><path d="M236 394q64 58 128 0l16 24q-80 66-160 0z" fill="${k.scarf || '#000'}" fill-opacity="${k.scarf ? 1 : .3}"/>${k.tie ? `<path d="M262 398l38 46l38-46l-10 76h-56z" fill="#e5e0d2"/><path d="M290 432h20l10 76l-20 24l-20-24z" fill="${k.tie}"/>` : ''}${snow}
      <g transform="translate(0 ${up})">${k.back === 'bun' || k.back === 'tails' ? BACK[k.back](k.hair) : ''}<g fill="${k.skin}"><ellipse cx="226" cy="264" rx="13" ry="22"/><ellipse cx="374" cy="264" rx="13" ry="22"/></g><path d="${face}" fill="${k.skin}"/><path d="${face}" fill="url(#${pre}f)"/>
      <g fill="#59302a" opacity=".28"><ellipse cx="270" cy="267" rx="21" ry="9"/><ellipse cx="330" cy="267" rx="21" ry="9"/></g><path d="M301 250q-7 32-13 42q12 9 25 1" fill="none" stroke="#7d4f3e" stroke-width="3"/><path d="M250 229q18-11 38-2M312 227q20-9 38 2" stroke="${k.hair}" stroke-width="6" fill="none"/>${eyes}
      ${k.beard ? `<path d="M228 276q8 84 72 88q64-4 72-88q-14 34-34 36q-38-14-76 0q-20-2-34-36z" fill="${k.hair}"/>` : ''}${k.stache ? `<path d="M252 316q48-30 96 0q-20 18-48 6q-28 12-48-6z" fill="${k.stache}"/>` : ''}${mouth}${TOP[k.top] ? TOP[k.top](k.hair) : ''}
      ${k.glasses ? '<g fill="none" stroke="#2b2022" stroke-width="4"><circle cx="270" cy="253" r="25"/><circle cx="330" cy="253" r="25"/><path d="M295 251h10M245 249l-16-5M355 249l16-5"/></g>' : ''}${hs}</g>${hand}`;
    return k.child ? `<g transform="translate(66 ${o.seat ? 70 : 168}) scale(.78)">${g}</g>` : g;
  }
  const flakes = (n, w, h) => { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${(i * 137) % w}" cy="${(i * 89) % h}" r="${1 + i % 3}"/>`; return `<g class="snow" fill="#e8eff3" opacity=".7">${s}</g>`; };
  function door(p, stopName) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600"><defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a101c"/><stop offset="1" stop-color="#33414f"/></linearGradient><radialGradient id="lg"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient><clipPath id="gl"><path d="M752 60h150v500H752z"/></clipPath><linearGradient id="dk" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset=".3" stop-opacity="0"/><stop offset=".8" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></linearGradient></defs>
      <rect width="1000" height="600" fill="url(#n)"/><path d="M200 330l40-150 40 150zM300 340l30-120 34 120zM640 330l44-170 40 170z" fill="#0a1016"/><path d="M0 420q500-40 1000 0v180H0z" fill="#9aabb5"/>
      <g fill="#26343c"><path d="M262 150h450v18H262zM274 168h12v280h-12zM690 168h12v280h-12z"/></g><path d="M286 168h404v230H286z" fill="#4e6570" opacity=".5"/><rect x="380" y="92" width="224" height="46" fill="#1e4f7a" stroke="#c9d6dc" stroke-width="3"/><text x="492" y="124" fill="#fff" font-size="26" font-family="sans-serif" text-anchor="middle">${stopName}</text><ellipse cx="492" cy="220" rx="330" ry="230" fill="url(#lg)"/>
      ${p ? `<g transform="translate(190 18) scale(1)">${person(p, { pre: 'd' })}</g>` : ''}${flakes(70, 1000, 600)}
      <path d="M0 0h240v600H0z" fill="#23292b"/><path d="M752 0h248v600H752z" fill="#23292b"/><path d="M0 0h1000v58H0z" fill="#2e3638"/><path d="M240 58h512v10H240zM232 58h12v542h-12zM746 58h12v542h-12z" fill="#0d1112"/>
      <path d="M752 60h150v500H752z" fill="#18242b" stroke="#0d1112" stroke-width="8"/>${p && p.tell !== 'noreflect' ? `<g clip-path="url(#gl)" opacity=".5"><g transform="translate(1012 130) scale(-.62 .72)">${person({ ...p, snow: false }, { pre: 'r', seat: true })}</g></g>` : ''}<path d="M770 520l110-420M800 540l90-340" stroke="#9fb7c0" stroke-width="7" opacity=".16"/>
      <rect x="216" y="180" width="13" height="300" rx="6" fill="#d1a62f"/><g transform="translate(40 210)"><rect width="140" height="190" rx="8" fill="#14191a" stroke="#4b5557" stroke-width="4"/><circle cx="42" cy="52" r="19" fill="#3f8a4d"/><circle cx="98" cy="52" r="19" fill="#a13427"/><path d="M24 104h92M24 128h92M24 152h60" stroke="#4b5557" stroke-width="7"/></g>
      <path d="M0 560h1000v40H0z" fill="#101415"/><rect width="1000" height="600" fill="url(#dk)" pointer-events="none"/></svg>`;
  }
  const ROW = [[215, 330, .62], [300, 252, .44], [355, 204, .32], [393, 172, .24], [420, 150, .18]];
  function salon(seats, kick) {
    let s = '', w = '', key = 1;
    for (let r = 4; r >= 0; r--) for (let c = 0; c < 2; c++) {
      const [x0, y, k] = ROW[r], x = c ? 1000 - x0 : x0, p = seats[r * 2 + c], W = 250 * k, H = 330 * k;
      s += `<rect x="${x - W}" y="${y - 70 * k}" width="${W * 2}" height="${H * 2.2}" rx="${34 * k}" fill="#4a2a2c" stroke="#1c0f10" stroke-width="${8 * k}"/><rect x="${x - W * .8}" y="${y - 40 * k}" width="${W * 1.6}" height="${H * 1.4}" rx="${20 * k}" fill="#5d3638"/>`;
      if (p) s += `<g class="pas" data-id="${p.id}"><g transform="translate(${x - 300 * k} ${y - 260 * k}) scale(${k})">${person(p, { pre: 's' + p.id, seat: true })}${p.moved > 1 ? '<g fill="#f3f6d4"><circle cx="270" cy="251" r="9"/><circle cx="330" cy="251" r="9"/></g>' : ''}</g>${p === kick ? `<path d="M${x - 60 * k} ${y - 190 * k}h${120 * k}l${-60 * k} ${54 * k}z" fill="#ff5a3c"/>` : ''}<text x="${x + 190 * k}" y="${y - 20 * k}" font-size="${Math.max(15, 60 * k)}" font-family="monospace" fill="#e9e2b0" opacity=".75">${++key}</text></g>`;
      s += `<rect width="1000" height="520" fill="#050708" opacity="${c ? .1 : 0}" pointer-events="none"/>`;
    }
    [[0, 60, 130, 190], [138, 96, 90, 126], [234, 118, 58, 84]].forEach(([x, y, a, b]) => { w += `<path d="M${x} ${y}l${a} ${b * .16}v${b * .74}l${-a} ${b * .22}z" fill="#0c1722" stroke="#0a0d0e" stroke-width="5"/><path d="M${1000 - x} ${y}l${-a} ${b * .16}v${b * .74}l${a} ${b * .22}z" fill="#0c1722" stroke="#0a0d0e" stroke-width="5"/>`; });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 520"><defs><radialGradient id="mv" cx=".5" cy=".42" r=".68"><stop offset=".45" stop-opacity="0"/><stop offset="1" stop-opacity=".88"/></radialGradient><clipPath id="mc"><rect x="6" y="6" width="988" height="508" rx="70"/></clipPath></defs>
      <g clip-path="url(#mc)"><rect width="1000" height="520" fill="#39453f"/><path d="M0 0h1000L590 110H410z" fill="#59645a"/><path d="M410 110h180v110H410z" fill="#1a2422"/><path d="M424 118h152v60H424z" fill="#0a121b"/><path d="M410 220h180l410 300H0z" fill="#241f1c"/><path d="M462 220h76l130 300H332z" fill="#312a25"/>${w}
      <path d="M470 20h60l-10 70h-40z" fill="#e9e2b0" opacity=".75"/><path d="M120 0L436 108M880 0L564 108" stroke="#c79b2c" stroke-width="6"/>${s}<rect width="1000" height="520" fill="url(#mv)" pointer-events="none"/></g><rect x="6" y="6" width="988" height="508" rx="70" fill="none" stroke="#0a0c0d" stroke-width="12"/></svg>`;
  }
  function road() {
    let t = ''; [[60, 1.7], [190, 1.1], [290, .7], [360, .42]].forEach(([x, k]) => { const a = X => `<g transform="translate(${X} ${270 + 60 * k}) scale(${k})"><path d="M0-240l56 130h-30l44 90h-140l44-90h-30zM-8-20h16v50H-8z" fill="#080d12"/></g>`; t = a(x) + a(1000 - x) + t; });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 520"><defs><linearGradient id="rs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b14"/><stop offset="1" stop-color="#273340"/></linearGradient><radialGradient id="hl" cx=".5" cy=".75" r=".5"><stop offset="0" stop-color="#ffedb8" stop-opacity=".5"/><stop offset="1" stop-color="#ffedb8" stop-opacity="0"/></radialGradient></defs><rect width="1000" height="520" fill="#050708"/>
      <g id="world"><rect x="-200" y="-100" width="1400" height="400" fill="url(#rs)"/><path d="M-200 270h1400v350H-200z" fill="#7d8d98"/><path d="M480 270h40l420 350H60z" fill="#1d2226"/><path class="dash" d="M500 274L500 560" stroke="#d8d3b8" stroke-width="9" stroke-dasharray="34 46"/>${t}<rect x="-200" y="200" width="1400" height="400" fill="url(#hl)"/>${flakes(120, 1000, 520)}</g>
      <path d="M0 0h1000v26H0zM0 0h34L70 420H0zM1000 0h-34l-36 420h70z" fill="#0c0f10"/><path d="M0 410q500-46 1000 0v110H0z" fill="#14191b"/><path d="M0 410q500-46 1000 0" stroke="#2c3538" stroke-width="6" fill="none"/><g fill="none" stroke="#050607"><path d="M250 560a250 170 0 0 1 500 0" stroke-width="34"/><path d="M500 470v60M500 480h-190M500 480h190" stroke-width="24"/></g><circle cx="500" cy="486" r="42" fill="#0a0c0d"/><g fill="#e69a3a"><circle cx="180" cy="450" r="5"/><circle cx="204" cy="447" r="5"/><circle cx="800" cy="448" r="5"/></g></svg>`;
  }
  const api = { person, door, salon, road };
  if (typeof module !== 'undefined') module.exports = api; else root.Art = api;
})(this);
