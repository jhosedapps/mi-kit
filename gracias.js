/* Regreso desde Wompi después de comprar un combo: muestra el número de
   transacción y los botones para activar Pro en cada app incluida. */
(function(){
  const id = (new URLSearchParams(location.search).get("id") || "").trim();
  if (!/^[\w-]{6,60}$/.test(id)) return;

  const APPS = {
    pdf: ["Mi Kit PDF", "https://pdf.mi-kit.app/"],
    lector: ["Mi Kit Lector PDF", "https://lector.mi-kit.app/"],
    cv: ["Mi Kit Hoja de Vida", "https://cv.mi-kit.app/"],
    foto: ["Mi Kit Foto Documento", "https://foto.mi-kit.app/"],
    imagen: ["Mi Kit Imagen", "https://imagen.mi-kit.app/"],
    audio: ["Mi Kit Audio", "https://audio.mi-kit.app/"],
    estudiante: ["Mi Kit Estudiante", "https://estudiante.mi-kit.app/"],
    oficina: ["Mi Kit Oficina", "https://oficina.mi-kit.app/"],
    sst: ["Mi Kit SST", "https://sst.mi-kit.app/"]
  };
  const COMPLETO = ["pyfuHl", "wYlQxt"], TRES = ["LWaEz0", "61IoFR"];

  async function consultar(){
    for (const base of ["https://production.wompi.co/v1", "https://api.wompi.co/v1"]){
      try {
        const r = await fetch(base + "/transactions/" + encodeURIComponent(id), { headers: { "Accept": "application/json" } });
        if (r.ok) { const j = await r.json(); if (j && j.data) return j.data; }
      } catch(e){}
    }
    return null;
  }

  const caja = document.createElement("section");
  caja.style.cssText = "max-width:640px;margin:20px auto;padding:20px;border:2px solid var(--rojo);border-radius:16px;text-align:center";
  const titulo = document.createElement("h2"), texto = document.createElement("p"), lista = document.createElement("div");
  lista.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;justify-content:center";
  caja.append(titulo, texto, lista);
  titulo.textContent = "Verificando tu pago…";
  const main = document.querySelector("main");
  main.parentNode.insertBefore(caja, main);
  caja.scrollIntoView({ block: "center" });

  consultar().then(t => {
    if (t && t.status !== "APPROVED") {
      titulo.textContent = t.status === "PENDING" ? "Tu pago está en proceso" : "El pago no fue aprobado";
      texto.textContent = t.status === "PENDING"
        ? "Recarga esta página en un momento. Número de transacción: " + id
        : "No se pudo confirmar el pago. Número de transacción: " + id;
      return;
    }
    let claves = Object.keys(APPS);
    if (t && TRES.includes(t.payment_link_id)) claves = ["pdf", "lector", "cv", "foto"];
    else if (t && t.payment_link_id && !COMPLETO.includes(t.payment_link_id)) { caja.remove(); return; }
    titulo.textContent = t ? "¡Gracias por tu compra!" : "Activa tu compra";
    texto.textContent = "Guarda este número de transacción: " + id + ". Toca cada app para activar Pro en este dispositivo. En otro equipo, usa «Obtener Pro» → «¿Ya pagaste?».";
    claves.forEach(k => {
      const a = document.createElement("a");
      a.className = "boton"; a.style.border = "2px solid var(--rojo)"; a.textContent = APPS[k][0]; a.target = "_blank"; a.rel = "noopener";
      a.href = APPS[k][1] + "?id=" + encodeURIComponent(id);
      lista.appendChild(a);
    });
  });
})();
