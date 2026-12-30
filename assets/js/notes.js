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
