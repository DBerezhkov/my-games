// Идёт первым в каждой странице. Сверяет сохранения браузера с базой до запуска игры, потом отправляет изменения
(function (D) {
  var L, W = window, META = 'igry-sync', re = new RegExp(D.keys), later = W.setTimeout.bind(W), dirty = {}, timer = 0, meta;
  try { L = W.localStorage; meta = JSON.parse(L.getItem(META) || '{}') || {}; } catch (e) { if (!L) return; meta = {}; }
  var P = Storage.prototype, set0 = P.setItem, del0 = P.removeItem;
  var put = function (k, v) { try { v === null ? del0.call(L, k) : set0.call(L, k, v); } catch (e) { /* хранилище полно */ } };
  var hash = function (s) { if (s === null) return 0; var a = 5381, b = 52711; for (var i = 0; i < s.length; i++) { a = a * 33 ^ s.charCodeAt(i); b = b * 31 ^ s.charCodeAt(i); } return (a >>> 0) + '.' + (b >>> 0) + '.' + s.length; };
  var list = function (s) { try { var l = JSON.parse(s); return Array.isArray(l) && l.every(function (x) { return typeof x === 'string'; }) ? l : null; } catch (e) { return null; } };
  var keys = Object.keys(D.values); for (var i = 0; i < L.length; i++) { var n = L.key(i); if (re.test(n) && keys.indexOf(n) < 0) keys.push(n); }
  keys.forEach(function (k) {
    var mine = L.getItem(k), s = D.values[k], m = meta[k], changed = m ? hash(mine) !== m[1] : mine !== null;
    if (!s) { if (mine !== null) dirty[k] = 1; return; }
    if (mine !== s.v) {
      if (changed && m && m[0] === s.t) { dirty[k] = 1; return; } // новее здесь
      if (changed) { // менялось и тут, и там: найденные концовки складываем, в остальном верим базе, а здешнее откладываем
        var a = list(mine), b = list(s.v);
        if (a && b) { put(k, JSON.stringify(b.concat(a.filter(function (x) { return b.indexOf(x) < 0; })))); dirty[k] = 1; return; }
        if (mine !== null) put('staroe:' + k, mine);
      }
      put(k, s.v);
    }
    meta[k] = [s.t, hash(s.v)];
  });
  put(META, JSON.stringify(meta));
  function send() {
    timer = 0; var v = {}, l = Object.keys(dirty); if (!l.length) return; l.forEach(function (k) { v[k] = L.getItem(k); }); dirty = {};
    var body = JSON.stringify({ values: v }), back = function () { l.forEach(function (k) { dirty[k] = 1; }); };
    W.fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: body.length < 20000 }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (r) { try { meta = JSON.parse(L.getItem(META) || '{}') || {}; } catch (e) { meta = {}; } l.forEach(function (k) { meta[k] = [r.t, hash(v[k])]; }); put(META, JSON.stringify(meta)); }).catch(back); // не ушло: уйдёт со следующим сохранением или при следующем входе
  }
  var touch = function (k) { if (!re.test(k)) return; dirty[k] = 1; if (!timer) timer = later(send, 800); };
  P.setItem = function (k, v) { set0.call(this, k, v); if (this === L) touch(String(k)); };
  P.removeItem = function (k) { del0.call(this, k); if (this === L) touch(String(k)); };
  W.addEventListener('pagehide', send); document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') send(); });
  W.igry = { forget: function () { meta = {}; put(META, null); } };
  if (Object.keys(dirty).length) timer = later(send, 300);
})(/*data*/);
