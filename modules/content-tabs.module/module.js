(function () {
  var tabModules = document.querySelectorAll('[data-content-tabs]');
  if (!tabModules.length) {
    return;
  }

  tabModules.forEach(function (mod) {
    var tabs = Array.prototype.slice.call(mod.querySelectorAll('[data-tab-target]'));
    var panels = Array.prototype.slice.call(mod.querySelectorAll('[data-tab-panel]'));

    if (!tabs.length || !panels.length) {
      return;
    }

    function activateTab(index, shouldFocus) {
      var target = (index + tabs.length) % tabs.length;

      tabs.forEach(function (tab, idx) {
        var active = idx === target;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.setAttribute('tabindex', active ? '0' : '-1');
        if (active && shouldFocus) {
          tab.focus();
        }
      });

      panels.forEach(function (panel, idx) {
        var active = idx === target;
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
      });
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () {
        activateTab(idx, false);
      });

      tab.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          activateTab(idx + 1, true);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          activateTab(idx - 1, true);
        } else if (e.key === 'Home') {
          e.preventDefault();
          activateTab(0, true);
        } else if (e.key === 'End') {
          e.preventDefault();
          activateTab(tabs.length - 1, true);
        }
      });
    });
  });
})();
