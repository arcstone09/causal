(() => {
  const btn = document.querySelector('.scheme-btn');
  const toggle = document.getElementById('lightSwitch');
  // Brewm sets data-scheme when restoring a saved preference. Keep its contrast choice.
  if (toggle && !document.body.dataset.scheme) {
    toggle.checked = true;
    setColor();
  }
  if (btn && toggle) {
    btn.hidden = false;
    btn.onclick = () => {
      toggle.click();
      try {
        localStorage.scheme = toggle.checked ? 'dark' : 'light';
        localStorage.contrast = document.getElementById('moreContrast')?.checked ? 'more' :
          (document.getElementById('lessContrast')?.checked ? 'less' : 'default');
      } catch {}
    };
  }
  const korean = document.documentElement.lang.startsWith('ko');
  // Leave inline illustrations and images with an author-supplied link alone.
  for (const image of document.querySelectorAll('#content p > img[width][height]:only-child')) {
    if (image.parentElement.textContent.trim() || image.closest('a')) continue;
    const zoom = document.createElement('a');
    zoom.className = 'original-image';
    zoom.href = image.src;
    zoom.target = '_blank';
    zoom.rel = 'noopener';
    const action = korean ? '새 탭에서 원본 보기' : 'View full size in a new tab';
    zoom.setAttribute('aria-label', image.alt ? action + ' · ' + image.alt : action);
    image.replaceWith(zoom);
    zoom.append(image);
  }
  // Only wide tables should be tab stops. MathJax can change width after load.
  const tables = document.querySelectorAll('#content .table-scroll > table');
  if (tables.length && 'ResizeObserver' in window) {
    const hint = korean ? '좌우로 스크롤' : 'Scroll horizontally';
    const watch = new ResizeObserver(entries => {
      for (const {target} of entries) {
        const frame = target.closest('.table-scroll');
        if (frame.scrollWidth > frame.clientWidth + 1) {
          frame.tabIndex = 0;
          frame.setAttribute('role', 'region');
          frame.setAttribute('aria-label', hint);
        } else {
          for (const attr of ['tabindex', 'role', 'aria-label']) frame.removeAttribute(attr);
        }
      }
    });
    for (const table of tables) {
      watch.observe(table);
      watch.observe(table.parentElement);
    }
  }
  // Keep the same heading links in the left margin and in the mobile disclosure.
  function watchContents(toc) {
    const nav = toc.querySelector('nav');
    const summary = toc.querySelector('summary');
    const caption = toc.querySelector('.toc-current');
    const entries = [...nav.querySelectorAll('a[href^="#"]')].map(link => ({
      link, heading: document.getElementById(decodeURIComponent(link.hash.slice(1)))
    })).filter(entry => entry.heading);
    if (!entries.length) return;
    const wide = window.matchMedia('(min-width: 980px)');
    const header = document.querySelector('.journal-nav');
    let active, frame;
    function revealCurrent() {
      if (!toc.open || !active) return;
      const area = nav.getBoundingClientRect();
      const box = active.link.getBoundingClientRect();
      if (box.bottom > area.bottom || box.top < area.top) {
        nav.scrollTop += box.top - area.top - (area.height - box.height) * .45;
      }
    }
    function update() {
      frame = null;
      // The header height and line heights can change with the reader's settings.
      const inset = header.offsetHeight + (wide.matches ? 0 : summary.offsetHeight);
      const line = inset + Math.min(95, innerHeight * .12);
      let section;
      for (const entry of entries) {
        if (entry.heading.getBoundingClientRect().top > line) break;
        section = entry;
      }
      if (section === active) return;
      active?.link.removeAttribute('aria-current');
      active = section;
      active?.link.setAttribute('aria-current', 'location');
      caption.textContent = active?.link.textContent.trim() || '';
      if (wide.matches && !nav.matches(':focus-within, :hover')) revealCurrent();
    }
    function queueUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function layout() {
      toc.open = wide.matches;
      queueUpdate();
    }
    layout();
    wide.addEventListener('change', layout);
    window.addEventListener('scroll', queueUpdate, {passive: true});
    window.addEventListener('resize', queueUpdate);
    window.addEventListener('load', queueUpdate);
    if ('ResizeObserver' in window) new ResizeObserver(queueUpdate).observe(document.getElementById('content'));
    toc.addEventListener('toggle', revealCurrent);
    toc.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !toc.open) return;
      toc.open = false;
      summary.focus({preventScroll: true});
    });
    document.addEventListener('click', event => {
      if (!wide.matches && toc.open && (!toc.contains(event.target) || event.target.closest('#TableOfContents a'))) {
        toc.open = false;
      }
    });
  }
  const contents = document.getElementById('has-TableOfContents');
  if (contents) watchContents(contents);

  const menu = document.querySelector('.filters');
  if (!menu) return;
  const filters = [...menu.querySelectorAll('button')];
  const rows = [...document.querySelectorAll('[data-genre]')];
  const apply = key => {
    if (!filters.some(b => b.dataset.filter === key)) key = 'all';
    document.querySelectorAll('.languages a').forEach(link => {
      const next = new URL(link.href);
      if (key === 'all') next.searchParams.delete('kind');
      else next.searchParams.set('kind', key);
      link.href = next.href;
    });
    filters.forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === key));
    rows.forEach(row => row.hidden = key !== 'all' && key !== row.dataset.genre);
    document.querySelectorAll('.month').forEach(group => {
      group.hidden = !group.querySelector('[data-genre]:not([hidden])');
    });
    document.querySelector('#empty').hidden = rows.some(r => !r.hidden);
  };
  menu.hidden = false;
  filters.forEach(button => button.onclick = () => {
    const key = button.dataset.filter;
    apply(key);
    const url = new URL(location.href);
    if (key === 'all') url.searchParams.delete('kind');
    else url.searchParams.set('kind', key);
    history.replaceState(null, '', url);
  });
  apply(new URL(location.href).searchParams.get('kind'));
})();
