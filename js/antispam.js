/* ──────────────────────────────────────────────────────────────
   Filtro anti-spam para los formularios de cotización y contacto.
   Sin dependencias ni servicios externos.

   1. Campo trampa (honeypot): un campo invisible para personas.
      Los bots llenan todo; si viene lleno, es bot.
   2. Tiempo mínimo: nadie llena un formulario real en menos de
      unos segundos. Si se envía antes, es bot.

   Cuando se detecta un bot NO se envía nada, pero se le muestra
   el mensaje de "enviado" para que no lo vuelva a intentar.
   ────────────────────────────────────────────────────────────── */
(function () {
  var MIN_FILL_MS = 4000;
  var HONEYPOT_NAME = 'sitio_web';

  function protect(form) {
    if (!form || form.dataset.antispamReady) return;
    form.dataset.antispamReady = '1';
    form.dataset.antispamStart = String(Date.now());

    var wrap = document.createElement('div');
    wrap.setAttribute('aria-hidden', 'true');
    wrap.style.cssText = 'position:absolute!important;left:-10000px!important;top:auto!important;width:1px!important;height:1px!important;overflow:hidden!important;';
    var input = document.createElement('input');
    input.type = 'text';
    input.name = HONEYPOT_NAME;
    input.tabIndex = -1;
    input.autocomplete = 'off';
    input.value = '';
    var label = document.createElement('label');
    label.textContent = 'No llenes este campo';
    label.appendChild(input);
    wrap.appendChild(label);
    form.appendChild(wrap);
  }

  function isBot(form) {
    if (!form) return false;
    var trap = form.querySelector('[name="' + HONEYPOT_NAME + '"]');
    if (trap && trap.value.trim() !== '') return true;
    var start = Number(form.dataset.antispamStart || 0);
    if (start && Date.now() - start < MIN_FILL_MS) return true;
    return false;
  }

  /* Nombre completo: al menos nombre y apellido (dos palabras de 2+ letras). */
  function hasFullName(value) {
    var words = String(value || '').trim().split(/\s+/).filter(function (w) {
      return w.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, '').length >= 2;
    });
    return words.length >= 2;
  }

  /* Teléfono de México: 10 dígitos (acepta espacios, guiones y +52). */
  function isValidMxPhone(value) {
    var digits = String(value || '').replace(/\D/g, '');
    if (digits.length === 12 && digits.indexOf('52') === 0) digits = digits.slice(2);
    if (digits.length === 13 && digits.indexOf('521') === 0) digits = digits.slice(3);
    return digits.length === 10;
  }

  window.AiserAntispam = {
    protect: protect,
    isBot: isBot,
    hasFullName: hasFullName,
    isValidMxPhone: isValidMxPhone,
    fieldName: HONEYPOT_NAME
  };
})();
