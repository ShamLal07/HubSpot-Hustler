(function () {
  var accordions = document.querySelectorAll('[data-faq-accordion]');
  if (!accordions.length) {
    return;
  }

  accordions.forEach(function (acc) {
    var allowMultiple = acc.getAttribute('data-allow-multiple') === 'true';
    var items = Array.prototype.slice.call(acc.querySelectorAll('[data-faq-item]'));

    function setItemState(item, open) {
      var trigger = item.querySelector('[data-faq-trigger]');
      var panel = item.querySelector('.faq-accordion__panel');
      item.classList.toggle('is-open', open);
      if (trigger) {
        trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      if (panel) {
        panel.setAttribute('aria-hidden', open ? 'false' : 'true');
      }
    }

    items.forEach(function (item) {
      var trigger = item.querySelector('[data-faq-trigger]');
      if (!trigger) {
        return;
      }

      trigger.addEventListener('click', function () {
        var willOpen = !item.classList.contains('is-open');

        if (!allowMultiple && willOpen) {
          items.forEach(function (other) {
            if (other !== item) {
              setItemState(other, false);
            }
          });
        }

        setItemState(item, willOpen);
      });
    });
  });
})();
