import {exhaustiveLimit, hasCycle, independences} from './dag-model.js';
import {drawing} from './dag-drawing.js';

const ko = document.documentElement.lang.startsWith('ko');
const t = (a, b) => ko ? a : b;
const lab = document.querySelector('#dag-lab');
const editor = lab.querySelector('.dag-editor');
const dialog = document.querySelector('.dag-dialog');
const find = selector => editor.querySelector(selector);
const canvas = find('.dag-svg'), field = find('.dag-field');
const nameInput = find('.dag-name'), scope = find('.dag-scope');
const example = find('.dag-example'), givenBox = find('.dag-given');
const panel = find('.dag-results');
const info = find('.dag-info'), hint = find('#dag-hint'), actions = find('.dag-actions');
const view = drawing(field);
const edgeTypes = ['directed', 'undirected', 'bidirected'];
const icons = {
  blank: 'M13 3H5v18h14V9Zm0 0v6h6M9 14h6m-3-3v6',
  move: 'M5 3l14 10-7 1-4 7Z',
  node: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12h8m-4-4v8',
  directed: 'M2 12h19m-6-6 6 6-6 6',
  undirected: 'M4 12h16M5 12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0M22 12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
  bidirected: 'M2 12h20M8 6l-6 6 6 6m8-12 6 6-6 6',
  undo: 'M9 5 3 11l6 6M4 11h10q6 0 6 7',
  redo: 'M15 5l6 6-6 6m5-6H10q-6 0-6 7',
  remove: 'M3 6h18m-12 0V3h6v3m-10 0 1 15h12l1-15m-9 4v7m4-7v7',
  expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  close: 'M5 5l14 14M5 19 19 5',
  fit: 'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  plus: 'M5 12h14m-7-7v14', minus: 'M5 12h14',
  info: 'M7.5 8C7 2 17 2 16.5 8 16 11 12 11 12 15M12 19.5v.3',
  edit: 'M4 16 17 3l4 4L8 20l-5 1Zm10-10 4 4',
  reverse: 'M3 8h17l-4-4m5 12H4l4 4'
};
function button(parent, icon, label, run, text = '') {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.icon = icon;
  b.title = label;
  b.setAttribute('aria-label', label);
  // Only fixed SVG paths go through innerHTML. User labels always use textContent.
  b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons[icon] + '"/></svg>';
  if (text) {
    const span = document.createElement('span');
    span.textContent = text;
    b.append(span);
  }
  b.addEventListener('click', run);
  parent.append(b);
  return b;
}

function sample(key) {
  const examples = {
    blank: ['', [], []],
    butterfly: ['ABMXY', [[-167,-75],[157,-94],[-6,-4],[-134,91],[180,76]],
      [[0,2,'directed',-12],[1,2,'directed',13],[0,3,'directed',18],[1,4,'directed',-18],[2,3,'directed',-10],[2,4,'directed',13]]],
    diamond: ['XABY', [[-172,0],[0,-84],[0,84],[172,0]], [[0,1],[0,2],[1,3],[2,3]]],
    chain: ['XMY', [[-155,0],[0,0],[155,0]], [[0,1],[1,2]]],
    fork: ['XZY', [[-155,62],[0,-62],[155,62]], [[1,0],[1,2]]],
    collider: ['XMY', [[-155,-62],[0,62],[155,-62]], [[0,1],[2,1]]],
    undirected: ['XZY', [[-155,0],[0,0],[155,0]], [[0,1,'undirected'],[1,2,'undirected']]],
    latent: ['XMY', [[-155,-62],[0,62],[155,-62]], [[0,1,'bidirected'],[2,1]]]
  };
  const [names, coords, edges] = examples[key];
  return {
    nodes: coords.map(([x,y], i) => ({name: names[i], x, y})),
    edges: edges.map(([from,to,type = 'directed',bend = 0]) => ({from, to, type, bend}))
  };
}

