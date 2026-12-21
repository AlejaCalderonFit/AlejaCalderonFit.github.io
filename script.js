var burger = document.getElementById('burger');
var drawer = document.getElementById('drawer');
var backdrop = document.getElementById('drawer-backdrop');
var closeButton = document.getElementById('drawer-close');
var signature = drawer.querySelector('.drawer-signature');
// El backdrop y el panel viven dentro del header (con backdrop-filter), lo que
// encierra su position:fixed en la franja del header y el tap fuera no llega
// al fondo. Al moverlos al body cubren toda la pantalla y el toque fuera cierra.
document.body.appendChild(backdrop);
document.body.appendChild(drawer);

function setMenu(open) {
  drawer.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  document.body.classList.toggle('menu-open', open);
  if (open) {
    backdrop.hidden = false;
    requestAnimationFrame(function () {
      backdrop.classList.add('show');
    });
    closeButton.focus();
    if (signature) {
      signature.classList.remove('writing');
      void signature.offsetWidth;
      signature.classList.add('writing');
    }
  } else {
    if (signature) {
      signature.classList.remove('writing');
    }
    backdrop.classList.remove('show');
    window.setTimeout(function () {
      if (!drawer.classList.contains('open')) {
        backdrop.hidden = true;
      }
    }, 350);
  }
}

burger.addEventListener('click', function () {
  setMenu(!drawer.classList.contains('open'));
});

closeButton.addEventListener('click', function () {
  setMenu(false);
  burger.focus();
});

function closeFromBackdrop(event) {
  event.preventDefault();
  if (drawer.classList.contains('open')) {
    setMenu(false);
    burger.focus();
  }
}
backdrop.addEventListener('pointerdown', closeFromBackdrop);
backdrop.addEventListener('click', closeFromBackdrop);

document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape' && drawer.classList.contains('open')) {
    setMenu(false);
    burger.focus();
  }
});

drawer.querySelectorAll('a').forEach(function (link) {
  link.addEventListener('click', function () {
    setMenu(false);
  });
});

// Header compacto al hacer scroll: se reduce un poco sin desaparecer.
var siteHeader = document.querySelector('.site-header');
function updateHeaderOnScroll() {
  if (siteHeader) {
    siteHeader.classList.toggle('scrolled', window.scrollY > 32);
  }
}
window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
updateHeaderOnScroll();
