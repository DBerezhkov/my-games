// Комната диспетчера: окно, карта города, пульт. Чем больше потеряно бригад, тем ближе фигура за окном.
(function (root) {
  function room(s) {
    const { ADDR, SPOT } = s; let roads = '', dots = '', snow = '', keys = '';
    for (let i = 0; i < 60; i++) snow += `<circle cx="${70 + (i * 97) % 340}" cy="${60 + (i * 61) % 330}" r="${1 + i % 3}" />`;
    for (const a in ADDR) { const [, , x, y] = ADDR[a], on = !s.dead.includes(a) && !['Садовая 7', 'Речная 1', 'Юбилейная 8'].includes(a);
      if (on) dots += `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" fill="${ADDR[a][0] === 'Заречье' ? '#6b7f78' : '#ffc65e'}"/>`; else if (s.dead.includes(a)) dots += `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" fill="#0b0f0e"/>`; }
    if (s.addr) { const p = SPOT[s.addr] || ADDR[s.addr].slice(2); dots += `<circle class="ping" cx="${p[0]}" cy="${p[1]}" r="12" fill="none" stroke="#ff4a32" stroke-width="4"/>`; }
    for (let i = 0; i < 18; i++) keys += `<rect x="${560 + (i % 6) * 34}" y="${520 + Math.floor(i / 6) * 28}" width="24" height="17" rx="3" fill="${i % 7 === 3 ? '#8d3b2b' : '#3f4a46'}"/>`;
    const k = [0, .28, .55, 1.15, 1.9][s.lost], fy = [0, 330, 345, 390, 470][s.lost];
    const figure = s.lost ? `<g transform="translate(${[0, 300, 270, 245, 235][s.lost]} ${fy}) scale(${k})"><path d="M-46 130q-6-190 26-214q-12-14-12-44q0-42 32-42t32 42q0 30-12 44q32 24 26 214z" fill="#030405"/>${s.lost > 1 ? '<g fill="#e8eccb"><circle cx="-12" cy="-132" r="3.6"/><circle cx="12" cy="-132" r="3.6"/></g>' : ''}</g>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 640"><defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1420"/><stop offset="1" stop-color="#2c3c4a"/></linearGradient>
      <radialGradient id="desk" gradientUnits="userSpaceOnUse" cx="860" cy="470" r="620"><stop offset="0" stop-color="#ffb45a" stop-opacity=".3"/><stop offset=".55" stop-color="#140b06" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>
      <radialGradient id="lampg"><stop offset="0" stop-color="#ffe6a6" stop-opacity=".9"/><stop offset="1" stop-color="#ffe6a6" stop-opacity="0"/></radialGradient><clipPath id="win"><rect x="66" y="56" width="350" height="346"/></clipPath></defs>
      <rect width="1200" height="640" fill="#2d3b38"/><path d="M0 330h1200v310H0z" fill="#22302e"/><path d="M0 330h1200" stroke="#141d1c" stroke-width="6"/>
      <g transform="translate(520 40) scale(1.42)"><rect x="-8" y="-8" width="436" height="266" fill="#4a3a28"/><rect width="420" height="250" fill="#26352f"/>
        <path d="M225 0q30 60 6 120t30 60q90 10 160-20v18q-80 32-168 20q-52-14-38-76t-10-122z" fill="#1b3f52"/>
        <g stroke="#53665b" stroke-width="3" fill="none"><path d="M20 70L200 85M30 108L190 120M90 40L100 240M160 60L175 235M40 218L400 212M280 70L390 90M290 40L300 210M350 90L355 212"/></g>
        <g fill="#a7bcae" font-family="sans-serif" font-size="13"><text x="12" y="22">Старый город</text><text x="282" y="26">Заречье</text><text x="12" y="188">Новостройки</text></g>${dots}</g>
      <path d="M0 470h1200v170H0z" fill="#3b2819"/><path d="M0 470h1200v12H0z" fill="#604228"/>
      <path d="M520 640l20-138h250l20 138z" fill="#1f2725" stroke="#0c100f" stroke-width="4"/>${keys}<circle class="${s.addr ? 'ping' : ''}" cx="776" cy="528" r="10" fill="${s.addr ? '#ff4a32' : '#4a1d17'}"/>
      <g transform="translate(300 500)"><path d="M0 100q6-64 40-70h100q34 6 40 70z" fill="#7a2018"/><circle cx="90" cy="66" r="27" fill="#d8cdb4"/><circle cx="90" cy="66" r="11" fill="#7a2018"/><path d="M-10 30q-4-34 34-34h132q38 0 34 34q-30 10-44-10H34Q20 40-10 30z" fill="#942a20" ${s.addr ? 'transform="translate(-14 -30) rotate(-9)"' : ''}/></g>
      <g transform="translate(1010 330)"><path d="M0 250h90M45 250V120L-30 50" stroke="#a98b4a" stroke-width="10" fill="none"/><path d="M-70 70l50-60 50 50z" fill="#2c6a4e"/><circle cx="-30" cy="80" r="120" fill="url(#lampg)" opacity=".6"/></g>
      <g transform="translate(880 540)"><rect width="100" height="70" fill="#d5c9a6" transform="rotate(-6)"/><path d="M12 12l70-7M13 26l60-6M15 40l66-7" stroke="#6a604a" stroke-width="3"/></g>
      <rect width="1200" height="640" fill="url(#desk)" pointer-events="none"/>
      <g clip-path="url(#win)"><rect x="66" y="56" width="350" height="346" fill="url(#sky)"/><path d="M66 260h60v-50h70v50h40v-80h80v80h100v150H66z" fill="#0c131b"/><path d="M66 330q170-24 350 0v80H66z" fill="#8a9aa3"/>
        <path d="M352 340V150h-36" stroke="#07090c" stroke-width="6" fill="none"/><circle cx="312" cy="156" r="70" fill="url(#lampg)"/><circle cx="312" cy="156" r="7" fill="#fff3c8"/>${figure}<g class="snow" fill="#eaf1f4" opacity=".85">${snow}</g></g>
      <g fill="none" stroke="#51402d" stroke-width="14"><rect x="62" y="52" width="358" height="354"/><path d="M241 52v354M62 180h358" stroke-width="9"/></g><rect x="46" y="402" width="390" height="18" fill="#65513a"/></svg>`;
  }
  const api = { room };
  if (typeof module !== 'undefined') module.exports = api; else root.Art = api;
})(this);
