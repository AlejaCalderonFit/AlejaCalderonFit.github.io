var burger = document.getElementById('burger');
var drawer = document.getElementById('drawer');
var backdrop = document.getElementById('drawer-backdrop');
var closeButton = document.getElementById('drawer-close');
var signature = drawer.querySelector('.drawer-signature');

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

backdrop.addEventListener('click', function () {
  setMenu(false);
  burger.focus();
});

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
