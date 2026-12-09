(function () {
  var directories = document.querySelectorAll('[data-hubdb-directory]');
  if (!directories.length) {
    return;
  }

  function extractCategories(rawCat) {
    if (!rawCat) {
      return [];
    }
    if (Array.isArray(rawCat)) {
      return rawCat
        .map(function (opt) {
          return (opt && (opt.name || opt.label)) || opt;
        })
        .filter(Boolean);
    }
    if (typeof rawCat === 'object') {
      var single = rawCat.name || rawCat.label;
      return single ? [single] : [];
    }
    return [String(rawCat)];
  }

  function resolveImage(rawImg, imageMap) {
    if (!rawImg) {
      return { url: '', alt: '' };
    }
    if (typeof rawImg === 'object') {
      var mapped = rawImg.key && imageMap[rawImg.key] ? imageMap[rawImg.key] : '';
      return {
        url: rawImg.url || rawImg.src || mapped || '',
        alt: rawImg.alt || ''
      };
    }
    return {
      url: imageMap[rawImg] || String(rawImg),
      alt: ''
    };
  }

  function normalizeRecord(row, colMap, imageMap, index) {
    var title = row[colMap.title] || row.hs_name || ('Record #' + (index + 1));
    var categories = extractCategories(row[colMap.category]);
    var description = row[colMap.description] || '';
    var meta = row[colMap.meta] || '';
    var img = resolveImage(row[colMap.image], imageMap);
    var link = row[colMap.link] || (row.hs_path ? row.hs_path : '');

    return {
      title: String(title),
      categories: categories,
      description: String(description),
      meta: String(meta),
      imageUrl: img.url,
      imageAlt: img.alt || String(title),
      link: String(link)
    };
  }

  function buildCardElement(item, ctaText, index) {
    var article = document.createElement('article');
    article.className = 'h-card hubdb-directory__card';
    article.setAttribute('data-hubdb-card', '');
    article.setAttribute('data-categories', item.categories.join('|').toLowerCase());
    article.setAttribute(
      'data-search',
      (item.title + ' ' + item.categories.join(' ') + ' ' + item.description + ' ' + item.meta).toLowerCase()
    );
    article.setAttribute('data-animate', 'zoom-in-up');
    article.setAttribute('data-animate-delay', String((index % 3) + 1));

    if (item.imageUrl) {
      var media = document.createElement('div');
      media.className = 'hubdb-directory__media';
      var img = document.createElement('img');
      img.src = item.imageUrl;
      img.alt = item.imageAlt;
      img.loading = 'lazy';
      media.appendChild(img);
      article.appendChild(media);
    }

    var body = document.createElement('div');
    body.className = 'hubdb-directory__body';

    if (item.categories.length) {
      var tagsWrap = document.createElement('div');
      tagsWrap.className = 'hubdb-directory__tags';
      item.categories.forEach(function (cat) {
        var tag = document.createElement('span');
        tag.className = 'hubdb-directory__tag';
        tag.textContent = cat;
        tagsWrap.appendChild(tag);
      });
      body.appendChild(tagsWrap);
    }

    var h3 = document.createElement('h3');
    h3.className = 'hubdb-directory__title';
    h3.textContent = item.title;
    body.appendChild(h3);

    if (item.meta) {
      var metaEl = document.createElement('p');
      metaEl.className = 'hubdb-directory__meta';
      metaEl.textContent = item.meta;
      body.appendChild(metaEl);
    }

    if (item.description) {
      var descEl = document.createElement('p');
      descEl.className = 'hubdb-directory__desc';
      descEl.textContent =
        item.description.length > 150
          ? item.description.slice(0, 147) + '...'
          : item.description;
      body.appendChild(descEl);
    }

    if (item.link) {
      var linkEl = document.createElement('a');
      linkEl.className = 'hubdb-directory__link';
      linkEl.href = item.link;

      var labelSpan = document.createElement('span');
      labelSpan.textContent = ctaText;
      linkEl.appendChild(labelSpan);

      var svgNS = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('width', '16');
      svg.setAttribute('height', '16');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '2.2');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      svg.setAttribute('aria-hidden', 'true');

      var line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', '5');
      line.setAttribute('y1', '12');
      line.setAttribute('x2', '19');
      line.setAttribute('y2', '12');

      var polyline = document.createElementNS(svgNS, 'polyline');
      polyline.setAttribute('points', '12 5 19 12 12 19');

      svg.appendChild(line);
      svg.appendChild(polyline);
      linkEl.appendChild(svg);
      body.appendChild(linkEl);
    }

    article.appendChild(body);
    return article;
  }

  function bindFilters(dir) {
    var searchInput = dir.querySelector('[data-hubdb-search]');
    var filterBtns = Array.prototype.slice.call(dir.querySelectorAll('[data-hubdb-filter]'));
    var cards = Array.prototype.slice.call(dir.querySelectorAll('[data-hubdb-card]'));
    var countEl = dir.querySelector('[data-hubdb-count]');
    var totalEl = dir.querySelector('[data-hubdb-total]');
    var emptyEl = dir.querySelector('[data-hubdb-empty]');
    var resetBtn = dir.querySelector('[data-hubdb-reset]');

    if (totalEl) {
      totalEl.textContent = String(cards.length);
    }

    if (!cards.length) {
      if (countEl) {
        countEl.textContent = '0';
      }
      return;
    }

    var activeCategory = 'all';
    var searchTerm = '';

    function applyFilters() {
      var visibleCount = 0;

      cards.forEach(function (card) {
        var catsAttr = card.getAttribute('data-categories') || '';
        var cats = catsAttr ? catsAttr.split('|') : [];
        var searchText = card.getAttribute('data-search') || '';

        var matchesCat = activeCategory === 'all' || cats.indexOf(activeCategory) !== -1;
        var matchesSearch = !searchTerm || searchText.indexOf(searchTerm) !== -1;
        var shouldShow = matchesCat && matchesSearch;

        card.hidden = !shouldShow;
        if (shouldShow) {
          card.classList.add('is-visible');
          visibleCount += 1;
        }
      });

      if (countEl) {
        countEl.textContent = String(visibleCount);
      }

      if (emptyEl) {
        emptyEl.hidden = visibleCount > 0;
      }
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCategory = btn.getAttribute('data-hubdb-filter') || 'all';
        filterBtns.forEach(function (b) {
          var isSelected = b === btn;
          b.classList.toggle('is-active', isSelected);
          b.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
        });
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        searchTerm = searchInput.value.trim().toLowerCase();
        applyFilters();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        activeCategory = 'all';
        searchTerm = '';
        if (searchInput) {
          searchInput.value = '';
        }
        filterBtns.forEach(function (b) {
          var isAll = b.getAttribute('data-hubdb-filter') === 'all';
          b.classList.toggle('is-active', isAll);
          b.setAttribute('aria-pressed', isAll ? 'true' : 'false');
        });
        applyFilters();
      });
    }

    applyFilters();
  }

  function loadJsonDirectory(dir) {
    var jsonUrl = dir.getAttribute('data-json-url');
    var grid = dir.querySelector('[data-hubdb-grid]');
    var filtersWrap = dir.querySelector('[data-hubdb-filters]');
    var emptyEl = dir.querySelector('[data-hubdb-empty]');

    if (!jsonUrl || !grid) {
      return;
    }

    var colMap = {};
    var imageMap = {};
    try {
      colMap = JSON.parse(dir.getAttribute('data-col-map') || '{}');
      imageMap = JSON.parse(dir.getAttribute('data-image-map') || '{}');
    } catch (err) {
      colMap = {
        title: 'name',
        category: 'category',
        description: 'description',
        image: 'image',
        meta: 'location',
        link: 'url',
        limit: 50,
        cta: 'View Details'
      };
    }

    fetch(jsonUrl)
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Failed to load directory data');
        }
        return response.json();
      })
      .then(function (records) {
        if (!Array.isArray(records)) {
          return;
        }

        var limit = parseInt(colMap.limit, 10) || 50;
        var sliced = records.slice(0, limit);
        var uniqueCats = [];

        grid.innerHTML = '';

        sliced.forEach(function (raw, idx) {
          var normalized = normalizeRecord(raw, colMap, imageMap, idx);
          normalized.categories.forEach(function (cat) {
            if (uniqueCats.indexOf(cat) === -1) {
              uniqueCats.push(cat);
            }
          });
          grid.appendChild(
            buildCardElement(normalized, colMap.cta || 'View Details', idx)
          );
        });

        if (filtersWrap) {
          uniqueCats.forEach(function (cat) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'hubdb-directory__filter-btn';
            btn.setAttribute('data-hubdb-filter', cat.toLowerCase());
            btn.setAttribute('aria-pressed', 'false');
            btn.textContent = cat;
            filtersWrap.appendChild(btn);
          });
        }

        bindFilters(dir);

        if (window.HustlerUI && typeof window.HustlerUI.refreshScrollAnimations === 'function') {
          window.HustlerUI.refreshScrollAnimations();
        }
      })
      .catch(function () {
        if (emptyEl) {
          emptyEl.hidden = false;
        }
      });
  }

  directories.forEach(function (dir) {
    var mode = dir.getAttribute('data-source-mode');
    if (mode === 'json') {
      loadJsonDirectory(dir);
    } else {
      bindFilters(dir);
    }
  });
})();