const storageKey = 'dox.dag.v1';
let graph = sample('butterfly');
try {
  const saved = JSON.parse(sessionStorage.getItem(storageKey));
  if (saved && Array.isArray(saved.nodes) && Array.isArray(saved.edges) &&
      saved.nodes.every(n => typeof n.name === 'string' && Number.isFinite(n.x) && Number.isFinite(n.y)) &&
      saved.edges.every(e => saved.nodes[e.from] && saved.nodes[e.to] && edgeTypes.includes(e.type) && Number.isFinite(e.bend)) &&
      !hasCycle(saved)) graph = saved;
} catch {}
const past = [], future = [];
let node = null, edge = null, mode = 'move', given = [], pinned, editing = null, noticeTimer;
const modes = {};
for (const [key, label, short] of [
  ['move', t('선택 및 이동 (V)', 'Select and move (V)'), t('이동', 'Move')],
  ['node', t('노드 추가 (N)', 'Add node (N)'), t('노드', 'Node')],
  ['directed', t('방향 엣지 (D)', 'Directed edge (D)'), t('방향', 'Arrow')],
  ['undirected', t('무방향 엣지 (U)', 'Undirected edge (U)'), t('무방향', 'Line')],
  ['bidirected', t('양방향 엣지 (B)', 'Bidirected edge (B)'), t('양방향', 'Both')]
]) {
  modes[key] = button(find('.dag-draw'), key, label, () => choose(key), short);
}
const undo = button(find('.dag-history'), 'undo', t('실행 취소', 'Undo'), () => restore(past, future));
const redo = button(find('.dag-history'), 'redo', t('다시 실행', 'Redo'), () => restore(future, past));
const remove = button(find('.dag-history'), 'remove', t('선택 삭제', 'Delete selection'), removeSelection);
const blank = button(find('.dag-project'), 'blank', t('빈 그래프로 시작', 'Start a blank graph'), () => loadSample('blank'), t('새로 그리기', 'New graph'));
find('.dag-project').prepend(blank);
const expand = button(find('.dag-project'), 'expand', t('크게 보기', 'Expand editor'), () => {
  dialog.append(editor);
  dialog.showModal();
  expand.hidden = true;
  collapse.hidden = false;
  collapse.focus();
  resetLayout();
});
const collapse = button(find('.dag-project'), 'close', t('작게 보기', 'Exit expanded view'), () => dialog.close());
collapse.hidden = true;
dialog.addEventListener('close', () => {
  lab.append(editor);
  collapse.hidden = true;
  expand.hidden = false;
  expand.focus({preventScroll:true});
  resetLayout();
});
const help = button(find('.dag-summary'), 'info', t('판정 기준과 사용법', 'Reading the results'), () => {
  info.hidden = false;
  help.setAttribute('aria-expanded', 'true');
  dismiss.focus({preventScroll: true});
});
const dismiss = button(find('.dag-info-title'), 'close', t('닫기', 'Close'), () => {
  info.hidden = true;
  help.setAttribute('aria-expanded', 'false');
  help.focus({preventScroll: true});
});
button(find('.dag-zoom'), 'minus', t('축소', 'Zoom out'), () => view.zoom(1/1.22));
button(find('.dag-zoom'), 'fit', t('화면에 맞추기', 'Fit to view'), resetLayout);
button(find('.dag-zoom'), 'plus', t('확대', 'Zoom in'), () => view.zoom(1.22));
const rename = button(actions, 'edit', t('이름 변경', 'Rename'), editName, t('이름 변경', 'Rename'));
const changeType = find('.dag-edge-type');
changeType.onchange = () => {
  const {from, to} = graph.edges[edge];
  connect(from, to, changeType.value);
};
const reverse = button(actions, 'reverse', t('방향 뒤집기', 'Reverse arrow'), () => {
  const {from, to} = graph.edges[edge];
  connect(to, from, 'directed');
}, t('방향 뒤집기', 'Reverse'));
const straighten = button(actions, 'undirected', t('직선으로', 'Straighten'), () => {
  const before = snapshot();
  graph.edges[edge].bend = 0;
  view.move();
  record(before);
  controls();
}, t('직선으로', 'Straighten'));

