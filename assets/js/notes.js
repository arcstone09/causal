(() => {
  const btn = document.querySelector('.scheme-btn');
  const toggle = document.getElementById('lightSwitch');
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
