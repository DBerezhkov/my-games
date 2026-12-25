import '@fontsource-variable/onest'
import './style.css'
/** сколько концовок уже найдено: каждая игра хранит их в этом же браузере */
function progress() { for (const a of document.querySelectorAll<HTMLElement>('[data-ends]')) { let n = 0; try { const l = JSON.parse(localStorage.getItem(a.dataset.ends!) ?? '[]'); n = Array.isArray(l) ? l.length : 0 } catch { /* хранилище закрыто или запись битая */ } const all = Number(a.dataset.all), s = a.querySelector('small')!; s.dataset.was ??= s.textContent!; s.textContent = n ? `Концовок найдено: ${Math.min(n, all)} из ${all}` : s.dataset.was; s.classList.toggle('full', n >= all) } }
progress(); addEventListener('pageshow', progress)
