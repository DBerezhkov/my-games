// Графика из картинок PixelLab (img/). Приметы чужих: варианты картинок и преобразования.
(function (root) {
  const img = (f, x, y, w, h, extra = '') => `<image href="img/${f}.png" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" style="image-rendering:pixelated" ${extra}/>`;
  // Веки для моргания: x левого и правого глаза, y, ширина, высота, цвет кожи.
  const LIDS = { marina: [83, 107, 82, 9, 5, '#a99772'], matvey: [84, 106, 71, 9, 5, '#9a9878'], lyokha: [80, 108, 75, 9, 5, '#475543'],
    olya: [81, 109, 89, 13, 9, '#a8b06d'], palych: [78, 106, 73, 9, 5, '#8f8068'], zina: [79, 105, 96, 13, 7, '#1a1815'] };
  function lids(id) {
    const [a, b, y, w, h, c] = LIDS[id];
    return `<g class="lids" opacity="0">${[a, b].map(x => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="${c}"/><rect x="${x - w / 2}" y="${y + h / 2 - 1}" width="${w}" height="1" fill="#1e140f"/>`).join('')}</g>`;
  }
  function person(id, o = {}) {
    const t = o.tell, face = t === 'eyes' || t === 'smile' ? `${id}_${t}` : id;
    const blink = o.blink !== false && t !== 'noblink' && face === id;
    let g = img(face, 0, 0, 192, 192) + (blink ? lids(id) : '') + (o.snow ? img(id + '_snow', 0, 0, 192, 192) : '');
    if (t === 'mirror') g = `<g transform="matrix(-1 0 0 1 192 0)">${g}</g>`;
    return g;
  }
  function peephole(v) {
    const child = v.who === 'olya', k = child ? 1.75 : 2.25, x = 300 - 96 * k, y = 600 - 192 * k;
    const stretch = v.tell === 'tall' ? ` transform="translate(0 600) scale(1 1.7) translate(0 -600)"` : '';
    const body = `<g transform="translate(${x} ${y}) scale(${k})">${person(v.who, v)}</g>`;
    const shadow = v.tell === 'noshadow' ? '' : `<g filter="url(#sh)" opacity=".6" transform="translate(-70 -26)"><g transform="translate(${x} ${y}) scale(${k * 1.08})">${img(v.who, 0, 0, 192, 192)}</g></g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs>
      <filter id="sh"><feColorMatrix values="0 0 0 0 0.02  0 0 0 0 0.03  0 0 0 0 0.02  0 0 0 1 0"/></filter>
      <radialGradient id="vig" cx=".5" cy=".5" r=".5"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity=".7"/><stop offset="1" stop-color="#000"/></radialGradient>
      <clipPath id="c"><circle cx="300" cy="300" r="298"/></clipPath></defs>
      <g clip-path="url(#c)">${img('landing', 0, 0, 600, 600)}${shadow}<g${stretch}>${body}</g>${img(v.tell === 'fingers' ? 'hand7' : 'hand', child ? 380 : 410, child ? 380 : 330, 160, 213)}</g>
      <circle cx="300" cy="300" r="300" fill="url(#vig)"/></svg>`;
  }
  function mug(id) { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 0 152 150">${img(id, 0, 0, 192, 192)}</svg>`; }
  function hall(inside) {
    const has = o => inside.includes(o);
    const obj = (o, f, x, y, w, h) => `<g data-o="${o}" class="obj">${img(f, x, y, w, h)}</g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750"><defs><radialGradient id="hl" cx=".5" cy=".3" r=".8"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".8"/></radialGradient></defs>
      <g class="shake">${img('hall', 0, 0, 1200, 750)}<rect id="door" class="obj" data-door="1" x="470" y="140" width="270" height="500" fill="#000" opacity="0"/>
      ${obj('photo', has('photo') ? 'photo4' : 'photo', 262, 120, 192, 160)}${obj('mirror', has('mirror') ? 'mirror_fig' : 'mirror', 756, 150, 144, 192)}
      ${obj('closet', has('closet') ? 'closet_open' : 'closet', 24, 160, 224, 512)}${has('closet') ? '<g class="watch" pointer-events="none"><rect x="128" y="230" width="10" height="380" fill="#020101"/><rect x="128" y="330" width="4" height="4" fill="#e9e2b8"/><rect x="134" y="330" width="4" height="4" fill="#e9e2b8"/></g>' : ''}${obj('rack', has('rack') ? 'rack3' : 'rack', 896, 120, 288, 288)}
      ${obj('boots', has('boots') ? 'boots2' : 'boots', 880, 600, 256, 128)}</g><rect width="1200" height="750" fill="url(#hl)" pointer-events="none"/></svg>`;
  }
  const api = { person, peephole, mug, hall };
  if (typeof module !== 'undefined') module.exports = api; else root.Art = api;
})(this);
