// Графика ателье: прилавок с зеркалом, лаборатория под красным светом, кадры плёнки.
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
  // Человек в полный рост, ноги стоят на y=900. o: pre, back (вид со спины, для зеркала).
  function person(p, o = {}) {
    const k = T[p.look.top], coat = COAT[p.look.coat], skin = SKIN[hash(p.look.top + p.look.coat) % SKIN.length], t = p.tell, pre = o.pre || 'p';
    const up = t === 'tall' ? -170 : 0, back = !!o.back, blink = t !== 'glow';
    const delay = `style="animation-delay:-${(hash(pre) % 23) / 10}s"`;
    const eyes = t === 'glow' ? `<g><circle cx="270" cy="251" r="30" fill="#fff6c0" opacity=".35"/><circle cx="330" cy="251" r="30" fill="#fff6c0" opacity=".35"/><ellipse cx="270" cy="252" rx="17" ry="13" fill="#fffbe6"/><ellipse cx="330" cy="252" rx="17" ry="13" fill="#fffbe6"/></g>` : `<path d="M252 253q18-17 36 0q-18 13-36 0zM312 253q18-17 36 0q-18 13-36 0z" fill="#e9e4da"/><g fill="#1a1712"><circle cx="270" cy="251" r="8"/><circle cx="330" cy="251" r="8"/></g><g fill="#fff"><circle cx="273" cy="248" r="2"/><circle cx="333" cy="248" r="2"/></g><path d="M251 253q19-20 38 0M311 253q19-20 38 0" fill="none" stroke="#3a241d" stroke-width="3"/>
        ${blink ? `<g class="lids" opacity="0" ${delay}><path d="M250 253q20-22 40 0q-20 15-40 0zM310 253q20-22 40 0q-20 15-40 0z" fill="${skin}"/></g>` : ''}`;
    const mouth = t === 'smile' ? '<path d="M206 286q94 92 188 0q-6 84-94 88q-88-4-94-88z" fill="#1d0508"/><path d="M212 292q88 78 176 0l-6 22q-82 62-164 0z" fill="#ddd3b4"/><path d="M226 300v22M244 309v23M262 316v23M280 321v23M298 323v23M316 323v23M334 321v23M352 316v23M370 309v23" stroke="#594b36" stroke-width="2.5"/>' : '<path d="M276 324q24-9 48 0q-24 13-48 0z" fill="#965449"/><path d="M274 324q26 4 52 0" stroke="#3f1f1b" stroke-width="2.5" fill="none"/>';
    const leg = (x, a, lift) => `<g transform="rotate(${a} ${x + 30} 690)"><path d="M${x} 690h60l-4 ${190 - lift}h-52z" fill="#1d1f24"/><path d="M${x - 6} ${876 - lift}h66q10 0 10 14v10h-80z" fill="#0d0d0f"/></g>`;
    const legs = leg(222, 0, 0) + leg(318, 0, 0);
    const front = back ? '' : `<path d="M300 420v290" stroke="#000" stroke-opacity=".35" stroke-width="4"/><path d="M236 394q64 58 128 0l16 24q-80 66-160 0z" fill="${k.scarf || '#000'}" fill-opacity="${k.scarf ? 1 : .3}"/>${k.tie ? `<path d="M262 398l38 46l38-46l-10 76h-56z" fill="#e5e0d2"/><path d="M290 432h20l10 76l-20 24l-20-24z" fill="${k.tie}"/>` : ''}<g fill="#00000055"><circle cx="300" cy="520" r="6"/><circle cx="300" cy="590" r="6"/><circle cx="300" cy="660" r="6"/></g>`;
    const arms = `<path d="M150 440q-30 120-30 250h40q6-120 30-220zM450 440q30 120 30 250h-40q-6-120-30-220z" fill="${coat}"/><path d="M150 440q-30 120-30 250h40q6-120 30-220zM450 440q30 120 30 250h-40q-6-120-30-220z" fill="#000" opacity=".25"/>${back ? '' : `<g fill="${skin}"><ellipse cx="140" cy="708" rx="22" ry="26"/><ellipse cx="460" cy="708" rx="22" ry="26"/></g>`}`;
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
      <path d="${COATP}" fill="${coat}"/><path d="${COATP}" fill="url(#${pre}b)"/>${front}${arms}${t === 'smear' && !back ? `<g opacity=".45"><g transform="translate(-46 4)">${fore}${head}</g><g transform="translate(46 -4)">${fore}${head}</g></g><g opacity=".7">${fore}${head}</g>` : `<g transform="translate(0 ${up})">${fore}${head}</g>`}`;
    if (k.child) g = `<g transform="translate(66 198) scale(.78)">${g}</g>`;
    return `<g class="idle" ${delay}>${g}</g>`;
  }
  // --- Кадр плёнки 260x190: сцена, люди, дата в углу ---
  const sky = (a, b) => `<linearGradient id="SKY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const BG = {
    mirror: () => '<rect width="260" height="190" fill="#7d6a52"/><g stroke="#5e4c38" stroke-width="3">' + [20, 50, 80, 110, 140, 170, 200, 230].map(x => `<path d="M${x} 0v190"/>`).join('') + '</g><rect y="150" width="260" height="40" fill="#4a3324"/><rect x="40" y="132" width="180" height="26" fill="#5a3b26"/><ellipse cx="130" cy="78" rx="62" ry="72" fill="#3a2a1c"/><ellipse cx="130" cy="78" rx="54" ry="64" fill="#9fb2ad"/><ellipse cx="130" cy="78" rx="54" ry="64" fill="url(#GL)"/>',
    dacha: () => '<rect width="260" height="190" fill="url(#SKY)"/><path d="M150 60l50-36l50 36v70h-100z" fill="#8a5a3a"/><path d="M144 62l56-42l56 42" stroke="#4a2c1c" stroke-width="8" fill="none"/><rect x="186" y="84" width="26" height="24" fill="#e6d79c"/><g fill="#3d5a2c"><circle cx="40" cy="70" r="34"/><circle cx="76" cy="58" r="28"/><circle cx="20" cy="98" r="24"/></g><rect x="48" y="94" width="10" height="40" fill="#4a2c1c"/><path d="M0 128h260v62H0z" fill="#5c7a3a"/><path d="M0 140h260" stroke="#7a5a30" stroke-width="3" stroke-dasharray="4 8"/>',
    sea: () => '<rect width="260" height="190" fill="url(#SKY)"/><circle cx="200" cy="44" r="18" fill="#f2e6b0"/><path d="M0 92h260v40H0z" fill="#3b6b86"/><path d="M0 100q30-6 60 0t60 0t60 0t80 0" stroke="#b7d4dc" stroke-width="2" fill="none"/><path d="M0 130q130-14 260 0v60H0z" fill="#d6c08a"/>',
    party: () => '<rect width="260" height="190" fill="#7a4a4a"/><g fill="#9a6060">' + [15, 55, 95, 135, 175, 215, 255].map(x => `<circle cx="${x}" cy="30" r="8"/><circle cx="${x - 20}" cy="70" r="8"/>`).join('') + '</g><path d="M0 132h260v58H0z" fill="#e8e0cc"/><path d="M0 132h260" stroke="#b7ab90" stroke-width="4"/><rect x="150" y="104" width="70" height="30" rx="4" fill="#f4e6d0"/><rect x="150" y="104" width="70" height="8" fill="#c76a7a"/><g stroke="#f2d06a" stroke-width="3"><path d="M164 104v-14M178 104v-14M192 104v-14M206 104v-14"/></g><g fill="#ffcf5a"><circle cx="164" cy="87" r="3"/><circle cx="178" cy="87" r="3"/><circle cx="192" cy="87" r="3"/><circle cx="206" cy="87" r="3"/></g>',
    street: () => '<rect width="260" height="190" fill="url(#SKY)"/><g fill="#2d3238"><rect x="0" y="30" width="56" height="110"/><rect x="60" y="56" width="44" height="84"/><rect x="196" y="20" width="64" height="120"/></g><g fill="#e8d48a">' + [[10, 44], [30, 70], [14, 100], [70, 70], [86, 100], [210, 40], [234, 70], [214, 100]].map(([x, y]) => `<rect x="${x}" y="${y}" width="10" height="12"/>`).join('') + '</g><path d="M0 140h260v50H0z" fill="#4a4c4e"/><path d="M0 146h260" stroke="#8a8c86" stroke-width="3"/><g stroke="#8a8c86" stroke-width="2">' + [10, 40, 70, 100, 130, 160, 190, 220, 250].map(x => `<path d="M${x} 128v18"/>`).join('') + '</g><path d="M0 128h260" stroke="#8a8c86" stroke-width="3"/><path d="M150 140V50h14" stroke="#1c1e20" stroke-width="5" fill="none"/><circle cx="166" cy="54" r="6" fill="#ffe8a0"/>'
  };
  const SKIES = { dacha: ['#9cb6c8', '#e0d8b8'], sea: ['#8eb3cf', '#e8d8b0'], street: ['#2a2f48', '#8a6a58'] };
  const flash = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="26" fill="#fff" opacity=".35"/><circle r="12" fill="#fff"/><path d="M-40 0h80M0-40v80M-24-24l48 48M24-24l-48 48" stroke="#fff" stroke-width="3" opacity=".8"/></g>`;
  function photo(c, k, pre) {
    const f = c.frames[k], bg = BG[c.story](), who = { look: c.look, tell: null };
    let people = '';
    if (c.story === 'mirror') {
      people = `<g clip-path="url(#${pre}m)">${f.self ? `<g transform="translate(76 22) scale(.18)">${person(who, { pre: pre + 's' })}<rect x="226" y="262" width="148" height="86" rx="10" fill="#151515"/><circle cx="300" cy="306" r="30" fill="#2c3a44" stroke="#777" stroke-width="6"/><rect x="236" y="240" width="40" height="22" fill="#d8d8d8"/></g>` : ''}${flash(f.self ? 113 : 120, 66, .9)}</g>`;
    } else {
      if (f.passer) people += `<g transform="translate(${170 - 300 * .14} ${150 - 900 * .14}) scale(.14)">${person({ look: f.passer, tell: null }, { pre: pre + 'p' })}</g>`;
      if (f.dark) { const s = .06 + f.dark * .13, x = 205 - (f.dark - .35) * 60; people += `<g transform="translate(${x - 300 * s} ${172 + f.dark * 16 - 900 * s}) scale(${s})"><path d="M126 900V420q20-30 174-34q154 4 174 34v480z" fill="#0b0909"/><ellipse cx="300" cy="250" rx="80" ry="110" fill="#0b0909"/><ellipse cx="300" cy="262" rx="52" ry="70" fill="#cfc9bb" opacity=".85"/><g fill="#0b0909"><ellipse cx="280" cy="250" rx="12" ry="9"/><ellipse cx="320" cy="250" rx="12" ry="9"/></g></g>`; }
      if (f.self) people += `<g transform="translate(${c.story === 'party' ? -30 : 10} ${c.story === 'sea' ? 20 : 30}) scale(.26)">${person(who, { pre: pre + 's' })}</g>`;
    }
    let scene = `<g>${bg}${people}</g>`;
    if (f.blur) scene = `<g opacity=".45" transform="translate(-7 3)">${scene}</g><g opacity=".45" transform="translate(7 -3)">${scene}</g><g opacity=".4">${scene}</g>`;
    if (f.double) scene += `<g opacity=".45">${BG[f.double]()}</g>`;
    const [a, b] = SKIES[c.story] || ['#000', '#000'];
    const out = `<defs>${sky(a, b)}<radialGradient id="GL" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient><radialGradient id="PV" cx=".5" cy=".5" r=".7"><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-opacity=".55"/></radialGradient><clipPath id="${pre}c"><rect width="260" height="190"/></clipPath><clipPath id="${pre}m"><ellipse cx="130" cy="78" rx="54" ry="64"/></clipPath></defs>
      <rect x="-10" y="-10" width="280" height="210" fill="#efe9da"/><g clip-path="url(#${pre}c)">${scene}<rect width="260" height="190" fill="#6b3f17" opacity=".26"/><rect width="260" height="190" fill="url(#PV)"/>
      <text x="250" y="180" text-anchor="end" font-family="'Courier New',monospace" font-weight="700" font-size="17" fill="#ff8a2a" stroke="#ffcf7a" stroke-width=".4">${c.stamp}</text></g>`;
    // Снимок неподвижен: без моргания и покачивания.
    return out.replace(/(id="|url\(#)(SKY|GL|PV)/g, `$1${pre}$2`).replace(/class="(idle|lids)"/g, '');
  }
  // --- Прилавок ---
  function counter(c, handed) {
    let samples = '';
    [[50, 70], [160, 70], [50, 210], [160, 210]].forEach(([x, y], i) => {
      const ghost = i < handed ? `<g fill="#050404"><ellipse cx="${x + 70}" cy="${y + 38}" rx="13" ry="16"/><path d="M${x + 52} ${y + 110}q0-52 18-58q18 6 18 58z"/></g><g fill="#e6e0c8"><circle cx="${x + 65}" cy="${y + 36}" r="2"/><circle cx="${x + 75}" cy="${y + 36}" r="2"/></g>` : '';
      samples += `<rect x="${x - 8}" y="${y - 8}" width="106" height="126" fill="#2b1b10" stroke="#8a6b3c" stroke-width="4"/><rect x="${x}" y="${y}" width="90" height="110" fill="#b9a27a"/><rect x="${x}" y="${y}" width="90" height="110" fill="url(#sp)"/>${ghost}<ellipse cx="${x + 38}" cy="${y + 48}" rx="17" ry="21" fill="#6b5034"/><path d="M${x + 10} ${y + 110}q0-40 28-42q28 2 28 42z" fill="#4a3424"/><path d="M${x + 20} ${y + 40}q18-30 36 0" fill="#3a2818"/>`;
    });
    const refl = !c || c.tell === 'nomirror' ? '' : `<g clip-path="url(#mc)"><g transform="translate(${830 - 300 * .5} ${110 - 116 * .5}) scale(.5)" opacity=".85">${person(c, { pre: 'cr', back: true })}</g></g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600"><defs>
      <linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3024"/><stop offset="1" stop-color="#1c160f"/></linearGradient>
      <linearGradient id="sp"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".5" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
      <radialGradient id="lp" cx=".5" cy=".1" r=".8"><stop offset="0" stop-color="#ffd890" stop-opacity=".32"/><stop offset=".6" stop-color="#ffd890" stop-opacity="0"/></radialGradient>
      <radialGradient id="ms" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#7d8c86"/><stop offset="1" stop-color="#2a3330"/></radialGradient>
      <radialGradient id="vg" cx=".5" cy=".45" r=".75"><stop offset=".5" stop-opacity="0"/><stop offset="1" stop-opacity=".8"/></radialGradient>
      <clipPath id="mc"><ellipse cx="830" cy="210" rx="92" ry="128"/></clipPath></defs>
      <rect width="1000" height="600" fill="url(#wl)"/><g stroke="#000" stroke-opacity=".18" stroke-width="10">${Array.from({ length: 26 }, (_, i) => `<path d="M${i * 40} 0v600"/>`).join('')}</g>
      ${samples}<text x="148" y="360" text-anchor="middle" font-family="Georgia,serif" font-size="18" fill="#c9a86a">ОБРАЗЦЫ РАБОТ</text>
      <rect x="610" y="70" width="96" height="120" fill="#e8e0cc"/><rect x="610" y="70" width="96" height="30" fill="#a8322a"/><text x="658" y="91" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" fill="#fff">ОКТЯБРЬ</text>
      <text x="658" y="160" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="52" fill="#222">24</text><text x="658" y="182" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" fill="#444">1986</text>
      <ellipse cx="830" cy="210" rx="104" ry="140" fill="#5a3b20"/><ellipse cx="830" cy="210" rx="92" ry="128" fill="url(#ms)"/><path d="M760 150l40-60M770 220l90-140" stroke="#fff" stroke-opacity=".12" stroke-width="10"/>${refl}
      <rect width="1000" height="600" fill="url(#lp)"/>
      ${c ? `<g transform="translate(${500 - 300 * .62} 60) scale(.62)">${person(c, { pre: 'cc' })}</g>` : ''}
      <path d="M0 430h1000v26H0z" fill="#6b4426"/><path d="M0 456h1000v144H0z" fill="#3a2414"/><path d="M0 456h1000" stroke="#1c1009" stroke-width="5"/><g stroke="#2a190d" stroke-width="3">${[120, 300, 480, 660, 840].map(x => `<rect x="${x}" y="476" width="150" height="104" fill="none"/>`).join('')}</g>
      <rect x="760" y="392" width="150" height="40" rx="4" fill="#8a7a5a"/><rect x="772" y="380" width="126" height="16" fill="#5a4c36"/><g fill="#d8cfb4">${[0, 1, 2, 3, 4].map(i => `<rect x="${780 + i * 24}" y="400" width="18" height="10" rx="2"/>`).join('')}</g>
      <path d="M90 430l14-18h70l14 18z" fill="#d6c7a0"/><path d="M110 412l40-10l30 10" fill="#c6b48c"/><circle cx="640" cy="424" r="12" fill="#b79a4a"/><rect x="636" y="406" width="8" height="8" fill="#b79a4a"/>
      <rect width="1000" height="600" fill="url(#vg)" pointer-events="none"/></svg>`;
  }
  // --- Лаборатория: красный свет, кювета, три кадра ---
  function darkroom(c) {
    let pics = ''; [28, 351, 674].forEach((x, k) => { pics += `<g transform="translate(${x} 226) rotate(${[-2, 1, 2.5][k]} 130 95) scale(1.14)"><g class="dev" style="animation-delay:${k * 1.3}s">${photo(c, k, 'f' + k)}</g></g>`; });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600"><defs>
      <radialGradient id="rl" cx=".12" cy=".08" r=".9"><stop offset="0" stop-color="#ff3a22" stop-opacity=".6"/><stop offset=".5" stop-color="#5a0a06" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></radialGradient>
      <linearGradient id="lq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1210"/><stop offset="1" stop-color="#160605"/></linearGradient></defs>
      <rect width="1000" height="600" fill="#1a0705"/><rect width="1000" height="600" fill="url(#rl)"/>
      <rect x="70" y="20" width="90" height="56" rx="8" fill="#2a0a06"/><rect x="80" y="30" width="70" height="36" rx="4" fill="#ff4a2a"/><ellipse cx="115" cy="48" rx="70" ry="40" fill="#ff4a2a" opacity=".2"/>
      <path d="M200 100h760" stroke="#3a1a14" stroke-width="3"/>${[260, 420, 600, 790].map((x, i) => `<rect x="${x}" y="96" width="10" height="18" fill="#7a5a3a"/><rect x="${x - 34}" y="112" width="78" height="${80 - i * 8}" fill="#2a100c" opacity=".9"/>`).join('')}
      <path d="M14 206h972l14 380H0z" fill="#2a2a2c"/><path d="M26 216h948l14 356H12z" fill="url(#lq)"/><path d="M26 216h948" stroke="#5a2a26" stroke-width="3"/>
      ${pics}<path d="M30 545q470 -30 940 0" stroke="#ff6a4a" stroke-opacity=".18" stroke-width="3" fill="none"/>
      <rect width="1000" height="600" fill="#ff2a10" opacity=".1" pointer-events="none"/></svg>`;
  }
  const api = { person, photo, counter, darkroom };
  if (typeof module !== 'undefined') module.exports = api; else root.Art = api;
})(this);