function notify(message) {
  const notice = find('.dag-notice');
  clearTimeout(noticeTimer);
  notice.textContent = message;
  notice.hidden = false;
  noticeTimer = setTimeout(() => notice.hidden = true, 2800);
}
function controls() {
  field.dataset.mode = mode;
  for (const [key, b] of Object.entries(modes)) b.setAttribute('aria-pressed', mode === key);
  remove.disabled = node === null && edge === null;
  undo.disabled = !past.length;
  redo.disabled = !future.length;
  const selected = graph.edges[edge];
  rename.hidden = node === null || mode !== 'move';
  changeType.parentElement.hidden = !selected;
  if (selected) changeType.value = selected.type;
  reverse.hidden = selected?.type !== 'directed';
  straighten.hidden = !selected?.bend;
  actions.hidden = rename.hidden && !selected;
  hint.hidden = !actions.hidden;
  hint.textContent = mode === 'move'
    ? t('드래그로 이동 · 두 번 눌러 추가 및 이름 변경', 'Drag to move · Double-click to add or rename')
    : mode === 'node' ? t('빈 곳을 눌러 노드를 추가하세요.', 'Click empty space to add a node.')
    : node === null ? t('두 노드를 차례로 누르거나 연결할 곳까지 끌어보세요.', 'Select two nodes or drag from one to the other.')
      : t('연결할 노드를 선택하세요.', 'Choose the other node.');
  find('.dag-empty').hidden = !!graph.nodes.length;
  highlight();
}
function highlight(row = pinned) {
  view.highlight(node, edge, row || (scope.value === 'given' ? {z:given} : null));
}
function select(n = null, e = null) {
  node = n;
  edge = e;
  pinned = null;
  panel.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
  controls();
}
function choose(key) {
  mode = key;
  lastTap = null;
  select();
}
function snapshot() {
  return JSON.stringify(graph);
}
function record(before) {
  const after = snapshot();
  if (before === after) return;
  past.push(before);
  if (past.length > 70) past.shift();
  future.length = 0;
  try { sessionStorage.setItem(storageKey, after); } catch {}
  undo.disabled = false;
  redo.disabled = true;
}
function refresh(fit = false) {
  view.render(graph);
  analyze();
  controls();
  if (fit) view.fit();
}
function restore(source, dest) {
  if (!source.length) return;
  dest.push(snapshot());
  graph = JSON.parse(source.pop());
  try { sessionStorage.setItem(storageKey, snapshot()); } catch {}
  mode = 'move';
  given = [];
  node = edge = null;
  refresh(true);
}
example.onchange = () => loadSample(example.value);
function loadSample(key) {
  const before = snapshot();
  graph = sample(key);
  lastTap = null;
  example.value = '';
  node = edge = null;
  given = [];
  mode = graph.nodes.length ? 'move' : 'node';
  scope.value = 'minimal';
  record(before);
  refresh(true);
  canvas.focus({preventScroll:true});
}
function removeSelection() {
  if (node === null && edge === null) return;
  const before = snapshot();
  if (node !== null) {
    const reindex = i => i > node ? i - 1 : i;
    graph.nodes.splice(node, 1);
    graph.edges = graph.edges.filter(e => e.from !== node && e.to !== node)
      .map(e => ({...e, from:reindex(e.from), to:reindex(e.to)}));
    given = given.filter(i => i !== node).map(reindex);
  } else graph.edges.splice(edge, 1);
  node = edge = null;
  record(before);
  refresh();
  canvas.focus({preventScroll:true});
}

