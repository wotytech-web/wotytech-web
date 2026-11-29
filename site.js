/**
 * WotyTech - interfaz (menú lateral, secciones, formulario y efectos)
 * No toca el carrito ni los pagos: eso sigue en app-netlify.js
 */
(function () {
    'use strict';

    var VIEWS = ['inicio', 'soporte', 'web', 'productos', 'juegos', 'terminos'];
    var current = 'inicio';

    var drawer = document.getElementById('drawer');
    var btnMenu = document.getElementById('btnMenu');
    var btnClose = document.getElementById('btnClose');
    var drawerBg = document.getElementById('drawerBg');

    function openMenu() {
        if (!drawer) return;
        drawer.hidden = false;
        btnMenu.setAttribute('aria-expanded', 'true');
        if (btnClose) btnClose.focus();
    }
    function closeMenu() {
        if (!drawer || drawer.hidden) return;
        drawer.hidden = true;
        btnMenu.setAttribute('aria-expanded', 'false');
        btnMenu.focus();
    }
    if (btnMenu) btnMenu.addEventListener('click', openMenu);
    if (btnClose) btnClose.addEventListener('click', closeMenu);
    if (drawerBg) drawerBg.addEventListener('click', closeMenu);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

    function route() {
        var h = (location.hash || '#inicio').replace('#', '');
        var scrollTarget = null;

        if (h === 'contacto' || h === 'formulario') {
            scrollTarget = h;
            h = current;
        } else if (h === 'dedicamos' || h === 'streaming') {
            scrollTarget = h;
            h = (h === 'streaming') ? 'juegos' : 'inicio';
        }
        if (VIEWS.indexOf(h) === -1) h = 'inicio';
        current = h;

        VIEWS.forEach(function (v) {
            var el = document.getElementById('view-' + v);
            if (el) el.classList.toggle('active', v === h);
        });
        document.querySelectorAll('[data-nav]').forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('data-nav') === h);
        });

        if (drawer && !drawer.hidden) { drawer.hidden = true; btnMenu.setAttribute('aria-expanded', 'false'); }

        if (scrollTarget) {
            setTimeout(function () {
                var t = document.getElementById(scrollTarget);
                if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 40);
        } else {
            window.scrollTo(0, 0);
        }
    }
    window.addEventListener('hashchange', route);
    route();

    // Luz que sigue el cursor en las tarjetas
    document.addEventListener('mousemove', function (e) {
        var card = e.target.closest ? e.target.closest('.glow') : null;
        if (!card) return;
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });

    // Formulario de contacto (Netlify Forms)
    var form = document.getElementById('formContacto');
    var msg = document.getElementById('formMsg');
    var btn = document.getElementById('formBtn');
    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            msg.className = 'form-msg';
            msg.textContent = '';

            var data = new FormData(form);
            if (data.get('bot-field')) return; // trampa para bots

            var sec = window.WotySecure && window.WotySecure.security;
            if (sec && !sec.checkRateLimit('formContacto')) {
                msg.className = 'form-msg err';
                msg.textContent = 'Enviaste varias consultas seguidas. Esperá un minuto y probá de nuevo.';
                return;
            }

            btn.disabled = true;
            var original = btn.textContent;
            btn.textContent = 'Enviando...';

            fetch('/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams(data).toString()
            }).then(function (r) {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                form.reset();
                msg.className = 'form-msg ok';
                msg.textContent = '¡Gracias! Recibimos tu consulta y te respondemos a la brevedad.';
            }).catch(function () {
                msg.className = 'form-msg err';
                msg.innerHTML = 'No pudimos enviar tu consulta. Escribinos por <a href="https://wa.me/541131721889" target="_blank" rel="noopener">WhatsApp</a> y te respondemos enseguida.';
            }).then(function () {
                btn.disabled = false;
                btn.textContent = original;
            });
        });
    }
})();
