// KokoDocs iOS: the interface is packed inside the app (so it opens with no connection); everything the page asks of the server
// (/api, /ws, uploaded pictures) is sent to the real server instead of the app's own address.
(function () {
  if (window.__kokoShim) return; window.__kokoShim = true
  var SERVER = 'https://docs.kokodev.cc', HOST = 'docs.kokodev.cc'
  window.kokoIOS = true
  // the app has no marketing page: signed out, it opens on sign-in
  try { if (location.pathname === '/' && !localStorage.getItem('koko.token')) history.replaceState(null, '', '/login') } catch (e) {}
  // draw under the notch / home bar and pad the page by the safe areas, so there are no white strips
  document.addEventListener('DOMContentLoaded', function () {
    var m = document.querySelector('meta[name=viewport]'); if (m) m.content = m.content.replace(/,?\s*viewport-fit=\w+/, '') + ', viewport-fit=cover'
    var st = document.createElement('style')
    st.textContent = 'html{background:var(--bg,#fff)}#root{box-sizing:border-box;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}html.kb-open #root{padding-bottom:0}html.kb-open .editor-shell{height:calc(var(--vv-h) - env(safe-area-inset-top))!important}html.kb-open .voice-fab{bottom:calc(var(--kb,0px) + 76px)!important}html.kb-open .size-pill,html.kb-open .zoom-pill{display:none!important}html.kb-open .size-pill{bottom:calc(var(--kb,0px) + 76px)!important}html.kb-open.has-voice-fab .zoom-pill{bottom:calc(var(--kb,0px) + 130px)!important}html.kb-open .voice-pill{bottom:calc(var(--kb,0px) + 76px)!important}html.kb-open .toolbar>.tb-group.kb-hide{position:sticky;left:0;z-index:5;background:var(--surface);border-radius:999px;box-shadow:8px 0 10px -6px rgba(0,0,0,.25)}'
    document.head.appendChild(st)
  })
  var own = function (u) { return typeof u === 'string' && /^\/(api|ws)\//.test(u) }
  var fix = function (u) { return own(u) ? SERVER + u : u }
  var fixUrl = function (u) {
    try { var x = new URL(String(u), location.href); if (x.origin === location.origin && /^\/(api|ws)\//.test(x.pathname)) return SERVER + x.pathname + x.search + x.hash } catch (e) {}
    return u
  }
  var f = window.fetch
  window.fetch = function (i, init) {
    if (typeof i === 'string') i = fixUrl(i)
    else if (i && i.url) { var n = fixUrl(i.url); if (n !== i.url) i = new Request(n, i) }
    return f.call(this, i, init)
  }
  var xo = XMLHttpRequest.prototype.open
  XMLHttpRequest.prototype.open = function (m, u) { arguments[1] = fixUrl(u); return xo.apply(this, arguments) }
  var WS = window.WebSocket
  window.WebSocket = function (u, p) {
    try { var x = new URL(String(u), location.href); if (x.host === location.host || x.hostname === location.hostname) u = 'wss://' + HOST + x.pathname + x.search } catch (e) {}
    return p === undefined ? new WS(u) : new WS(u, p)
  }
  window.WebSocket.prototype = WS.prototype
  ;['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED'].forEach(function (k) { window.WebSocket[k] = WS[k] })
  // pictures, audio, links that point at the server
  var sa = Element.prototype.setAttribute
  Element.prototype.setAttribute = function (k, v) { if ((k === 'src' || k === 'poster' || k === 'data') && own(v)) v = SERVER + v; return sa.call(this, k, v) }
  ;[[HTMLImageElement, 'src'], [HTMLMediaElement, 'src'], [HTMLSourceElement, 'src'], [HTMLIFrameElement, 'src']].forEach(function (p) {
    var d = Object.getOwnPropertyDescriptor(p[0].prototype, p[1]); if (!d || !d.set) return
    Object.defineProperty(p[0].prototype, p[1], { get: d.get, set: function (v) { d.set.call(this, fix(v)) }, configurable: true })
  })
  // pictures that arrive inside HTML text
  var mo = new MutationObserver(function (list) {
    list.forEach(function (m) { m.addedNodes.forEach(function (n) {
      if (n.nodeType !== 1) return
      var all = n.matches && n.matches('[src]') ? [n] : []; if (n.querySelectorAll) all = all.concat([].slice.call(n.querySelectorAll('[src]')))
      all.forEach(function (e) { var s = e.getAttribute('src'); if (own(s)) e.setAttribute('src', s) })
    }) })
  })
  mo.observe(document, { childList: true, subtree: true })
})()
