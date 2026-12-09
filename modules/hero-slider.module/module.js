(function () {
  var sliders = document.querySelectorAll('[data-hero-slider]');
  if (!sliders.length) {
    return;
  }

  var prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  sliders.forEach(function (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll('.hero-slider__slide'));
    var dots = Array.prototype.slice.call(slider.querySelectorAll('.hero-slider__dot'));
    var prevBtn = slider.querySelector('[data-slide-prev]');
    var nextBtn = slider.querySelector('[data-slide-next]');
    var currentEl = slider.querySelector('[data-slide-current]');

    if (slides.length <= 1) {
      return;
    }

    var currentIndex = 0;
    var autoplay = slider.getAttribute('data-autoplay') === 'true' && !prefersReducedMotion;
    var intervalMs = parseInt(slider.getAttribute('data-interval'), 10) || 6000;
    var timerId = null;
    var touchStartX = 0;

    function goTo(index) {
      var targetIndex = (index + slides.length) % slides.length;
      if (targetIndex === currentIndex) {
        return;
      }

      slides.forEach(function (slide, idx) {
        var active = idx === targetIndex;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      });

      dots.forEach(function (dot, idx) {
        var active = idx === targetIndex;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      if (currentEl) {
        currentEl.textContent = (targetIndex + 1 < 10 ? '0' : '') + (targetIndex + 1);
      }

      currentIndex = targetIndex;
    }

    function stopAutoplay() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function startAutoplay() {
      if (!autoplay) {
        return;
      }
      stopAutoplay();
      timerId = setInterval(function () {
        goTo(currentIndex + 1);
      }, intervalMs);
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goTo(currentIndex - 1);
        startAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goTo(currentIndex + 1);
        startAutoplay();
      });
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var idx = parseInt(dot.getAttribute('data-slide-to'), 10);
        if (!isNaN(idx)) {
          goTo(idx);
          startAutoplay();
        }
      });
    });

    slider.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        goTo(currentIndex - 1);
        startAutoplay();
      } else if (e.key === 'ArrowRight') {
        goTo(currentIndex + 1);
        startAutoplay();
      }
    });

    slider.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    slider.addEventListener('touchend', function (e) {
      var delta = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 45) {
        goTo(delta < 0 ? currentIndex + 1 : currentIndex - 1);
        startAutoplay();
      }
    }, { passive: true });

    slider.addEventListener('mouseenter', stopAutoplay);
    slider.addEventListener('mouseleave', startAutoplay);
    slider.addEventListener('focusin', stopAutoplay);
    slider.addEventListener('focusout', startAutoplay);

    startAutoplay();
  });
})();
