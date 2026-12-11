'use strict';

(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const root = document.documentElement;
  const baseTitle = document.title;

  const topics = $$('.topic');
  const catalog = $('#catalog');
  const grid = $('#topic-grid');
  const catalogEmpty = $('#catalog-empty');
  const topicView = $('#topic-view');
  const topicCount = $('#topic-count');
  const prevBtn = $('#prev-topic');
  const nextBtn = $('#next-topic');
  const search = $('#topic-search');
  const searchCount = $('#search-count');

  const groups = [
    [1, 5, 'Основы'],
    [6, 9, 'Практика'],
    [10, 14, 'Типы данных'],
    [15, 21, 'Переменные и циклы'],
    [22, 24, 'Объекты Excel'],
  ];

  const groupOf = (num) => {
    const found = groups.find(([from, to]) => num >= from && num <= to);
    return found ? found[2] : '';
  };

  const pad = (num) => String(num).padStart(2, '0');

  const plural = (n) => {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 'тема';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'темы';
    return 'тем';
  };

  /* Тема оформления */
  const themeToggle = $('#theme-toggle');
  const themeMeta = $('meta[name="theme-color"]');

  const syncTheme = () => {
    const dark = root.dataset.theme === 'dark';
    if (themeMeta) themeMeta.setAttribute('content', dark ? '#0f0b0b' : '#5c1024');
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(dark));
      themeToggle.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
    }
  };

  try {
    const saved = localStorage.getItem('nedovodieva-vba-theme');
    if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;
  } catch (error) { /* тема по умолчанию — светлая */ }
  syncTheme();

  themeToggle?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('nedovodieva-vba-theme', root.dataset.theme); } catch (error) { /* игнорируем */ }
    syncTheme();
  });

  /* Панель навигации и журнальное оглавление */
  const rail = $('#rail');
  const railToggle = $('#rail-toggle');
  const railClose = $('#rail-close');
  const railBackdrop = $('#rail-backdrop');
  const railNav = $('#side-index');
  const shellCrumb = $('#shell-crumb');
  const railEntries = [];
  const railGroups = [];
  const tocEntries = [];
  const tocGroups = [];

  const mediaPills = (section) => {
    const hasVideo = Boolean($('video', section));
    const hasScheme = Boolean($('img[src*="scheme-"]', section));
    const hasCode = Boolean($('.codeblock', section));
    const labels = [hasScheme ? 'инфографика' : 'иллюстрация'];
    if (hasCode) labels.push('код');
    if (hasVideo) labels.push('видео');
    return labels.map((label) => {
      const pill = document.createElement('span');
      pill.className = 'media-pill' + (label === 'видео' ? ' media-pill--video' : '');
      pill.textContent = label;
      return pill;
    });
  };

  groups.forEach(([from, to, label]) => {
    const railGroup = document.createElement('div');
    railGroup.className = 'rail-group';
    const railTitle = document.createElement('p');
    railTitle.className = 'rail-group__title';
    railTitle.textContent = label;
    railGroup.append(railTitle);
    railNav.append(railGroup);
    const railLinks = [];

    const tocGroup = document.createElement('section');
    tocGroup.className = 'toc__group';
    const tocHead = document.createElement('header');
    tocHead.className = 'toc__group-head';
    const range = document.createElement('span');
    range.className = 'toc__range';
    range.textContent = `${pad(from)}—${pad(to)}`;
    const tocLabel = document.createElement('h2');
    tocLabel.className = 'toc__label';
    tocLabel.textContent = label;
    tocHead.append(range, tocLabel);
    const rows = document.createElement('div');
    rows.className = 'toc__rows';
    tocGroup.append(tocHead, rows);
    grid.append(tocGroup);
    const tocRows = [];

    for (let num = from; num <= to; num += 1) {
      const section = topics.find((item) => item.id === `tema-${num}`);
      if (!section) continue;
      const title = $('h2', section).textContent.trim();
      const searchTitle = `${num}. ${title}`.toLowerCase();

      const railLink = document.createElement('a');
      railLink.className = 'rail-link';
      railLink.href = `#${section.id}`;
      railLink.dataset.num = String(num);
      railLink.dataset.title = searchTitle;
      const railNum = document.createElement('span');
      railNum.className = 'rail-link__num';
      railNum.textContent = pad(num);
      const railName = document.createElement('span');
      railName.className = 'rail-link__title';
      railName.textContent = title;
      railLink.append(railNum, railName);
      railGroup.append(railLink);
      const railEntry = { node: railLink, title: searchTitle, num };
      railEntries.push(railEntry);
      railLinks.push(railEntry);

      const row = document.createElement('a');
      row.className = 'toc-row';
      row.href = `#${section.id}`;
      row.dataset.title = searchTitle;
      row.dataset.num = String(num);

      const rowNum = document.createElement('span');
      rowNum.className = 'toc-row__num';
      rowNum.textContent = pad(num);

      const rowMain = document.createElement('span');
      rowMain.className = 'toc-row__main';
      const rowTitle = document.createElement('span');
      rowTitle.className = 'toc-row__title';
      rowTitle.textContent = title;
      const rowTags = document.createElement('span');
      rowTags.className = 'toc-row__tags';
      const rowTag = document.createElement('span');
      rowTag.className = 'toc-row__tag';
      rowTag.textContent = groupOf(num);
      rowTags.append(rowTag);
      if (num === 4) {
        row.classList.add('is-mine');
        const badge = document.createElement('span');
        badge.className = 'toc-row__badge';
        badge.textContent = 'моя тема';
        rowTags.append(badge);
      }
      rowMain.append(rowTitle, rowTags);

      const rowMedia = document.createElement('span');
      rowMedia.className = 'toc-row__media';
      rowMedia.append(...mediaPills(section));

      const rowArrow = document.createElement('span');
      rowArrow.className = 'toc-row__arrow';
      rowArrow.setAttribute('aria-hidden', 'true');
      rowArrow.textContent = '→';

      row.append(rowNum, rowMain, rowMedia, rowArrow);
      rows.append(row);
      const tocEntry = { node: row, title: searchTitle, group: tocGroup };
      tocEntries.push(tocEntry);
      tocRows.push(tocEntry);
    }

    railGroups.push({ node: railGroup, entries: railLinks });
    tocGroups.push({ node: tocGroup, entries: tocRows });
  });

  const filterCatalog = () => {
    const query = search.value.trim().toLowerCase();
    let visible = 0;

    tocEntries.forEach((entry) => {
      const match = query === '' || entry.title.includes(query);
      entry.node.hidden = !match;
      if (match) visible += 1;
    });

    tocGroups.forEach((group) => {
      group.node.hidden = group.entries.every((entry) => entry.node.hidden);
    });

    railEntries.forEach((entry) => {
      entry.node.hidden = query !== '' && !entry.title.includes(query);
    });

    railGroups.forEach((group) => {
      group.node.hidden = group.entries.every((entry) => entry.node.hidden);
    });

    searchCount.textContent = query === ''
      ? `${tocEntries.length} ${plural(tocEntries.length)}`
      : `Найдено: ${visible} из ${tocEntries.length}`;
    catalogEmpty.hidden = !(query !== '' && visible === 0);
  };

  search.addEventListener('input', filterCatalog);

  /* Мобильная панель */
  const closeRail = () => {
    rail.classList.remove('is-open');
    document.body.classList.remove('rail-open');
    railBackdrop.hidden = true;
    railToggle.setAttribute('aria-expanded', 'false');
  };

  const openRail = () => {
    rail.classList.add('is-open');
    document.body.classList.add('rail-open');
    railBackdrop.hidden = false;
    railToggle.setAttribute('aria-expanded', 'true');
    railClose.focus();
  };

  railToggle.addEventListener('click', () => {
    if (rail.classList.contains('is-open')) closeRail();
    else openRail();
  });
  railClose.addEventListener('click', closeRail);
  railBackdrop.addEventListener('click', closeRail);
  railNav.addEventListener('click', (event) => {
    if (event.target.closest('a[href^="#tema-"]')) closeRail();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && rail.classList.contains('is-open')) closeRail();
  });
  window.matchMedia('(min-width: 1025px)').addEventListener('change', (event) => {
    if (event.matches) closeRail();
  });

  /* Переключение каталог / тема */
  let current = 0;

  const showCatalog = () => {
    topics.forEach((section) => section.classList.remove('is-active'));
    document.body.dataset.view = 'catalog';
    catalog.hidden = false;
    topicView.hidden = true;
    current = 0;
    document.title = baseTitle;
    shellCrumb.textContent = 'Каталог тем';
    railEntries.forEach((entry) => {
      entry.node.classList.remove('is-current');
      entry.node.removeAttribute('aria-current');
    });
    closeRail();
  };

  const showTopic = (num) => {
    const section = topics.find((item) => item.id === `tema-${num}`);
    if (!section) {
      showCatalog();
      return;
    }

    current = num;
    topics.forEach((item) => item.classList.toggle('is-active', item === section));
    document.body.dataset.view = 'topic';
    catalog.hidden = true;
    topicView.hidden = false;
    topicCount.textContent = `${pad(num)} / ${topics.length}`;
    shellCrumb.textContent = `Тема ${pad(num)} из ${topics.length}`;
    const mediaBar = $('#topic-media');
    if (mediaBar) {
      const theory = document.createElement('span');
      theory.className = 'media-pill';
      theory.textContent = 'теория';
      mediaBar.replaceChildren(theory, ...mediaPills(section));
    }
    railEntries.forEach((entry) => {
      const active = entry.num === num;
      entry.node.classList.toggle('is-current', active);
      if (active) entry.node.setAttribute('aria-current', 'page');
      else entry.node.removeAttribute('aria-current');
    });
    prevBtn.disabled = num === 1;
    nextBtn.disabled = num === topics.length;
    document.title = `${$('h2', section).textContent.trim()} — СРС 1.4 | Недоводиева Александра`;
    closeRail();
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const route = () => {
    const match = location.hash.match(/^#tema-(\d+)$/);
    if (match) {
      showTopic(Number(match[1]));
      return;
    }
    showCatalog();
    if (location.hash === '#catalog') catalog.scrollIntoView({ block: 'start' });
    if (location.hash === '#top') window.scrollTo({ top: 0, behavior: 'auto' });
  };

  window.addEventListener('hashchange', route);
  route();

  prevBtn.addEventListener('click', () => {
    if (current > 1) location.hash = `#tema-${current - 1}`;
  });

  nextBtn.addEventListener('click', () => {
    if (current > 0 && current < topics.length) location.hash = `#tema-${current + 1}`;
  });

  /* Увеличение иллюстраций */
  const modal = $('#img-modal');
  const modalImg = $('#modal-img');
  const modalCaption = $('#modal-caption');
  const modalClose = $('.modal__close', modal);
  let lastFocus = null;

  const openModal = (img, caption) => {
    modalImg.src = img.currentSrc || img.src;
    modalImg.alt = img.alt || '';
    modalCaption.textContent = caption || '';
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('is-locked');
    modalClose.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove('is-locked');
    if (lastFocus) lastFocus.focus();
  };

  $$('.figure__zoom').forEach((button) => {
    button.addEventListener('click', () => {
      const img = $('img', button);
      const figure = button.closest('figure');
      const caption = $('figcaption', figure);
      if (img) openModal(img, caption ? caption.textContent.trim() : '');
    });
  });

  $$('[data-modal-close]', modal).forEach((item) => item.addEventListener('click', closeModal));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) closeModal();
  });

  /* Кнопка «наверх» */
  const toTop = $('#to-top');

  const syncToTop = () => {
    toTop.hidden = window.scrollY < 600;
  };

  window.addEventListener('scroll', syncToTop, { passive: true });
  syncToTop();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();