function addNode(point, source = null, type = 'directed') {
  if (view.overlaps(null, point)) {
    notify(t('다른 노드에서 조금 더 떨어진 곳을 눌러 주세요.', 'Leave more room between nodes.'));
    return;
  }
  const before = snapshot();
  let i = 0, name;
  do {
    name = String.fromCharCode(65 + i % 26) + (Math.floor(i / 26) || '');
    i++;
  } while (graph.nodes.some(n => n.name === name));
  node = graph.nodes.push({...point, name}) - 1;
  if (source !== null) graph.edges.push({from:source, to:node, type, bend:0});
  edge = null;
  record(before);
  refresh();
  view.reveal(node);
}
function connect(from, to, type) {
  if (from === to) { select(); return; }
  const before = snapshot();
  const index = graph.edges.findIndex(e => (e.from === from && e.to === to) || (e.from === to && e.to === from));
  const old = graph.edges[index];
  const bend = old ? (old.from === from ? old.bend : -old.bend) : 0;
  const next = {from, to, type, bend};
  const edges = graph.edges.slice();
  const at = old ? index : edges.length;
  edges[at] = next;
  if (hasCycle({nodes:graph.nodes, edges})) {
    notify(t('방향 순환이 생겨 연결할 수 없습니다.', 'This arrow would create a directed cycle.'));
    select(null, edge);
    return;
  }
  graph.edges = edges;
  node = null;
  edge = mode === 'move' ? at : null;
  record(before);
  refresh();
}
function editName() {
  if (node === null) return;
  editing = node;
  const {x, y, width} = view.labelCenter(node);
  const w = Math.min(field.clientWidth - 8, Math.max(116, width + 20));
  nameInput.style.width = w + 'px';
  const rect = field.getBoundingClientRect();
  const min = 4 - rect.left, max = innerWidth - rect.left - w - 4;
  nameInput.style.left = Math.max(min, Math.min(max, x - w / 2)) + 'px';
  nameInput.style.top = y - 19 + 'px';
  nameInput.hidden = false;
  nameInput.value = graph.nodes[node].name;
  nameInput.focus({preventScroll:true});
  nameInput.select();
}
nameInput.onblur = () => {
  nameInput.hidden = true;
  const name = nameInput.value.trim().normalize();
  const index = editing;
  editing = null;
  if (index === null || !name || name === graph.nodes[index].name) return;
  if (graph.nodes.some(n => n.name === name)) {
    notify(t('이미 사용 중인 이름입니다.', 'Each node needs a unique name.'));
    return;
  }
  const before = snapshot();
  graph.nodes[index].name = name;
  record(before);
  refresh();
  view.reveal(index);
};
nameInput.onkeydown = e => {
  if (e.isComposing) return;
  if (e.key === 'Enter' || e.key === 'Escape') {
    e.preventDefault();
    if (e.key === 'Escape') editing = null;
    nameInput.blur();
    canvas.focus({preventScroll:true});
  }
};

scope.onchange = analyze;
function analyze() {
  pinned = null;
  const large = graph.nodes.length > exhaustiveLimit;
  scope.querySelector('[value=all]').disabled = large;
  if (large && scope.value === 'all') scope.value = 'minimal';
  scope.querySelector('[value=minimal]').textContent = large
    ? t('쌍별 최소 1개', 'One per pair') : t('최소 조건', 'Minimal sets');
  const fixed = scope.value === 'given';
  const results = independences(graph, scope.value, given);
  const types = new Set(graph.edges.map(e => e.type));
  const mixed = types.has('bidirected') || types.size > 1;
  find('.dag-method').textContent = mixed ? t('확장 DAG', 'Expanded DAG') :
    types.has('undirected') ? t('무방향 분리', 'Separation') : t('d-분리', 'd-separation');
  find('.dag-count').textContent = results.length.toLocaleString();
  givenBox.hidden = !fixed;
  givenBox.replaceChildren();
  if (fixed) {

    graph.nodes.forEach(({name}, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = name;
      b.setAttribute('aria-pressed', given.includes(i));
      b.onclick = () => {
        given = given.includes(i) ? given.filter(k => k !== i) : [...given, i].sort((a,b) => a-b);
        const scroll = givenBox.scrollTop;
        analyze();
        givenBox.querySelectorAll('button')[i].focus({preventScroll:true});
        givenBox.scrollTop = scroll;
      };
      givenBox.append(b);
    });
  }
  highlight();
  const key = [find('.dag-method').textContent, scope.selectedOptions[0].textContent];
  if (large && !fixed) key.push(t('11개 이상은 쌍마다 최소 조건 하나만 표시합니다.', '11+ nodes: one minimal set per pair.'));
  if (types.has('bidirected')) key.push(t('↔ 숨은 공통 원인', '↔ Hidden common cause'));
  if (mixed && types.has('undirected')) key.push(t('— 조건에 둔 공통 결과', '— Conditioned common effect'));
  find('.dag-method').textContent = key.join(' · ');
  find('.dag-options').classList.toggle('is-active', scope.value !== 'minimal');
  panel.replaceChildren();
  panel.scrollTop = 0;
  panel.classList.remove('more-below');
  if (!graph.nodes.length) return;
  if (!results.length) {
    const message = document.createElement('div');
    message.className = 'dag-none';
    message.textContent = graph.nodes.length - (fixed ? given.length : 0) < 2
      ? t('비교할 노드가 부족해요.', 'Too few variables.')
      : t('유도되는 독립식 없음', 'No implied independencies');
    panel.append(message);
    return;
  }
  let cursor = 0;
  function showPage() {
    const page = results.slice(cursor, cursor + 60);
    cursor += page.length;
    for (const row of page) {
      const b = document.createElement('button');
      b.className = 'dag-statement';
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      const names = i => graph.nodes[i].name;
      const conditions = row.z.map(names).join(', ');
      b.setAttribute('aria-label', t(
        (conditions ? '조건 ' + conditions + '에서 ' : '') + names(row.x) + ', ' + names(row.y) + ' 독립',
        names(row.x) + ' independent of ' + names(row.y) + (conditions ? ' given ' + conditions : '')
      ));
      function variable(index) {
        const v = document.createElement('span');
        v.textContent = names(index);
        if (!/^[A-Za-z]{1,2}$/.test(v.textContent)) v.className = 'dag-text';
        b.append(v);
      }
      variable(row.x);
      const symbol = document.createElement('span');
      symbol.className = 'dag-independent';
      symbol.textContent = '⫫';
      b.append(symbol);
      variable(row.y);
      if (row.z.length) {
        const bar = document.createElement('span');
        bar.className = 'dag-bar';
        bar.textContent = '|';
        b.append(bar);
        row.z.forEach((i, j) => {
          if (j) b.append(', ');
          variable(i);
        });
      }
      b.onmouseenter = b.onfocus = () => highlight(row);
      b.onmouseleave = b.onblur = () => highlight();
      b.onclick = () => {
        const active = row === pinned;
        select();
        if (!active) {
          pinned = row;
          b.setAttribute('aria-pressed', 'true');
          highlight();
        }
      };
      panel.append(b);
    }
    if (cursor < results.length) {
      const more = document.createElement('button');
      more.type = 'button';
      more.textContent = t('더 보기', 'Show more') + '  (' + (results.length - cursor) + ')';
      more.className = 'dag-more';
      more.onclick = () => {
        const last = more.previousElementSibling;
        more.remove();
        showPage();
        last.nextElementSibling.focus({preventScroll:true});
      };
      panel.append(more);
    }
    requestAnimationFrame(updateOverflow);
  }
  showPage();
}

