/** Настройки игрока, живут только в этом браузере. */
export type Quality = 'low' | 'medium' | 'high'
export const KEYS = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', run: 'ShiftLeft', sneak: 'KeyC', act: 'KeyE', torch: 'KeyF', skill: 'KeyQ', drop: 'KeyG', jump: 'Space', wheel: 'KeyR', map: 'Tab', slot1: 'Digit1', slot2: 'Digit2' }
export type KeyName = keyof typeof KEYS
const base = { lang: 'ru' as 'ru' | 'en', music: 0.6, sfx: 0.9, env: 0.7, sense: 1, quality: 'high' as Quality, text: 1, flash: false, subs: true, keys: { ...KEYS }, name: '', taught: false, taughtMon: false }
export type Settings = typeof base
const NAME = 'the-fifth.settings'
const load = (): Settings => { try { const v = JSON.parse(localStorage.getItem(NAME) ?? '{}'); return { ...base, ...v, keys: { ...KEYS, ...v.keys } } } catch { return { ...base } } }
export const S: Settings = load(), listeners = new Set<() => void>()
export const save = () => { try { localStorage.setItem(NAME, JSON.stringify(S)) } catch { /* хранилище закрыто: настройки до конца вкладки */ } listeners.forEach(f => f()) }
