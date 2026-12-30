(() => {
  const byId = id => document.getElementById(id);
  const panel = byId('visitors');
  if (!panel) return;
  const ko = document.documentElement.lang.startsWith('ko');
  const discussion = byId('discussion');
  const slug = discussion?.dataset.article || '';
  const form = byId('comment-form');
  const comments = byId('comment-list');
  const more = byId('more-comments');
  const count = byId('visit-count');
  const options = byId('visit-options');
  const exclude = byId('visit-exclude');
  const storageKey = 'dox:v1:';
  const actorKey = 'author:' + slug;
  const text = (k, e) => ko ? k : e;
  const fmt = new Intl.NumberFormat('en-US');
  const stamp = new Intl.DateTimeFormat(ko ? 'ko-KR' : 'en-US', {dateStyle:'medium', timeStyle:'short'});
  const kst = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
  const randomKey = () => Array.from(crypto.getRandomValues(new Uint8Array(32)),
    v => v.toString(16).padStart(2, '0')).join('');
  const get = k => { try { return localStorage.getItem(storageKey + k) } catch { return null } };
  const save = (k, v) => {
    try {
      if (v === null) localStorage.removeItem(storageKey + k);
      else localStorage.setItem(storageKey + k, v);
      return true;
    } catch { return false }
  };
  const notify = (el, msg) => {
    el.textContent = msg || '';
    el.hidden = !msg;
  };
  const messages = {
    invalid: text('이름과 댓글 내용을 확인해 주세요.', 'Check the name and comment.'),
    not_owner: text('댓글을 작성한 브라우저에서만 삭제할 수 있습니다.', 'Only the original browser can delete this comment.'),
    slow_down: text('잠시 후 다시 시도해 주세요. 같은 댓글은 연속으로 등록할 수 없습니다.', 'Please wait before posting again. Duplicate comments are limited.'),
    unavailable: text('연결하지 못했습니다. 잠시 후 다시 시도해 주세요.', 'Could not connect. Please try again in a moment.'),
    storage: text('이 기능에는 브라우저의 사이트 데이터 저장 권한이 필요합니다.', 'Allow this site to store data in your browser to use this feature.')
  };
  async function api(payload) {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 14000);
    try {
      const res = await fetch(panel.dataset.url, {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload),
        credentials:'omit', referrerPolicy:'no-referrer', signal:stop.signal
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || 'unavailable');
      return data;
    } finally { clearTimeout(timer) }
  }

  // New daily ID at midnight in Seoul. Writing a comment uses a separate, article-specific key.
  function takeExclusionLink() {
    if (location.hash !== '#exclude-visits') return false;
    save('exclude', '1');
    history.replaceState(history.state, '', location.pathname + location.search);
    return true;
  }
  let ownLink = takeExclusionLink();
  byId('unified-footer')?.append(panel);
  function renderVisits(data) {
    byId('retry-count').hidden = true;
    byId('visits-today').textContent = fmt.format(data.today);
    byId('visits-total').textContent = fmt.format(data.total);
    exclude.checked = get('exclude') === '1';
    panel.hidden = false;
  }
  function showOptions(open) {
    count.setAttribute('aria-expanded', String(open));
    options.hidden = !open;
  }
  count.addEventListener('click', () => showOptions(options.hidden));
  let finishedDay;
  let counting = false;
  let pending = false;
  function applyPreference() {
    if (counting) pending = true;
    else measure(finishedDay === undefined);
  }
  window.addEventListener('hashchange', () => {
    if (takeExclusionLink()) {
      ownLink = true;
      applyPreference();
    }
  });
  byId('retry-count').addEventListener('click', applyPreference);
  async function measure(first = false) {
    if (counting) return;
    counting = true;
    exclude.disabled = true;
    const day = kst();
    const ignored = get('exclude') === '1';
    try {
      const prepare = () => {
        const entry = get('visit')?.split('/');
        let visitor = entry?.[0] === day && /^[a-f0-9]{64}$/.test(entry[1]) ? entry[1] : null;
        if (!ignored && !visitor) {
          const key = randomKey();
          if (save('visit', day + '/' + key)) visitor = key;
        }
        return visitor;
      };
      const visitor = navigator.locks ? await navigator.locks.request(storageKey + 'visit', prepare) : prepare();
      const action = !visitor ? 'get' : ignored ? 'exclude' : 'visit';
      const payload = {action, visitor};
      if (first && slug) Object.assign(payload, {slug, actor:get(actorKey)});
      const data = await api(payload);
      if (ignored) save('visit', null);
      finishedDay = data.date;
      renderVisits(data);
      if (first && discussion) renderDiscussion(data);
      notify(byId('visit-notice'), !ignored && !visitor ? messages.storage : '');
    } catch {
      if (first && discussion) {
        discussion.hidden = false;
        discussion.classList.add('unavailable');
        notify(byId('comment-notice'), messages.unavailable);
        byId('retry-feedback').hidden = false;
      }
      // Keep the browser opt-out available even if the service is offline.
      byId('visits-today').textContent = '—';
      byId('visits-total').textContent = '—';
      exclude.checked = get('exclude') === '1';
      panel.hidden = false;
      byId('retry-count').hidden = false;
      notify(byId('visit-notice'), messages.unavailable);
    } finally {
      counting = false;
      exclude.disabled = false;
      if (ownLink) {
        ownLink = false;
        showOptions(true);
        panel.scrollIntoView({block:'center', behavior:'instant'});
      }
      if (pending) {
        pending = false;
        applyPreference();
      }
    }
  }
  exclude.addEventListener('change', () => {
    if (!save('exclude', exclude.checked ? '1' : null)) {
      exclude.checked = !exclude.checked;
      notify(byId('visit-notice'), messages.storage);
      return;
    }
    applyPreference();
  });
  function checkDay() {
    if (!document.hidden && kst() !== finishedDay) measure(finishedDay === undefined);
  }
  window.addEventListener('storage', e => {
    if (e.key === storageKey + 'exclude') applyPreference();
  });
  document.addEventListener('visibilitychange', checkDay);
  window.addEventListener('pageshow', e => { if (e.persisted) checkDay() });
  function setMidnightCheck() {
    const untilMidnight = 86400000 - ((Date.now() + 9 * 3600000) % 86400000);
    setTimeout(() => { checkDay(); setMidnightCheck() }, untilMidnight + 500);
  }

  function showComment(item) {
    const li = document.createElement('li');
    li.dataset.id = item.id;
    const meta = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = item.name || text('익명','Anonymous');
    const time = document.createElement('time');
    time.dateTime = item.created;
    time.textContent = stamp.format(new Date(item.created));
    meta.append(name,time);
    if (item.mine) {
      const del = document.createElement('button');
      del.type = 'button';
      del.textContent = text('삭제','Delete');
      del.addEventListener('click', () => {
        if (confirm(text('이 댓글을 삭제할까요?', 'Delete this comment?'))) act('remove', {id:item.id});
      });
      meta.append(del);
    }
    const body = document.createElement('p');
    body.dir = 'auto';
    body.textContent = item.message;
    li.append(meta,body);
    comments.append(li);
  }
  function renderDiscussion(data, mode = 'first') {
    discussion.hidden = false;
    discussion.classList.remove('unavailable');
    byId('retry-feedback').hidden = true;
    for (const button of discussion.querySelectorAll('[data-kind]')) {
      const item = data.reactions[button.dataset.kind];
      button.querySelector('.n').textContent = fmt.format(item?.count || 0);
      button.setAttribute('aria-pressed',String(!!item?.active));
    }
    const unchanged = byId('comment-count').textContent === fmt.format(data.count);
    byId('comment-count').textContent = fmt.format(data.count);
    if (mode === 'react' && unchanged) return;
    if (mode !== 'more') comments.replaceChildren();
    for (const c of data.comments) showComment(c);
    more.hidden = comments.childElementCount >= data.count || data.comments.length < 20;
  }
  let updating = false;
  async function act(action, extra) {
    if (updating) return;
    updating = true;
    const notice = byId('comment-notice');
    const busy = [...discussion.querySelectorAll('button')];
    busy.forEach(b => b.disabled = true);
    notify(notice, '');
    try {
      let actor = get(actorKey);
      if (!actor && (action === 'comment' || action === 'react')) {
        actor = randomKey();
        if (!save(actorKey,actor)) throw new Error('storage');
      }
      const data = await api({action, slug, actor, ...extra});
      renderDiscussion(data, action === 'get' ? 'more' : action);
      if (action === 'comment') {
        form.elements.message.value = '';
        notify(notice, text('댓글을 등록했습니다.', 'Comment posted.'));
      }
      if (action === 'remove') notify(notice, text('댓글을 삭제했습니다.', 'Comment deleted.'));
    } catch (error) { notify(notice,messages[error.message] || messages.unavailable) }
    finally { updating = false; busy.forEach(b => b.disabled = false) }
  }
  if (discussion) {
    discussion.querySelectorAll('[data-kind]').forEach(b => b.addEventListener('click', () => {
      act('react', {kind:b.dataset.kind, active:b.getAttribute('aria-pressed') !== 'true'});
    }));
    more.addEventListener('click', () => act('get',{before:comments.lastElementChild.dataset.id}));
    byId('retry-feedback').addEventListener('click', () => {
      notify(byId('comment-notice'), '');
      measure(true);
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const {name,message,website} = form.elements;
      if (!message.value.trim()) { message.focus(); return }
      act('comment', {name:name.value.trim(),message:message.value.trim(),website:website.value});
    });
    form.elements.message.addEventListener('keydown', e => {
      if (!e.isComposing && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) form.requestSubmit();
    });
  }
  setMidnightCheck();
  checkDay();
})();
