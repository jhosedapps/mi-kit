// Fondo de la app: claro (por defecto), oscuro o automático (como el celular).
// La elección se guarda en el dispositivo y vale para todas las apps de mi-kit.app.
(function () {
  var CLAVE = "mk_tema", OPC = ["claro", "oscuro", "auto"];
  var RE = /\(\s*prefers-color-scheme\s*:\s*(dark|light)\s*\)/g;
  var sistema = window.matchMedia("(prefers-color-scheme: dark)");
  var reglas = new Map(), sel = null;

  function leer() {
    var v = null;
    try { var m = document.cookie.match(/(?:^|; )mk_tema=(\w+)/); if (m) v = m[1]; } catch (e) {}
    if (!v) { try { v = localStorage.getItem(CLAVE); } catch (e) {} }
    return OPC.indexOf(v) >= 0 ? v : "claro";
  }
  function guardar(v) {
    try { localStorage.setItem(CLAVE, v); } catch (e) {}
    try {
      var d = /(^|\.)mi-kit\.app$/.test(location.hostname) ? "; domain=.mi-kit.app" : "";
      document.cookie = CLAVE + "=" + v + d + "; path=/; max-age=31536000; SameSite=Lax";
    } catch (e) {}
  }
  // Cambia las reglas @media (prefers-color-scheme) según la elección.
  function recorrer(lista, v) {
    for (var i = 0; i < lista.length; i++) {
      var r = lista[i];
      if (r.media && r.cssRules) {
        if (!reglas.has(r)) reglas.set(r, r.media.mediaText);
        var original = reglas.get(r);
        var nuevo = v === "auto" ? original : original.replace(RE, function (_, c) {
          return (c === "dark") === (v === "oscuro") ? "(min-width: 0px)" : "(max-width: 0px)";
        });
        if (r.media.mediaText !== nuevo) r.media.mediaText = nuevo;
      }
      if (r.cssRules) recorrer(r.cssRules, v);
    }
  }
  function aplicar() {
    var v = leer();
    for (var i = 0; i < document.styleSheets.length; i++) {
      try { recorrer(document.styleSheets[i].cssRules, v); } catch (e) {}
    }
    var oscuro = v === "oscuro" || (v === "auto" && sistema.matches);
    document.documentElement.style.colorScheme = oscuro ? "dark" : "light";
    if (sel) sel.value = v;
  }
  function boton() {
    if (document.getElementById("mkTema")) return;
    var caja = document.createElement("label");
    caja.id = "mkTema";
    caja.style.cssText = "display:inline-flex;align-items:center;gap:6px;font-size:13px;line-height:1.2;color:inherit;margin:0;font-weight:400;width:auto";
    caja.appendChild(document.createTextNode("Fondo"));
    sel = document.createElement("select");
    sel.style.cssText = "font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:999px;padding:5px 8px;width:auto;margin:0;min-height:0";
    [["claro", "Claro"], ["oscuro", "Oscuro"], ["auto", "Automático"]].forEach(function (o) {
      var op = new Option(o[1], o[0]);
      op.style.cssText = "color:#111;background:#fff";
      sel.add(op);
    });
    sel.addEventListener("change", function () { guardar(sel.value); aplicar(); });
    caja.appendChild(sel);
    // Va en su propia fila, al final del encabezado, para no apretar el título.
    var cab = document.querySelector("header");
    if (cab && cab.classList.contains("bar") && document.querySelector(".side")) { cab.appendChild(caja); }
    else {
      var fila = document.createElement("div");
      fila.style.cssText = "display:flex;justify-content:flex-end;box-sizing:border-box;width:100%;max-width:1000px;margin:0 auto;padding:4px 14px 6px;flex:0 0 100%";
      fila.appendChild(caja);
      if (cab) {
        if (getComputedStyle(cab).display.indexOf("flex") >= 0) cab.style.flexWrap = "wrap";
        cab.appendChild(fila);
      } else document.body.insertBefore(fila, document.body.firstChild);
    }
    sel.value = leer();
  }
  function iniciar() { boton(); aplicar(); }

  aplicar();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
  window.addEventListener("pageshow", aplicar);
  if (sistema.addEventListener) sistema.addEventListener("change", aplicar);
})();
