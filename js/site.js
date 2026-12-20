// 1) Revela as telas ao rolar (IntersectionObserver; nada se a pessoa pediu menos movimento).
// 2) Print em tela cheia: toque abre; toque, Esc ou "Fechar" fecha; o foco volta para o print.
// 3) Post do X embutido direto, carregado só perto da tela (ver abaixo).
// 4) Contador "cartão N de M" na linha do tempo deslizável (celular).
(function () {
  var reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rev = document.querySelectorAll('.revela');
  if (!reduz && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('visivel'); io.unobserve(en.target); } }); }, { threshold: 0.12 });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add('visivel'); });

  var trilho = document.querySelector('.trilho'), cont = document.querySelector('.contador');
  if (trilho && cont) {
    var cs = trilho.querySelectorAll('.cartao');
    var atual = function () { var w = cs[0].getBoundingClientRect().width + 14; var n = Math.min(cs.length, Math.round(trilho.scrollLeft / w) + 1); cont.textContent = 'Cartão ' + n + ' de ' + cs.length; };
    trilho.addEventListener('scroll', function () { window.requestAnimationFrame(atual); }, { passive: true }); atual();
  }

  var d = document.getElementById('tela'), volta = null, img = d && d.querySelector('img');
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('button.abrir');
    if (b && d && d.showModal) { volta = b; img.src = b.dataset.img; img.alt = b.querySelector('img').alt; d.showModal(); d.querySelector('.fechar').focus(); return; }
    if (d && (ev.target === d || ev.target === img || ev.target.closest('.fechar'))) d.close();
  });

  // Post do X embutido direto (jeito oficial: blockquote.twitter-tweet + widgets.js, tema escuro, dnt).
  // widgets.js só carrega quando o primeiro cartão se aproxima; cada post só quando ele se aproxima.
  // O print fica no lugar até o post aparecer; se não aparecer em 8 s, fica o print.
  var xPromessa = null;
  function carregaX() {
    if (xPromessa) return xPromessa;
    xPromessa = new Promise(function (ok, erro) {
      var s = document.createElement('script'); s.src = 'https://platform.twitter.com/widgets.js'; s.async = true; s.charset = 'utf-8';
      s.onload = function () { window.twttr && twttr.ready ? twttr.ready(function () { ok(window.twttr); }) : erro(); };
      s.onerror = function () { erro(); }; document.head.appendChild(s);
    });
    return xPromessa;
  }
  function embute(box) {
    if (box.dataset.feito) return; box.dataset.feito = '1';
    var slot = box.querySelector('.embed-slot');
    var bq = document.createElement('blockquote');
    bq.className = 'twitter-tweet'; bq.setAttribute('data-theme', 'dark'); bq.setAttribute('data-dnt', 'true');
    bq.setAttribute('data-conversation', 'none'); bq.setAttribute('data-lang', 'pt'); bq.setAttribute('data-align', 'center');
    var a = document.createElement('a'); a.href = box.dataset.url; a.textContent = 'Post no X'; bq.appendChild(a); slot.appendChild(bq);
    var inicio = Date.now();
    carregaX().then(function (t) {
      t.widgets.load(slot);
      (function confere() {
        var f = slot.querySelector('iframe');
        if (f && f.offsetHeight > 120) { box.classList.add('embed-ok'); return; }
        if (Date.now() - inicio > 8000) { slot.innerHTML = ''; box.classList.add('embed-falhou'); return; }
        setTimeout(confere, 400);
      })();
    }).catch(function () { slot.innerHTML = ''; box.classList.add('embed-falhou'); });
  }
  var boxes = document.querySelectorAll('.post-x[data-embed]');
  if ('IntersectionObserver' in window) {
    var ioX = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { embute(en.target); ioX.unobserve(en.target); } }); }, { rootMargin: '600px 600px' });
    boxes.forEach(function (bx) { ioX.observe(bx); });
  } else boxes.forEach(embute);
  if (d) d.addEventListener('close', function () { img.removeAttribute('src'); if (volta) volta.focus(); });
})();
// Link "veja Como eu contei": abre o bloco de detalhes ao chegar nele.
(function () {
  function abre() { if (location.hash === '#como-contei') { var d = document.getElementById('como-contei'); if (d) d.open = true; } }
  window.addEventListener('hashchange', abre); abre();
})();
