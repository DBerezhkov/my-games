// Вся графика: SVG-строки, без внешних картинок.
(function (root) {
  const LOOK = {
    marina: { skin: '#d9b39a', coat: '#7d2b31', hair: '#2a1b18', lip: '#9c4a4a' },
    matvey: { skin: '#cfa78c', coat: '#4a4637', hair: '#b9b5ad', lip: '#8d5f52' },
    lyokha: { skin: '#cda084', coat: '#26364a', hair: '#3b2516', lip: '#8f5a4c' },
    olya: { skin: '#e3c0aa', coat: '#8a6a9c', hair: '#8a5a2b', lip: '#b06a66', child: true },
    palych: { skin: '#c99b7c', coat: '#3f5560', hair: '#4a4038', lip: '#875547' },
    zina: { skin: '#d3ad97', coat: '#4d3a52', hair: '#8f8a88', lip: '#96463f' }
  };
  const eyes = (black, blink) => black
    ? `<g fill="#050304"><ellipse cx="270" cy="252" rx="20" ry="17"/><ellipse cx="330" cy="252" rx="20" ry="17"/><path d="M262 264q-3 40 2 62q5-20 4-60zM332 266q2 50 6 70q5-30 1-72z" opacity=".75"/></g><circle cx="272" cy="250" r="2.4" fill="#fff"/><circle cx="332" cy="250" r="2.4" fill="#fff"/>`
    : `<g><path d="M252 253q18-17 36 0q-18 13-36 0zM312 253q18-17 36 0q-18 13-36 0z" fill="#e9e4da"/><circle cx="270" cy="251" r="8" fill="#3b3a2c"/><circle cx="330" cy="251" r="8" fill="#3b3a2c"/><circle cx="270" cy="251" r="4" fill="#0a0808"/><circle cx="330" cy="251" r="4" fill="#0a0808"/><circle cx="273" cy="248" r="1.8" fill="#fff"/><circle cx="333" cy="248" r="1.8" fill="#fff"/><path d="M251 253q19-20 38 0M311 253q19-20 38 0" fill="none" stroke="#3a241d" stroke-width="3"/></g>
       <g class="${blink ? 'lids' : ''}" opacity="0"><path d="M250 253q20-22 40 0q-20 15-40 0zM310 253q20-22 40 0q-20 15-40 0z" fill="url(#skin)"/><path d="M251 255q19 10 38 0M311 255q19 10 38 0" fill="none" stroke="#3a241d" stroke-width="3"/></g>`;
  // Прямая сторона: то, что стоит асимметрично и у подделки отражается.
  const MARK = {
    marina: '<circle cx="338" cy="292" r="5.5" fill="#3a1d16"/>',
    matvey: '<path d="M318 214l26 20M324 228l8-9M334 235l7-9" stroke="#8b4136" stroke-width="4" fill="none"/>',
    lyokha: '<circle cx="377" cy="292" r="8" fill="none" stroke="#e0b84c" stroke-width="4"/>',
    olya: '<g fill="#e2574c"><path d="M334 190l26-10v26zM360 193l26-12v26z"/><circle cx="360" cy="193" r="6"/></g>',
    palych: '<path d="M334 280l22 42M334 300l14-6M341 314l14-6" stroke="#8b4136" stroke-width="4" fill="none"/>',
    zina: '<g><circle cx="352" cy="402" r="14" fill="#c9a03d"/><circle cx="352" cy="402" r="7" fill="#a32335"/></g>'
  };
  const BACKHAIR = {
    marina: c => `<path d="M212 250q-6-122 88-122t88 122l12 142H200z" fill="${c}"/>`,
    olya: c => `<path d="M218 250q0-112 82-112t82 112l-4 40H222z" fill="${c}"/><path d="M222 270q-44 40-26 122q24-8 34-92zM378 270q44 40 26 122q-24-8-34-92z" fill="${c}"/>`,
    zina: c => `<circle cx="300" cy="136" r="38" fill="${c}"/><path d="M216 260q-4-116 84-116t84 116z" fill="${c}"/>`
  };
  const TOP = {
    marina: c => `<path d="M226 246q0-92 74-92t74 92q-10-52-56-66q-52 8-92 66z" fill="${c}"/>`,
    matvey: () => `<path d="M208 214q-4-96 92-96t92 96q-90-34-184 0z" fill="#3a2f26"/><path d="M206 214q94-46 188 0l-3 26q-90-32-182 0z" fill="#64523f"/><path d="M206 214q-14 66 8 98l16-6v-76zM394 214q14 66-8 98l-16-6v-76z" fill="#574634"/><path d="M252 316q48-30 96 0q-20 18-48 6q-28 12-48-6z" fill="#c4c0b8"/>`,
    lyokha: c => `<path d="M224 214q0-84 76-84t76 84q-76-22-152 0z" fill="#1a1d24"/><path d="M218 214q82-24 164 0l-2 16q-80-22-160 0z" fill="#303745"/><path d="M228 276q8 84 72 88q64-4 72-88q-14 34-34 36q-38-14-76 0q-20-2-34-36z" fill="${c}"/>`,
    olya: c => `<path d="M228 244q-2-94 72-94t72 94q-6-44-28-48q-60 12-88 0q-22 4-28 48z" fill="${c}"/>`,
    palych: () => `<path d="M212 208q0-92 88-92t88 92z" fill="#b5702a"/><path d="M288 116h24v92h-24z" fill="#8f5520"/><path d="M200 208q100-24 200 0v14q-100-20-200 0z" fill="#c98238"/><path d="M256 314q44-24 88 0l4 12q-24-10-48-6q-24-4-48 6z" fill="#4a4038"/>`,
    zina: c => `<path d="M224 246q2-92 76-92t76 92q-22-60-76-62q-54 2-76 62z" fill="${c}"/><g fill="none" stroke="#2b2022" stroke-width="4"><circle cx="270" cy="253" r="25"/><circle cx="330" cy="253" r="25"/><path d="M295 251h10M245 249l-16-5M355 249l16-5"/></g>`
  };
  function person(id, o = {}) {
    const L = LOOK[id], t = o.tell;
    const mark = t === 'mirror' ? `<g transform="matrix(-1 0 0 1 600 0)">${MARK[id]}</g>` : MARK[id];
    const headUp = t === 'tall' ? -150 : 0;
    const mouth = t === 'smile'
      ? `<path d="M212 288q88 86 176 0q-6 78-88 82q-82-4-88-82z" fill="#1d0508"/><path d="M216 294q84 72 168 0l-6 20q-78 58-156 0z" fill="#ddd3b4"/><path d="M228 300v22M244 309v23M260 316v23M276 321v23M292 323v23M308 323v23M324 321v23M340 316v23M356 309v23M372 300v22" stroke="#594b36" stroke-width="2.5"/>`
      : `<path d="M276 324q24-9 48 0q-24 13-48 0z" fill="${L.lip}"/><path d="M274 324q26 4 52 0" stroke="#3f1f1b" stroke-width="2.5" fill="none"/>`;
    const n = t === 'fingers' ? 7 : 4;
    let fingers = '';
    for (let i = 0; i < n; i++) { const a = -26 + i * (52 / (n - 1)), w = n > 4 ? 11 : 15; fingers += `<rect x="${-w / 2}" y="-82" width="${w}" height="66" rx="${w / 2}" transform="rotate(${a})" fill="${L.skin}" stroke="#5c3b2c" stroke-width="1.6"/>`; }
    const hand = o.noHand ? '' : `<g transform="translate(${L.child ? 424 : 446} 480)"><path d="M-26 10h52l22 150h-90z" fill="${L.coat}"/>${fingers}<rect x="-52" y="-32" width="16" height="50" rx="8" transform="rotate(-38 -30 0)" fill="${L.skin}" stroke="#5c3b2c" stroke-width="1.6"/><ellipse cx="0" cy="-2" rx="30" ry="30" fill="${L.skin}"/><path d="M-18-2q18 12 34-4" stroke="#8a6250" stroke-width="2" fill="none"/></g>`;
    let snow = '';
    if (o.snow) {
      for (let i = 0; i < 46; i++) { const x = 176 + (i * 73) % 250, d = Math.abs(x - 300); snow += `<circle cx="${x}" cy="${(d < 62 ? 404 : 378 + d * .33) + (i * 37) % 22}" r="${3 + i % 4}"/>`; }
      snow = `<g fill="#eef4f7" opacity=".95">${snow}</g>`;
    }
    let headSnow = '';
    if (o.snow) { for (let i = 0; i < 24; i++) { const x = 238 + (i * 41) % 126; headSnow += `<circle cx="${x}" cy="${136 + Math.pow((x - 300) / 12, 2) + (i * 13) % 14}" r="${3 + i % 4}"/>`; } headSnow = `<g fill="#eef4f7" opacity=".95">${headSnow}</g>`; }
    const body = `<path d="M110 640q-8-206 98-240q54-14 92-14t92 14q106 34 98 240z" fill="${L.coat}"/><path d="M110 640q-8-206 98-240q54-14 92-14t92 14q106 34 98 240z" fill="url(#bodyShade)"/><path d="M300 420v220" stroke="#000" stroke-opacity=".35" stroke-width="4"/><path d="M236 394q64 58 128 0l16 24q-80 66-160 0z" fill="${id === 'zina' ? '#8d7b99' : id === 'marina' ? '#c9b68a' : '#000'}" ${id === 'zina' || id === 'marina' ? '' : 'fill-opacity=".3"'}/>`;
    const neck = `<path d="M270 ${330 + headUp}h60v${82 - headUp}q-30 22-60 0z" fill="${L.skin}"/><path d="M270 ${344 + headUp}h60v${26 - headUp}q-30 26-60 0z" fill="#000" opacity=".32"/>`;
    const head = `<g transform="translate(0 ${headUp})">${(BACKHAIR[id] || (() => ''))(L.hair)}
      <g fill="${L.skin}"><ellipse cx="226" cy="264" rx="13" ry="22"/><ellipse cx="374" cy="264" rx="13" ry="22"/></g>
      <path d="M226 236q0-86 74-86t74 86q2 68-30 104q-22 24-44 24t-44-24q-32-36-30-104z" fill="url(#skin)"/>
      <path d="M226 236q0-86 74-86t74 86q2 68-30 104q-22 24-44 24t-44-24q-32-36-30-104z" fill="url(#faceShade)"/>
      <g fill="#59302a" opacity=".28"><ellipse cx="270" cy="267" rx="21" ry="9"/><ellipse cx="330" cy="267" rx="21" ry="9"/></g>
      <path d="M301 250q-7 32-13 42q12 9 25 1" fill="none" stroke="#7d4f3e" stroke-width="3" stroke-linecap="round"/>
      <path d="M250 229q18-11 38-2M312 227q20-9 38 2" stroke="${id === 'matvey' ? '#a7a39b' : L.hair}" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${eyes(t === 'eyes', o.blink !== false && t !== 'noblink')}
      ${id === 'matvey' || id === 'palych' ? mouth + TOP[id](L.hair) : TOP[id](L.hair) + mouth}${t === 'smile' && (id === 'matvey' || id === 'palych') ? mouth : ''}${id === 'zina' ? '' : mark}${headSnow}</g>`;
    const g = `${neck}${body}${snow}${head}${id === 'zina' ? mark : ''}${hand}`;
    return { defs: `<radialGradient id="skin" gradientUnits="userSpaceOnUse" cx="290" cy="235" r="130"><stop offset="0" stop-color="${L.skin}"/><stop offset="1" stop-color="${L.skin}" stop-opacity="1"/></radialGradient><radialGradient id="faceShade" gradientUnits="userSpaceOnUse" cx="292" cy="225" r="140"><stop offset=".3" stop-color="#200f0a" stop-opacity="0"/><stop offset="1" stop-color="#200f0a" stop-opacity=".75"/></radialGradient><linearGradient id="bodyShade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>`,
      g: L.child ? `<g transform="translate(66 168) scale(.78)">${g}</g>` : g };
  }
  function peephole(v) {
    const p = person(v.who, v), child = LOOK[v.who].child;
    const up = v.tell === 'tall' ? -150 : 0;
    const shadow = v.tell === 'noshadow' ? '' : `<g class="shadow" fill="#04080a" opacity=".62" transform="${child ? 'translate(2 150) scale(.8)' : 'translate(-84 -22)'}"><ellipse cx="300" cy="${250 + up}" rx="88" ry="118"/><rect x="262" y="${300 + up}" width="76" height="${120 - up}"/><path d="M100 660q-8-226 108-260h184q116 34 108 260z"/></g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs>${p.defs}
      <radialGradient id="lamp" cx=".5" cy=".2" r=".9"><stop offset="0" stop-color="#b9b77e"/><stop offset=".5" stop-color="#6f7a5c"/><stop offset="1" stop-color="#1e2a26"/></radialGradient>
      <radialGradient id="vig" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity=".62"/><stop offset="1" stop-color="#000"/></radialGradient>
      <clipPath id="c"><circle cx="300" cy="300" r="298"/></clipPath></defs>
      <g clip-path="url(#c)"><rect width="600" height="600" fill="url(#lamp)"/>
      <path d="M0 330q300-60 600 0v300H0z" fill="#2c4a4a"/><path d="M0 330q300-60 600 0" stroke="#17302f" stroke-width="7" fill="none"/>
      <path d="M0 520q300-56 600 0v90H0z" fill="#23211e"/>
      <path d="M408 512q-8-220 6-352q62-10 118 8q24 170 10 360z" fill="#33231a" stroke="#150d09" stroke-width="7"/><path d="M430 300q-2-70 4-114q38-6 76 4q8 60 8 116zM430 330q0 90 2 160l88 8q4-90 0-164z" fill="#271a13"/><circle cx="426" cy="334" r="7" fill="#a98b4a"/>
      <g fill="none" stroke="#10191a" stroke-width="7"><path d="M20 250L180 400M46 268v130M84 304v130M122 340v130M160 376v110"/></g>
      <g fill="#171b1a"><path d="M0 470l60-8v26l50-4v26l50-3v100H0z"/></g>
      <ellipse cx="300" cy="24" rx="62" ry="16" fill="#fff6c4"/><ellipse cx="300" cy="24" rx="130" ry="50" fill="#fff6c4" opacity=".16"/>
      ${shadow}${p.g}<rect width="600" height="600" fill="#5a7030" opacity=".13"/></g><circle cx="300" cy="300" r="300" fill="url(#vig)"/></svg>`;
  }
  function mug(id) {
    const p = person(id, { noHand: true, blink: false });
    // Свои id градиентов, чтобы шесть фото на странице не перекрашивали друг друга.
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LOOK[id].child ? '160 240 280 280' : '150 105 300 320'}"><defs>${p.defs}</defs><rect width="600" height="640" fill="#8b9490"/>${p.g}</svg>`;
    return s.replace(/(id="|url\(#)(\w+)/g, `$1${id}_$2`);
  }
  function hall(inside) {
    const has = o => inside.includes(o);
    let wall = ''; for (let x = 20; x < 1200; x += 60) wall += `<path d="M${x} 0v600" stroke="#2c2520" stroke-width="16" opacity=".45"/>`;
    for (let x = 50; x < 1200; x += 60) for (let y = 40; y < 580; y += 90) wall += `<path d="M${x} ${y}q9 12 0 24q-9-12 0-24z" fill="#6b5640" opacity=".45"/>`;
    const coat = (x, c, cls = '') => `<g class="${cls}"><path d="M${x} 236q-14 4-26 24l-20 210h92l-20-210q-12-20-26-24z" fill="${c}"/><path d="M${x} 250v218M${x - 28} 290l-6 176M${x + 28} 290l6 176" stroke="#000" stroke-opacity=".4" stroke-width="4"/></g>`;
    const man = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><circle cy="-34" r="13"/><path d="M-20 26q0-44 20-44t20 44z"/></g>`;
    const boots = (x, c) => `<g fill="${c}"><path d="M${x} 610h26v34h22q8 14 2 20h-50zM${x + 58} 610h26v34h22q8 14 2 20h-50z"/></g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750"><defs>
      <radialGradient id="hl" cx=".5" cy=".3" r=".75"><stop offset="0" stop-color="#ffca70" stop-opacity=".25"/><stop offset=".5" stop-color="#1a0d05" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity=".93"/></radialGradient>
      <linearGradient id="dr" x1="0" x2="1"><stop offset="0" stop-color="#3d1f16"/><stop offset=".5" stop-color="#5d3122"/><stop offset="1" stop-color="#351a12"/></linearGradient></defs>
      <rect width="1200" height="600" fill="#46382b"/>${wall}<path d="M0 588h1200v162H0z" fill="#2a1b12"/><path d="M0 588h1200v14H0z" fill="#170e09"/><path d="M0 640h1200M0 690h1200M160 602l-60 148M400 602l-24 148M800 602l24 148M1040 602l60 148" stroke="#170e09" stroke-width="3"/>
      <path d="M420 640h360l60 90H360z" fill="#4d2222"/><path d="M432 650h336l46 70H386z" fill="none" stroke="#8a5b3a" stroke-width="4"/>
      <g data-o="closet" class="obj"><rect x="22" y="130" width="190" height="490" fill="#3a2517" stroke="#150c06" stroke-width="6"/>${has('closet')
        ? `<rect x="34" y="144" width="80" height="462" fill="#2e1c11"/><rect x="118" y="144" width="82" height="462" fill="#030202"/><path d="M152 144l50 -8v484l-50-14z" fill="#4b301e"/><g class="watch" fill="#e9e2b8"><circle cx="128" cy="286" r="4.5"/><circle cx="143" cy="286" r="4.5"/></g>`
        : `<rect x="34" y="144" width="80" height="462" fill="#2e1c11"/><rect x="120" y="144" width="80" height="462" fill="#2e1c11"/><circle cx="106" cy="380" r="5" fill="#a98b4a"/><circle cx="128" cy="380" r="5" fill="#a98b4a"/>`}</g>
      <g data-o="photo" class="obj"><rect x="250" y="190" width="150" height="116" fill="#1b110a" stroke="#8a6b3c" stroke-width="7"/><rect x="262" y="202" width="126" height="92" fill="#a39a80"/><path d="M262 262h126v32H262z" fill="#6d6b4c"/>${man(290, 268, 1, '#2c2a26')}${man(325, 268, 1.05, '#3b2b2b')}${man(354, 274, .7, '#2c2a26')}${has('photo') ? man(376, 262, 1.25, '#050404') + '<g fill="#fff"><circle cx="372" cy="219" r="2"/><circle cx="380" cy="219" r="2"/></g>' : ''}</g>
      <g data-o="mirror" class="obj"><ellipse cx="324" cy="440" rx="62" ry="92" fill="#1a2526" stroke="#8a6b3c" stroke-width="8"/><path d="M286 420l46-56M294 456l70-84" stroke="#6f8685" stroke-width="5" opacity=".35"/>${has('mirror') ? `<g fill="#050707"><ellipse cx="330" cy="418" rx="22" ry="30"/><path d="M288 512q4-62 42-62t40 58q-38 36-82 4z"/></g><g fill="#cfd6c0"><circle cx="322" cy="414" r="2.6"/><circle cx="338" cy="414" r="2.6"/></g>` : ''}</g>
      <g id="door" class="obj" data-door="1"><rect x="452" y="76" width="296" height="524" fill="#1b0f0a"/><g class="leaf"><rect x="470" y="94" width="260" height="506" fill="url(#dr)"/><g fill="none" stroke="#2a130c" stroke-width="5"><rect x="494" y="122" width="212" height="178"/><rect x="494" y="350" width="212" height="224"/></g><path d="M494 350l212 224M706 350L494 574" stroke="#2a130c" stroke-width="3"/>
        <circle cx="600" cy="214" r="24" fill="#a98b4a"/><circle cx="600" cy="214" r="15" fill="#080706"/><circle class="hole" cx="600" cy="214" r="9" fill="#e9dc93" opacity=".55"/><text x="600" y="276" text-anchor="middle" font-family="serif" font-size="30" fill="#c5a55c">46</text>
        <rect x="686" y="326" width="24" height="60" rx="5" fill="#8d7440"/><rect x="654" y="338" width="50" height="12" rx="6" fill="#c5a55c"/><path d="M484 324q26 24 54 2" stroke="#8a8272" stroke-width="5" stroke-dasharray="8 4" fill="none"/></g></g>
      <g data-o="rack" class="obj"><rect x="820" y="206" width="330" height="24" fill="#2e1c11"/><path d="M880 230v18M970 230v18M1070 230v18" stroke="#a98b4a" stroke-width="7"/>${coat(880, '#323a40')}${coat(970, '#544230')}${has('rack') ? coat(1070, '#0b0a0c', 'breath') : ''}</g>
      <g data-o="boots" class="obj"><rect x="810" y="590" width="340" height="86" fill="#000" opacity=".01"/><path d="M820 664h320" stroke="#120a06" stroke-width="10"/>${boots(840, '#6b5138')}${has('boots') ? '<ellipse cx="1060" cy="672" rx="86" ry="13" fill="#1f4152"/>' + boots(1000, '#2f4452') : ''}</g>
      <ellipse cx="600" cy="18" rx="60" ry="24" fill="#ffd98a"/><rect class="hl" width="1200" height="750" fill="url(#hl)" pointer-events="none"/></svg>`;
  }
  const api = { person, peephole, mug, hall };
  if (typeof module !== 'undefined') module.exports = api; else root.Art = api;
})(this);
