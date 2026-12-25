// Маленький поддельный браузер для проверки интерфейсов на node: страница, события, часы, звук.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const VOID = new Set(['br', 'meta', 'input', 'img', 'link', 'hr']), RAW = new Set(['style', 'script']);
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

function makeDom() {
  let onMutate = () => {}; const doc = {};
  class Text { constructor(t) { this.data = t; } get textContent() { return this.data; } get outerHTML() { return this.data; } }
  class El {
    constructor(tag) { this.tagName = tag.toUpperCase(); this.a = {}; this.childNodes = []; this.parentElement = null; this.style = {}; this.scrollTop = 0; this.l = {}; }
    get scrollHeight() { return 100; } get offsetWidth() { return 100; }
    get children() { return this.childNodes.filter(n => n instanceof El); } get firstElementChild() { return this.children[0] || null; }
    get id() { return this.a.id || ''; } set id(v) { this.a.id = v; } get className() { return this.a.class || ''; } set className(v) { this.a.class = v; }
    get hidden() { return 'hidden' in this.a; } set hidden(v) { if (!!v === this.hidden) return; if (v) this.a.hidden = ''; else delete this.a.hidden; onMutate(); }
    get disabled() { return 'disabled' in this.a; } set disabled(v) { if (!!v === this.disabled) return; if (v) this.a.disabled = ''; else delete this.a.disabled; onMutate(); }
    get value() { return this.a.value; } set value(v) { this.a.value = String(v); }
    get dataset() { const a = this.a, n = k => 'data-' + k.replace(/[A-Z]/g, c => '-' + c.toLowerCase()); return new Proxy({}, { get: (_, k) => a[n(k)], set: (_, k, v) => { a[n(k)] = String(v); return true; } }); }
    get classList() { const e = this, get = () => new Set(e.className.split(/\s+/).filter(Boolean)), put = s => { e.className = [...s].join(' '); };
      return { contains: c => get().has(c), add: c => put(get().add(c)), remove: c => { const s = get(); s.delete(c); put(s); }, toggle: (c, f) => { const s = get(), on = f === undefined ? !s.has(c) : !!f; if (on) s.add(c); else s.delete(c); put(s); return on; } }; }
    getAttribute(k) { return k in this.a ? this.a[k] : null; } setAttribute(k, v) { this.a[k] = String(v); if (k === 'hidden' || k === 'disabled') onMutate(); } removeAttribute(k) { delete this.a[k]; }
    get textContent() { return this.childNodes.map(n => n.textContent).join(''); }
    set textContent(v) { this.childNodes.forEach(n => { n.parentElement = null; }); this.childNodes = v === '' ? [] : [new Text(String(v))]; onMutate(); }
    get outerHTML() { const t = this.tagName.toLowerCase(); return `<${t}${Object.entries(this.a).map(([k, v]) => ` ${k}="${v}"`).join('')}>${VOID.has(t) ? '' : this.innerHTML + `</${t}>`}`; }
    get innerHTML() { return this.childNodes.map(n => n.outerHTML).join(''); }
    set innerHTML(h) {
      h = String(h); if (/undefined|NaN|\[object/.test(h)) throw Error('Мусор в разметке: ' + h.match(/.{0,80}(undefined|NaN|\[object).{0,40}/s)[0]);
      if (/[\u2013\u2014]/.test(h)) throw Error('Длинное тире в разметке');
      this.childNodes.forEach(n => { n.parentElement = null; }); this.childNodes = []; parse(h, this); onMutate();
    }
    append(...n) { n.forEach(x => { if (typeof x === 'string') x = new Text(x); else x.parentElement = this; this.childNodes.push(x); }); onMutate(); }
    insertAdjacentElement(w, n) { const p = this.parentElement; p.childNodes.splice(p.childNodes.indexOf(this) + 1, 0, n); n.parentElement = p; onMutate(); }
    contains(n) { for (; n; n = n.parentElement) if (n === this) return true; return false; }
    all(out = []) { this.children.forEach(c => { out.push(c); c.all(out); }); return out; }
    matches(sel) { const c = SEL[sel] || (SEL[sel] = sel.split(',').map(s => s.trim().split(/\s+/).map(comp))); return c.some(s => one(this, s)); }
    closest(sel) { for (let e = this; e; e = e.parentElement) if (e.matches(sel)) return e; return null; }
    querySelectorAll(sel) { return this.all().filter(e => e.matches(sel)); } querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
    addEventListener(t, f) { (this.l[t] = this.l[t] || []).push(f); }
    dispatchEvent(ev) { ev.target = this; for (let e = this; e; e = e.parentElement) { if (e['on' + ev.type]) e['on' + ev.type](ev); (e.l[ev.type] || []).forEach(f => f(ev)); if (ev.stop) break; } return true; }
    click() { if (this.disabled) return; this.dispatchEvent({ type: 'click', stopPropagation() { this.stop = 1; }, preventDefault() {} }); }
    focus() { doc.activeElement = this; }
  }
  const SEL = {};
  const comp = s => { const parts = s.match(/^[a-z][\w-]*|[#.][\w-]+|\[[^\]]+\]/gi); if (!parts || parts.join('') !== s) throw Error('Селектор: ' + s);
    return parts.map(p => { if (p[0] === '#') { const v = p.slice(1); return e => e.a.id === v; } if (p[0] === '.') { const v = p.slice(1); return e => !!e.a.class && e.a.class.split(' ').includes(v); }
      if (p[0] === '[') { const m = p.match(/^\[([\w-]+)(?:="?([^"\]]*)"?)?\]$/); return e => m[2] === undefined ? m[1] in e.a : e.a[m[1]] === m[2]; } const v = p.toUpperCase(); return e => e.tagName === v; }); };
  const simple = (e, fs) => fs.every(f => f(e));
  const one = (e, chain) => { if (!simple(e, chain[chain.length - 1])) return false; let k = chain.length - 2, p = e.parentElement; while (k >= 0 && p) { if (simple(p, chain[k])) k--; p = p.parentElement; } return k < 0; };
  function parse(h, root) {
    let cur = root; const re = /<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<\/([\w-]+)\s*>|<([\w-]+)((?:\s+[\w:-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+)|</g; let m;
    while ((m = re.exec(h))) {
      if (m[1]) { let e = cur; while (e && e !== root && e.tagName !== m[1].toUpperCase()) e = e.parentElement; if (!e || e === root) throw Error('Лишний закрывающий тег ' + m[1]); if (e !== cur && !['P', 'LI'].includes(cur.tagName)) throw Error(`Не закрыт <${cur.tagName}> перед </${m[1]}>`); cur = e.parentElement; }
      else if (m[2]) { const e = new El(m[2]); for (const x of m[3].matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) e.a[x[1]] = unesc(x[2] ?? x[3] ?? x[4] ?? ''); e.parentElement = cur; cur.childNodes.push(e);
        if (m[2] === 'body') doc.body = e; if (m[2] === 'head') doc.head = e; if (m[2] === 'html') doc.documentElement = e;
        if (RAW.has(m[2])) { const end = h.indexOf('</' + m[2], re.lastIndex); e.childNodes.push(new Text(h.slice(re.lastIndex, end))); re.lastIndex = h.indexOf('>', end) + 1; }
        else if (!m[4] && !VOID.has(m[2])) cur = e; }
      else if (m[5]) cur.childNodes.push(new Text(unesc(m[5])));
    }
    return root;
  }
  const find = (e, id) => { for (const c of e.childNodes) if (c.a) { if (c.a.id === id) return c; const r = find(c, id); if (r) return r; } return null; };
  const root = new El('document'); Object.assign(doc, { root, l: {}, hidden: false, createElement: t => new El(t), getElementById: id => find(root, id), querySelector: s => root.querySelector(s), querySelectorAll: s => root.querySelectorAll(s),
    contains: n => root.contains(n), addEventListener(t, f) { (doc.l[t] = doc.l[t] || []).push(f); }, fire(t, ev = {}) { ev.type = t; ev.preventDefault = ev.preventDefault || (() => { ev.prevented = 1; }); (doc.l[t] || []).forEach(f => f(ev)); return ev; } });
  return { doc, parse, setMutate: f => { onMutate = f; } };
}

// Звук: узлы ничего не играют, но ругаются на значения, на которых сломался бы настоящий браузер.
function audioClass(clock) {
  const num = (v, what) => { if (!Number.isFinite(v)) throw Error('Звук: плохое число ' + what); return v; };
  const param = () => ({ _v: 0, get value() { return this._v; }, set value(v) { this._v = num(v, 'value'); }, setValueAtTime(v, t) { num(v, 'v'); if (num(t, 't') < 0) throw Error('Звук: t<0'); }, linearRampToValueAtTime(v, t) { num(v, 'v'); num(t, 't'); this._v = v; }, exponentialRampToValueAtTime(v, t) { if (!(num(v, 'v') > 0)) throw Error('Звук: экспонента к нулю'); num(t, 't'); }, cancelScheduledValues() {}, setTargetAtTime() {} });
  const node = () => ({ gain: param(), frequency: param(), Q: param(), detune: param(), threshold: param(), ratio: param(), attack: param(), pan: param(), connect(n) { if (!n) throw Error('Звук: connect в пустоту'); return n; }, disconnect() {}, start(t) { if (t !== undefined) num(t, 'start'); this.on = 1; }, stop(t) { if (t !== undefined) num(t, 'stop'); } });
  return class { constructor() { this.t0 = clock.now; this.sampleRate = 100; this.state = 'running'; } get currentTime() { return (clock.now - this.t0) / 1000; } get destination() { return this.d || (this.d = node()); }
    createGain() { return node(); } createOscillator() { return node(); } createBiquadFilter() { return node(); } createBufferSource() { return node(); } createDynamicsCompressor() { return node(); } createStereoPanner() { return node(); }
    createBuffer(c, n) { return { getChannelData: () => new Float32Array(Math.ceil(num(n, 'buffer'))) }; } suspend() { this.state = 'suspended'; } resume() { this.state = 'running'; } };
}

// Открывает игру: dir - папка, seed - зерно случайности. Время идёт только через page.run(мс).
function open(dir, seed = 1, storage = {}) {
  const base = path.join(__dirname, '..', dir), clock = { now: 1e6 }, { doc, parse, setMutate } = makeDom();
  let tasks = [], n = 0; const add = (f, ms, rep) => { tasks.push({ id: ++n, at: clock.now + Math.max(0, ms || 0), f, rep }); return n; }, del = id => { tasks = tasks.filter(t => t.id !== id); };
  const Audio = audioClass(clock), win = { document: doc, console, localStorage: { getItem: k => k in storage ? storage[k] : null, setItem: (k, v) => { storage[k] = String(v); } }, location: { href: '' },
    setInterval: (f, ms) => add(f, ms, Math.max(1, ms)), setTimeout: (f, ms) => add(f, ms), clearInterval: del, clearTimeout: del, AudioContext: Audio, matchMedia: () => ({ matches: false }), addEventListener() {},
    MouseEvent: class { constructor(type) { this.type = type; } preventDefault() {} stopPropagation() { this.stop = 1; } }, MutationObserver: class { constructor(f) { this.f = f; } observe() { setMutate(() => this.f()); } } };
  win.window = win; vm.createContext(win); win.__clock = clock;
  vm.runInContext(`Date.now=()=>__clock.now;{let s=${seed * 7919 + 13};Math.random=()=>(s=(s*16807)%2147483647)/2147483647;}`, win);
  parse(fs.readFileSync(path.join(base, 'index.html'), 'utf8'), doc.root); doc.activeElement = doc.body;
  doc.querySelectorAll('script').forEach(s => { doc.currentScript = s; const src = s.getAttribute('src'); vm.runInContext(src ? fs.readFileSync(path.join(base, src), 'utf8') : s.textContent, win, { filename: src ? path.join(dir, src) : dir + ':inline' }); });
  doc.fire('DOMContentLoaded');
  const page = { win, now: () => vm.runInContext('Date.now()', win), doc, clock, storage, $: id => doc.getElementById(id),
    run(ms) { const end = clock.now + ms; for (;;) { const t = tasks.filter(x => x.at <= end).sort((a, b) => a.at - b.at || a.id - b.id)[0]; if (!t) break; clock.now = Math.max(clock.now, t.at); if (t.rep) t.at += t.rep; else del(t.id); t.f(); } clock.now = end; },
    vis(e) { for (; e && e !== doc.body; e = e.parentElement) if (e.hidden) return false; return !!e; },
    key(k, o = {}) { const code = /^[a-z]$/i.test(k) ? 'Key' + k.toUpperCase() : k; return doc.fire('keydown', { key: k, code, ...o }); } };
  return page;
}
module.exports = { open };
