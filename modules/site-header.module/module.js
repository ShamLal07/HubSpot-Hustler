(function () {
  var headers = document.querySelectorAll('[data-site-header]');
  if (!headers.length) {
    return;
  }

  headers.forEach(function (header) {
    var burger = header.querySelector('.site-header__burger');
    var nav = header.querySelector('.site-header__nav');
    var dropdownItems = header.querySelectorAll('.site-header__item--has-dropdown');

    function closeAllDropdowns(exceptItem) {
      dropdownItems.forEach(function (item) {
        if (item !== exceptItem) {
          item.classList.remove('is-open');
          var toggle = item.querySelector('.site-header__dropdown-toggle');
          if (toggle) {
            toggle.setAttribute('aria-expanded', 'false');
          }
        }
      });
    }

    function closeMobileNav() {
      if (!nav || !burger) {
        return;
      }
      nav.classList.remove('is-open');
      burger.classList.remove('is-active');
      burger.setAttribute('aria-expanded', 'false');
    }

    if (burger && nav) {
      burger.addEventListener('click', function () {
        var isOpen = nav.classList.toggle('is-open');
        burger.classList.toggle('is-active', isOpen);
        burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        if (!isOpen) {
          closeAllDropdowns();
        }
      });
    }

    dropdownItems.forEach(function (item) {
      var toggle = item.querySelector('.site-header__dropdown-toggle');
      if (!toggle) {
        return;
      }

      toggle.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var willOpen = !item.classList.contains('is-open');
        closeAllDropdowns(item);
        item.classList.toggle('is-open', willOpen);
        toggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
    });

    // Close mobile menu when clicking an anchor link on the same page
    if (nav) {
      nav.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function () {
          closeAllDropdowns();
          closeMobileNav();
        });
      });
    }

    document.addEventListener('click', function (e) {
      if (!header.contains(e.target)) {
        closeAllDropdowns();
        closeMobileNav();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAllDropdowns();
        closeMobileNav();
      }
    });

    if (header.classList.contains('site-header--sticky')) {
      var host = header.closest('[data-global-resource-path]') || header.closest('.site-header-host') || header.closest('.hs_cos_wrapper_type_module');
      var spacer = header.parentElement ? header.parentElement.querySelector('[data-header-spacer]') : null;
      var progressBar = header.querySelector('[data-scroll-progress]');
      var isEditor = document.body && document.body.classList.contains('hs-inline-edit');

      if (host) {
        host.style.position = 'sticky';
        host.style.top = '0px';
        host.style.zIndex = '1000';
      }

      if (!isEditor) {
        var syncFixedHeader = function () {
          var h = header.offsetHeight;
          header.classList.add('is-fixed');
          if (spacer) {
            spacer.style.height = h + 'px';
            spacer.classList.add('is-active');
          }
        };
        syncFixedHeader();
        window.addEventListener('resize', syncFixedHeader, { passive: true });
      }

      var onScroll = function () {
        var scrollY = window.scrollY || window.pageYOffset || 0;
        header.classList.toggle('is-scrolled', scrollY > 12);
        if (progressBar) {
          var docHeight = document.documentElement.scrollHeight - window.innerHeight;
          var pct = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
          progressBar.style.transform = 'scaleX(' + pct.toFixed(4) + ')';
        }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
  });
})();
