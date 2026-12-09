(function () {
  var sliders = document.querySelectorAll('[data-content-slider]');
  if (!sliders.length) {
    return;
  }

  sliders.forEach(function (slider) {
    var track = slider.querySelector('[data-cs-track]');
    var slides = Array.prototype.slice.call(slider.querySelectorAll('[data-cs-slide]'));
    var dots = Array.prototype.slice.call(slider.querySelectorAll('[data-cs-dot]'));
    var prevBtn = slider.querySelector('[data-cs-prev]');
    var nextBtn = slider.querySelector('[data-cs-next]');
    var currentEl = slider.querySelector('[data-cs-current]');

    if (!track || slides.length <= 1) {
      return;
    }

    var currentIndex = 0;
    var touchStartX = 0;

    function goTo(index) {
      var target = (index + slides.length) % slides.length;
      currentIndex = target;

      track.style.transform = 'translate3d(-' + target * 100 + '%, 0, 0)';

      slides.forEach(function (slide, idx) {
        var active = idx === target;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      });

      dots.forEach(function (dot, idx) {
        var active = idx === target;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      if (currentEl) {
        currentEl.textContent = (target + 1 < 10 ? '0' : '') + (target + 1);
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goTo(currentIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goTo(currentIndex + 1);
      });
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var idx = parseInt(dot.getAttribute('data-cs-dot'), 10);
        if (!isNaN(idx)) {
          goTo(idx);
        }
      });
    });

    slider.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        goTo(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        goTo(currentIndex + 1);
      }
    });

    track.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    track.addEventListener('touchend', function (e) {
      var delta = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 45) {
        goTo(delta < 0 ? currentIndex + 1 : currentIndex - 1);
      }
    }, { passive: true });
  });
})();
