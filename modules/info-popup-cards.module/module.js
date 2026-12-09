(function () {
  var modules = document.querySelectorAll('[data-info-popup-cards]');
  if (!modules.length) {
    return;
  }

  modules.forEach(function (mod) {
    var modal = mod.querySelector('[data-popup-modal]');
    var slot = mod.querySelector('[data-popup-slot]');
    var closeBtn = mod.querySelector('.info-popup-modal__close');
    var triggers = mod.querySelectorAll('[data-popup-open]');
    var closeEls = mod.querySelectorAll('[data-popup-close]');
    var lastFocused = null;

    if (!modal || !slot) {
      return;
    }

    function openModal(index, triggerEl) {
      var tpl = mod.querySelector('template[data-popup-template="' + index + '"]');
      if (!tpl) {
        return;
      }

      lastFocused = triggerEl || document.activeElement;
      slot.innerHTML = '';
      slot.appendChild(tpl.content.cloneNode(true));
      modal.hidden = false;
      document.body.style.overflow = 'hidden';

      if (closeBtn) {
        closeBtn.focus();
      }
    }

    function closeModal() {
      if (modal.hidden) {
        return;
      }
      modal.hidden = true;
      slot.innerHTML = '';
      document.body.style.overflow = '';

      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = btn.getAttribute('data-popup-open');
        openModal(idx, btn);
      });
    });

    closeEls.forEach(function (el) {
      el.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });
  });
})();
