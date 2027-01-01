/* ---------- «¿A qué WhatsApp le confirmamos?» ----------
   La usan las tres páginas (principal, combos y negocios) al tocar «Enviar pedido».
   Antes el pedido caía en la app sin dueño: si la persona no le daba «enviar» en WhatsApp, no había
   a quién escribirle. Ahora deja su número (solo eso) y el pedido llega con él.
   • Quien no quiera dejarlo puede seguir igual que antes: nunca se bloquea un pedido.
   • Los dos botones son enlaces de verdad a WhatsApp: el navegador de Facebook e Instagram
     bloquea las ventanas abiertas por código.
   enviarPedido({ codigo, href, enviar(datos) → Promise<bool>, medir() }) */
(function () {
  const CSS = '.ep{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}.ep[hidden]{display:none}' +
    '.ep>div{position:relative;background:#FFFBF1;color:#1A1410;width:min(480px,100%);max-height:100%;overflow:auto;border-radius:20px 20px 0 0;padding:24px 20px calc(20px + env(safe-area-inset-bottom));font:500 16px/1.45 Montserrat,system-ui,sans-serif}' +
    '@media(min-width:600px){.ep{align-items:center}.ep>div{border-radius:20px}}' +
    '.ep h2{font:700 25px/1.12 Oswald,sans-serif;text-transform:none;letter-spacing:0;color:#A3121A;margin:0 44px 8px 0}.ep p{margin:0 0 14px;color:#5b4f45}' +
    '.ep label.n{display:block;font-weight:700;margin-bottom:6px}.ep input[type=tel]{width:100%;font:600 22px Montserrat,system-ui,sans-serif;padding:13px 14px;border:2px solid #1A1410;border-radius:12px;background:#fff;color:#1A1410}' +
    '.ep .mal{color:#A3121A;font-weight:700;font-size:14px;min-height:21px;margin:4px 0 6px}.ep label.o{display:flex;gap:10px;align-items:center;font-size:15px;min-height:44px;margin-bottom:12px;cursor:pointer}.ep label.o input{width:22px;height:22px;flex:none;accent-color:#157a3c}' +
    '.ep a.si{display:flex;align-items:center;justify-content:center;min-height:54px;background:#157a3c;color:#fff;font-weight:700;font-size:18px;border-radius:999px;text-decoration:none;padding:8px 18px;text-align:center}' +
    '.ep a.no{display:flex;align-items:center;justify-content:center;min-height:44px;margin-top:6px;color:#5b4f45;font-size:14px;text-decoration:underline}' +
    '.ep .x{position:absolute;top:12px;right:12px;width:44px;height:44px;border:0;background:none;font-size:28px;line-height:1;cursor:pointer;color:#1A1410}.ep :focus-visible{outline:3px solid #F2B705;outline-offset:2px}';
  let caja, antes, P;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const guardado = () => { try { return localStorage.getItem('cen-tel') || ''; } catch (e) { return ''; } };
  /* Costa Rica: 8 dígitos. De afuera: con código de país. Igual que en el servidor. */
  function telefono(v) {
    let d = String(v || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2);
    if (d.length === 11 && d.startsWith('506')) d = d.slice(3);
    if (/^[2-8]\d{7}$/.test(d)) return d.slice(0, 4) + ' ' + d.slice(4);
    return /^[1-9]\d{9,14}$/.test(d) && !d.startsWith('506') ? '+' + d : '';
  }
  const evento = n => { try { window.fbq && fbq('trackCustom', n); window.gtag && gtag('event', n); window.clarity && clarity('event', n); } catch (e) {} };
  function cerrar() { caja.hidden = true; document.documentElement.style.overflow = ''; if (antes && antes.focus) antes.focus({ preventScroll: true }); }
  const cuerpo = h => { caja.firstChild.innerHTML = '<button type="button" class="x" aria-label="Cerrar">×</button>' + h; };
  function pregunta() {
    cuerpo('<h2 id="epT">¿A qué WhatsApp le confirmamos?</h2><p>Así su pedido no se pierde. Le escribimos para coordinar la entrega.</p>' +
      '<label class="n" for="epTel">Su número de WhatsApp</label><input type="tel" id="epTel" inputmode="tel" autocomplete="tel" maxlength="24" placeholder="8888 8888" aria-describedby="epMal" value="' + esc(guardado()) + '"><div class="mal" id="epMal" role="alert"></div>' +
      '<label class="o"><input type="checkbox" id="epOf"><span>También quiero recibir ofertas por WhatsApp. Puedo salirme cuando quiera.</span></label>' +
      '<a class="si" href="' + esc(P.href) + '" target="_blank" rel="noopener">Enviar pedido</a>' +
      '<a class="no" href="' + esc(P.href) + '" target="_blank" rel="noopener">Seguir sin dejar mi número</a>');
  }
  function listo(tel, envio) {
    const otra = '<a class="si" data-otra href="' + esc(P.href) + '" target="_blank" rel="noopener">';
    cuerpo('<h2 id="epT">Enviando su pedido…</h2>');
    envio.then(ok => cuerpo(ok && tel.telefono
      ? '<h2 id="epT">¡Listo! Ya tenemos su pedido ' + esc(P.codigo) + '</h2><p>Le escribimos al <b>' + esc(tel.telefono) + '</b> para confirmar la entrega. Si se le abrió WhatsApp, mande el mensaje y le contestamos más rápido.</p>' + otra + 'Abrir WhatsApp</a>'
      : '<h2 id="epT">Falta un paso: mande el mensaje en WhatsApp</h2><p>' + (ok ? 'Sin ese mensaje no sabemos de quién es el pedido.' : 'No pudimos guardar su pedido por la señal. Con el mensaje nos llega igual.') + '</p>' + otra + 'Abrir WhatsApp</a>'));
  }
  function alTocar(e) {
    if (e.target === caja || e.target.closest('.x')) return cerrar();
    const a = e.target.closest('a'); if (!a || a.dataset.otra != null) return;
    const d = {};
    if (a.classList.contains('si')) {
      const i = document.getElementById('epTel'); d.telefono = telefono(i.value);
      if (!d.telefono) { e.preventDefault(); document.getElementById('epMal').textContent = 'Revise el número: son 8 dígitos. Si es de otro país, póngale el código.'; i.setAttribute('aria-invalid', 'true'); i.focus(); return; }
      if (document.getElementById('epOf').checked) d.ofertas = true;
      try { localStorage.setItem('cen-tel', d.telefono); } catch (x) {}
    } else evento('PedidoSinNumero');
    /* El pedido sale ya mismo (la página puede quedar tapada por WhatsApp). El enlace se cambia después
       de que el navegador lo siga: si se borra antes, no abre. */
    const envio = P.enviar(d); P.medir(); setTimeout(() => listo(d, envio), 0);
  }
  window.enviarPedido = function (p) {
    P = p; antes = document.activeElement;
    if (!caja) {
      document.head.appendChild(document.createElement('style')).textContent = CSS;
      caja = document.createElement('div'); caja.className = 'ep'; caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-modal', 'true'); caja.setAttribute('aria-labelledby', 'epT');
      caja.appendChild(document.createElement('div')); document.body.appendChild(caja);
      /* Sin subir al documento: los otros clics de la página (foto grande, carrito) no se enteran. */
      caja.addEventListener('click', e => { e.stopPropagation(); alTocar(e); });
      caja.addEventListener('keydown', e => {
        if (e.key === 'Escape') cerrar();
        else if (e.key === 'Enter' && e.target.id === 'epTel') { e.preventDefault(); caja.querySelector('a.si').click(); }
        else if (e.key === 'Tab') { const f = [...caja.querySelectorAll('button,input,a')], u = f[f.length - 1]; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); u.focus(); } else if (!e.shiftKey && document.activeElement === u) { e.preventDefault(); f[0].focus(); } }
      });
    }
    pregunta(); caja.hidden = false; document.documentElement.style.overflow = 'hidden'; document.getElementById('epTel').focus(); evento('PidioNumero');
  };
})();
