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

// Carrusel de reels: se mueve solo en bucle mostrando los reels, y
// cuando la persona pone el mouse encima o desliza con el dedo, el
// movimiento automático se detiene y manda el scroll/arrastre manual.
// Al retirar el mouse o soltar el dedo, tras una pausa breve y cuando
// la inercia paró, se reanuda solo desde donde quedó, sin salto.
// Para que no tenga fin en ninguna dirección, se antepone una copia de
// la primera tanda (oculta para lectores de pantalla y sin foco, como
// la segunda) y al cruzar un extremo se reposiciona una tanda entera,
// sin salto visible porque las tres tandas son idénticas.
(function () {
  var carousel = document.querySelector('.reel-carousel');
  var track = carousel && carousel.querySelector('.reel-track');
  if (!carousel || !track || track.children.length < 2) return;

  var cards = Array.prototype.slice.call(track.children);
  var setSize = Math.floor(cards.length / 2); // primera tanda (la segunda ya es copia)
  var fragment = document.createDocumentFragment();
  cards.slice(0, setSize).forEach(function (card) {
    var clone = card.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.setAttribute('tabindex', '-1');
    var img = clone.querySelector('img');
    if (img) img.setAttribute('alt', '');
    fragment.appendChild(clone);
  });
  track.insertBefore(fragment, track.firstChild);

  function setWidth() {
    // Distancia entre el inicio de una tanda y el inicio de la siguiente.
    return track.children[setSize].offsetLeft - track.children[0].offsetLeft;
  }

  var width = setWidth();
  carousel.scrollLeft = width; // empezar en la tanda central
  var position = carousel.scrollLeft; // posición con decimales para el auto-avance

  // Reposiciona una tanda entera al cruzar un extremo (bucle sin fin).
  function wrap() {
    width = setWidth();
    if (!width) return;
    if (carousel.scrollLeft < width * 0.5) {
      carousel.scrollLeft += width;
      position += width;
    } else if (carousel.scrollLeft > width * 1.5) {
      carousel.scrollLeft -= width;
      position -= width;
    }
  }

  // --- Movimiento automático en bucle ---
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hovering = false;      // mouse encima
  var touching = false;      // dedo o botón presionado
  var focused = false;       // foco de teclado dentro
  var visible = true;        // bloque en pantalla
  var lastInteraction = 0;   // última interacción manual (ms)
  var lastManualScroll = 0;  // último scroll que no causó el auto-avance
  var autoScrolling = false; // el scroll actual lo está causando el auto-avance
  var RESUME_DELAY = 2000;   // pausa antes de reanudar tras interactuar

  function interacting(now) {
    return hovering || touching || focused ||
      now - lastInteraction < RESUME_DELAY ||
      now - lastManualScroll < RESUME_DELAY;
  }

  var lastFrame = null;
  function tick(now) {
    requestAnimationFrame(tick);
    if (lastFrame === null) { lastFrame = now; return; }
    var dt = Math.min(now - lastFrame, 100); // ms, con tope tras pestaña oculta
    lastFrame = now;
    if (reduceMotion.matches || document.hidden || !visible || interacting(now)) {
      carousel.classList.remove('auto');
      position = carousel.scrollLeft; // reanudar desde donde quedó
      return;
    }
    width = setWidth();
    if (!width) return;
    carousel.classList.add('auto'); // sin scroll-snap mientras auto-avanza
    var speed = width / 45000; // una tanda en ~45 s, suave y constante
    position += speed * dt;
    autoScrolling = true;
    carousel.scrollLeft = position;
    wrap();
    position = carousel.scrollLeft;
    requestAnimationFrame(function () { autoScrolling = false; });
  }
  requestAnimationFrame(tick);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }).observe(carousel);
  }

  // Pausa inmediata: mouse encima, dedo, rueda o foco de teclado.
  carousel.addEventListener('pointerenter', function (event) {
    if (event.pointerType === 'mouse') hovering = true;
  });
  carousel.addEventListener('pointerleave', function (event) {
    if (event.pointerType === 'mouse') {
      hovering = false;
      lastInteraction = performance.now();
    }
  });
  carousel.addEventListener('pointerdown', function () {
    touching = true;
    lastInteraction = performance.now();
  });
  function endTouch() {
    touching = false;
    lastInteraction = performance.now();
  }
  carousel.addEventListener('pointerup', endTouch);
  carousel.addEventListener('pointercancel', endTouch);
  carousel.addEventListener('wheel', function () {
    lastInteraction = performance.now();
  }, { passive: true });
  carousel.addEventListener('focusin', function () { focused = true; });
  carousel.addEventListener('focusout', function () {
    focused = false;
    lastInteraction = performance.now();
  });

  var ticking = false;
  carousel.addEventListener('scroll', function () {
    if (!autoScrolling) lastManualScroll = performance.now();
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      wrap();
      if (!autoScrolling) position = carousel.scrollLeft;
    });
  }, { passive: true });

  window.addEventListener('resize', function () {
    var before = width;
    width = setWidth();
    if (before && width !== before) {
      carousel.scrollLeft = carousel.scrollLeft * (width / before);
      position = carousel.scrollLeft;
    }
  });

  // Arrastre con ratón en escritorio (el tacto usa el scroll nativo).
  var dragging = false;
  var startX = 0;
  var startScroll = 0;
  var moved = 0;
  carousel.addEventListener('pointerdown', function (event) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    dragging = true;
    moved = 0;
    startX = event.clientX;
    startScroll = carousel.scrollLeft;
    carousel.classList.add('dragging');
  });
  carousel.addEventListener('pointermove', function (event) {
    if (!dragging) return;
    moved = event.clientX - startX;
    carousel.scrollLeft = startScroll - moved;
  });
  function endDrag() {
    dragging = false;
    carousel.classList.remove('dragging');
  }
  carousel.addEventListener('pointerup', endDrag);
  carousel.addEventListener('pointercancel', endDrag);
  carousel.addEventListener('pointerleave', endDrag);

  // Un arrastre no debe abrir el reel; un toque o clic sí.
  carousel.addEventListener('click', function (event) {
    if (Math.abs(moved) > 6) {
      event.preventDefault();
      event.stopPropagation();
      moved = 0;
    }
  }, true);
})();