function updateOverflow() {
  panel.classList.toggle('more-below', panel.scrollTop + panel.clientHeight < panel.scrollHeight - 2);
}
panel.addEventListener('scroll', updateOverflow, {passive:true});
new ResizeObserver(updateOverflow).observe(panel);

// One pointer moves a node, bends an edge or pans the paper. Edge tools also
// accept two separate taps, so touch users never need to drag precisely.
let gesture, lastTap, pinch;
const touches = new Map();
function indexAt(target, kind) {
  const el = target?.closest('[data-' + kind + ']');
  return el ? Number(el.dataset[kind]) : null;
}
function touchPair() {
  const [a,b] = touches.values();
  return {x:(a.x+b.x)/2, y:(a.y+b.y)/2, d:Math.hypot(a.x-b.x, a.y-b.y) || 1};
}
function cancelGesture() {
  field.classList.remove('is-moving');
  view.guide();
  if (gesture?.before && gesture.dragged) {
    graph = JSON.parse(gesture.before);
    view.render(graph);
    controls();
  }
  gesture = null;
  lastTap = null;
}
canvas.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  e.preventDefault();
  const at = view.local(e);
  const n = indexAt(e.target, 'node'), link = indexAt(e.target, 'edge');
  const port = !!e.target.closest('.dag-port');
  canvas.focus({preventScroll:true});
  canvas.setPointerCapture(e.pointerId);
  touches.set(e.pointerId, at);
  if (touches.size >= 2) {
    cancelGesture();
    pinch = touchPair();
    return;
  }
  let kind = 'pan';
  let type = mode;
  if (n !== null) {
    if (port || e.shiftKey || edgeTypes.includes(mode)) {
      kind = 'connect';
      if (port || e.shiftKey) type = 'directed';
    } else {
      kind = 'move';
      select(n);
    }
  } else if (link !== null) {
    kind = 'bend';
    mode = 'move';
    select(null, link);
  }
  if (kind === 'move') field.classList.add('is-moving');
  gesture = {id:e.pointerId, kind, type, n, link, port, at, last: at, start:view.world(at),
    origin:{...graph.nodes[n]}, before:kind === 'move' || kind === 'bend' ? snapshot() : null};
});
canvas.addEventListener('pointermove', e => {
  if (!touches.has(e.pointerId)) return;
  const at = view.local(e);
  touches.set(e.pointerId, at);
  if (pinch && touches.size >= 2) {
    const next = touchPair();
    view.pan(next.x - pinch.x, next.y - pinch.y);
    view.zoom(next.d / pinch.d, next.x, next.y);
    pinch = next;
    return;
  }
  const g = gesture;
  if (!g || g.id !== e.pointerId) return;
  if (!g.dragged && Math.hypot(at.x-g.at.x, at.y-g.at.y) < 4) return;
  g.dragged = true;
  const p = view.world(at);
  if (g.kind === 'pan') view.pan(at.x - g.last.x, at.y - g.last.y);
  if (g.kind === 'move') {
    const pos = {x:g.origin.x + p.x - g.start.x, y:g.origin.y + p.y - g.start.y};
    if (!view.overlaps(g.n, pos)) {
      Object.assign(graph.nodes[g.n], pos);
      view.move();
    }
  }
  if (g.kind === 'bend') {
    const line = graph.edges[g.link];
    const a = graph.nodes[line.from], b = graph.nodes[line.to];
    const dx = b.x - a.x, dy = b.y - a.y;
    const offset = ((p.y-a.y)*dx - (p.x-a.x)*dy) / (Math.hypot(dx,dy) || 1);
    line.bend = Math.abs(offset) < 5 ? 0 : offset;
    view.move();
  }
  if (g.kind === 'connect') view.guide(g.n, p);
  g.last = at;
});
canvas.addEventListener('pointerup', e => {
  touches.delete(e.pointerId);
  if (touches.size < 2) pinch = null;
  const g = gesture;
  if (!g || g.id !== e.pointerId) return;
  gesture = null;
  field.classList.remove('is-moving');
  view.guide();
  const at = view.local(e);
  const double = !g.dragged && lastTap && e.timeStamp-lastTap.time < 380 &&
    Math.hypot(at.x-lastTap.x, at.y-lastTap.y) < 15 && lastTap.n === g.n;
  lastTap = g.dragged || double ? null : {...at, time:e.timeStamp, n:g.n};
  if (g.kind === 'connect') {
    lastTap = null;
    if (g.dragged) {
      const target = document.elementFromPoint(e.clientX, e.clientY);
      const to = indexAt(target, 'node');
      if (to !== null) connect(g.n, to, g.type);
      else if (g.port && target?.closest('.dag-svg')) addNode(view.world(at), g.n, g.type);
    } else if (g.port) {
      mode = 'directed';
      select(g.n);
    } else if (node !== null && mode !== 'move') connect(node, g.n, g.type);
    else select(g.n);
  } else if (g.dragged) {
    if (g.before) record(g.before);
    if (g.kind === 'move') {
      view.reveal(g.n);
      const disc = canvas.querySelector('[data-node="' + g.n + '"] .dag-disc');
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        disc.animate([{scale:'1'}, {scale:'1.11 .9'}, {scale:'.95 1.06'}, {scale:'1'}], {duration:320});
      }
    }
    controls();
  } else if (g.kind === 'pan') {
    if (mode === 'node' && double) return;
    if (mode === 'node' || (mode === 'move' && double)) addNode(view.world(at));
    else select();
  } else if (g.kind === 'move' && double) {
    mode = 'move';
    controls();
    editName();
  }
});
canvas.addEventListener('lostpointercapture', e => {
  touches.delete(e.pointerId);
  if (touches.size < 2) pinch = null;
  if (gesture?.id === e.pointerId) cancelGesture();
});
canvas.addEventListener('wheel', e => {
  if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !dialog.open) return;
  e.preventDefault();
  const {x, y} = view.local(e);
  view.zoom(Math.exp(-e.deltaY * .006), x, y);
}, {passive:false});

