import '@fontsource-variable/onest'
import './style.css'
/** сколько концовок уже найдено: каждая игра хранит их в этом же браузере */
function progress() { for (const a of document.querySelectorAll<HTMLElement>('[data-ends]')) { let n = 0; try { const l = JSON.parse(localStorage.getItem(a.dataset.ends!) ?? '[]'); n = Array.isArray(l) ? l.length : 0 } catch { /* хранилище закрыто или запись битая */ } const all = Number(a.dataset.all), s = a.querySelector('small')!; s.dataset.was ??= s.textContent!; s.textContent = n ? `Концовок найдено: ${Math.min(n, all)} из ${all}` : s.dataset.was; s.classList.toggle('full', n >= all) } }
progress(); addEventListener('pageshow', progress)
/** Перенос на другое устройство. Кто открыл ссылку, играет дальше как этот игрок, поэтому она личная. Без базы кнопки нет */
const igry = (window as { igry?: { forget(): void } }).igry, foot = document.getElementById('move')!, say = foot.querySelector('output')!
if (igry) {
  foot.hidden = false; const id = location.hash.match(/^#igrok=([\w-]{32})$/)?.[1]
  if (id) { history.replaceState(null, '', '/'); void fetch('/api/player', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) }).then(r => { if (!r.ok) throw r.status; igry.forget(); location.reload() }).catch(() => { say.textContent = 'Ссылка не сработала. Скопируйте её ещё раз на том устройстве, где играли.'; foot.scrollIntoView() }) }
  foot.querySelector('button')!.onclick = async () => { try { const r = await fetch('/api/player'); if (!r.ok) throw r.status; const url = `${location.origin}/#igrok=${(await r.json()).id}`; try { await navigator.clipboard.writeText(url); say.textContent = 'Скопировано. Никому не отправляйте: по ней играют за вас.' } catch { say.textContent = url } } catch { say.textContent = 'Не получилось, попробуйте позже.' } }
}
