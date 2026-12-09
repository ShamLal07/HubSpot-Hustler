(function () {
  var banners = Array.prototype.slice.call(document.querySelectorAll('[data-parallax-banner]'));
  if (!banners.length) {
    return;
  }

  var prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    return;
  }

  var ticking = false;

  function updateParallax() {
    ticking = false;
    var viewportHeight = window.innerHeight || document.documentElement.clientHeight || 800;

    banners.forEach(function (banner) {
      var layer = banner.querySelector('[data-parallax-layer]');
      var metrics = banner.querySelector('.parallax-banner__metrics');
      if (!layer) {
        return;
      }

      var speed = parseFloat(banner.getAttribute('data-parallax-speed'));
      if (isNaN(speed)) {
        speed = 35;
      }
      if (speed <= 0) {
        return;
      }

      var rect = banner.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > viewportHeight + 200) {
        return;
      }

      var totalTravel = viewportHeight + rect.height;
      var progress = (viewportHeight - rect.top) / totalTravel;
      var clamped = Math.max(0, Math.min(1, progress));
      var centered = clamped - 0.5;

      // Safe headroom inside 190% height / -45% top background layer
      var maxSafeShift = Math.max(180, rect.height * 0.4);
      var intensityFactor = Math.min(1.15, Math.max(0.4, speed / 35));
      var offset = centered * maxSafeShift * 1.9 * intensityFactor;
      offset = Math.max(-maxSafeShift, Math.min(maxSafeShift, offset));

      var scale = 1.04 + clamped * 0.08;
      layer.style.transform =
        'translate3d(0, ' + offset.toFixed(2) + 'px, 0) scale(' + scale.toFixed(4) + ')';

      if (metrics) {
        var metricOffset = centered * -44;
        metrics.style.transform = 'translate3d(0, ' + metricOffset.toFixed(2) + 'px, 0)';
      }
    });
  }

  function requestTick() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateParallax);
    }
  }

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick, { passive: true });
  window.addEventListener('load', updateParallax);
  updateParallax();
})();