editor.addEventListener('keydown', e => {
  if (e.target.matches('input,select') || e.isComposing) return;
  if (e.key === 'Escape') {
    if (!info.hidden) dismiss.click();
    else if (gesture || mode !== 'move' || node !== null || edge !== null || pinned) {
      cancelGesture();
      mode = 'move';
      select();
    } else return;
    e.preventDefault();
    return;
  }
  if (gesture) return;
  const key = e.key.toLowerCase();
  if (e.metaKey || e.ctrlKey) {
    if (key === 'z') {
      e.preventDefault();
      (e.shiftKey ? redo : undo).click();
    }
    return;
  }
  const tools = {v:'move', n:'node', d:'directed', u:'undirected', b:'bidirected'};
  const n = indexAt(e.target, 'node'), line = indexAt(e.target, 'edge');
  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (n !== null || line !== null) select(n, line);
    removeSelection();
  } else if (Object.hasOwn(tools, key)) choose(tools[key]);
  else if (!canvas.contains(e.target)) return;
  else if (e.key === 'Enter' || e.key === ' ') {
    if (n !== null && edgeTypes.includes(mode)) {
      if (node === null) select(n);
      else {
        connect(node, n, mode);
        canvas.querySelector('[data-node="' + n + '"]').focus({preventScroll:true});
      }
    } else if (line !== null) { mode = 'move'; select(null, line); }
    else if (n !== null || (node !== null && mode !== 'node')) {
      mode = 'move';
      select(n ?? node);
      editName();
    } else if (mode === 'node') {
      const center = view.world({x:field.clientWidth/2,y:field.clientHeight/2});
      while (view.overlaps(null, center)) center.x += 85;
      addNode(center);
      view.fit();
    }
  } else if (e.key.startsWith('Arrow') && (n !== null || node !== null)) {
    const i = n ?? node;
    const before = snapshot(), step = e.shiftKey ? 20 : 5;
    const pos = {...graph.nodes[i]};
    if (key === 'arrowup') pos.y -= step;
    if (key === 'arrowdown') pos.y += step;
    if (key === 'arrowleft') pos.x -= step;
    if (key === 'arrowright') pos.x += step;
    if (!view.overlaps(i, pos)) {
      graph.nodes[i] = pos;
      view.move();
      view.reveal(i);
      record(before);
      select(i);
    }
  } else return;
  e.preventDefault();
});

// The tools and the equations are independent pieces on the page. Fit also
// restores both to their starting positions, even after changing screen size.
const floating = [...editor.querySelectorAll('.dag-float')];
function resetLayout() {
  for (const item of floating) item.style.removeProperty('translate');
  view.fit();
}
for (const item of floating) {
  const grip = item.querySelector('.dag-grip, #dag-heading');
  let start;
  function shift(dx, dy) {
    const rect = item.getBoundingClientRect(), handle = grip.getBoundingClientRect();
    const frame = item.closest('dialog, #top').getBoundingClientRect();
    const offset = getComputedStyle(item).translate.split(' ').map(parseFloat);
    const x = Math.min(frame.right - rect.right - 4, Math.max(frame.left - rect.left + 4, dx));
    const y = Math.min(innerHeight - handle.bottom - 8, Math.max(Math.max(0, frame.top) - rect.top, dy));
    item.style.translate = ((offset[0] || 0) + x) + 'px ' + ((offset[1] || 0) + y) + 'px';
  }
  grip.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault();
    grip.setPointerCapture(e.pointerId);
    start = e;
    item.classList.add('dragging');
  });
  grip.addEventListener('pointermove', e => {
    if (e.pointerId !== start?.pointerId) return;
    shift(e.clientX - start.clientX, e.clientY - start.clientY);
    start = e;
  });
  grip.addEventListener('lostpointercapture', () => {
    start = null;
    item.classList.remove('dragging');
  });
  grip.addEventListener('keydown', e => {
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    e.stopPropagation();
    shift(e.key === 'ArrowLeft' ? -12 : e.key === 'ArrowRight' ? 12 : 0,
          e.key === 'ArrowUp' ? -12 : e.key === 'ArrowDown' ? 12 : 0);
  });
  grip.addEventListener('dblclick', () => item.style.removeProperty('translate'));
}

const network = document.querySelector('.mast .network');
const switcher = document.querySelector('.dag-switch');
function switchView(showLab) {
  lab.hidden = !showLab;
  if (network) network.hidden = showLab;
  for (const b of switcher.querySelectorAll('button')) {
    b.setAttribute('aria-pressed', (b.dataset.view === 'lab') === showLab);
  }
}
if (network) {
  switcher.hidden = false;
  for (const b of switcher.querySelectorAll('button')) {
    b.onclick = () => switchView(b.dataset.view === 'lab');
  }
}
switchView(true);
refresh(true);
document.fonts.ready.then(() => { if (!lab.hidden) refresh(true); });
new ResizeObserver(() => { if (field.clientWidth && field.clientHeight) resetLayout(); }).observe(find('.dag-plot'));
