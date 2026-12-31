const radius = 29;
const symbols = {directed: '→', undirected: '—', bidirected: '↔'};

function svg(parent, tag, attributes = {}) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  parent.append(element);
  return element;
}

// Clip both ends on the ellipse along the tangent. The stored bend is the
// signed distance of the midpoint from the straight chord in graph units.
function curve(a, b, bend, type) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const length = Math.hypot(dx, dy) || 1;
  const cx = (a.x + b.x) / 2 - 2 * bend * dy / length;
  const cy = (a.y + b.y) / 2 + 2 * bend * dx / length;
  function end(n, arrow) {
    const x = cx - n.x, y = cy - n.y;
    const d = Math.hypot(x, y) || 1;
    const u = x / d, v = y / d;
    const r = n.rx ? 1 / Math.hypot(u / n.rx, v / radius) + 4 : 0;
    const px = n.x + u * r, py = n.y + v * r;
    const point = (l, w) => [px + l * u - w * v, py + l * v + w * u].join(',');
    return {tip: point(0, 0), head: arrow
      ? 'M' + point(12, -5) + 'Q' + point(5, -2) + ' ' + point(0, 0) + 'Q' + point(5, 2) + ' ' + point(10, 6) : ''};
  }
  const start = end(a, type === 'bidirected'), finish = end(b, type !== 'undirected');
  return {line: 'M' + start.tip + 'Q' + cx + ',' + cy + ' ' + finish.tip, heads: start.head + finish.head};
}

export function drawing(field) {
  const canvas = field.querySelector('svg');
  const plane = canvas.querySelector('.dag-world');
  const preview = canvas.querySelector('.dag-preview');
  const dots = canvas.querySelector('.dag-nodes'), links = canvas.querySelector('.dag-edges');
  let graph, vertices, paths, scale = 1, tx = 0, ty = 0;

  function transform() {
    plane.setAttribute('transform', 'translate(' + tx + ' ' + ty + ') scale(' + scale + ')');
  }
  function fit() {
    const {clientWidth: width, clientHeight: height} = field;
    if (!width || !height) return;
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    function include(x, y, rx, ry) {
      left = Math.min(left, x - rx);
      right = Math.max(right, x + rx);
      top = Math.min(top, y - ry);
      bottom = Math.max(bottom, y + ry);
    }
    if (!vertices.length) include(0, 0, 0, 0);
    vertices.forEach(n => include(n.x, n.y, n.rx, radius));
    for (const {from, to, bend} of graph.edges) {
      if (!bend) continue;
      const a = vertices[from], b = vertices[to];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      // Bound the curved portion as well as endpoints, including asymmetric labels.
      for (const n of [a, b]) include(n.x - dy * bend / d, n.y + dx * bend / d, 6, 6);
    }
    scale = Math.min(field.closest('dialog') ? 1.8 : 1.15,
      (width - 36) / Math.max(1, right - left), (height - 42) / Math.max(1, bottom - top));
    scale = Math.max(.05, scale);
    tx = (width - (left + right) * scale) / 2;
    ty = (height - (top + bottom) * scale) / 2;
    transform();
  }
  function pan(x, y) {
    tx += x;
    ty += y;
    transform();
  }
  function zoom(factor, x = field.clientWidth / 2, y = field.clientHeight / 2) {
    const next = Math.max(.05, Math.min(4, scale * factor));
    tx = x + (tx - x) * next / scale;
    ty = y + (ty - y) * next / scale;
    scale = next;
    transform();
  }
  function local(e) {
    const box = canvas.getBoundingClientRect();
    return {x: e.clientX - box.left, y: e.clientY - box.top};
  }
  function world({x, y}) {
    return {x: (x - tx) / scale, y: (y - ty) / scale};
  }
  function move() {
    vertices.forEach((n, i) => {
      const {x, y} = graph.nodes[i];
      n.x = x;
      n.y = y;
      n.group.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
    });
    const occupied = vertices.map(() => []);
    graph.edges.forEach(({from, to, bend, type}, i) => {
      const {line, heads} = curve(vertices[from], vertices[to], bend, type);
      paths[i].line.setAttribute('d', line);
      paths[i].hit.setAttribute('d', line);
      paths[i].heads.setAttribute('d', heads);
      const a = vertices[from], b = vertices[to];
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      const offset = Math.atan2(4 * bend, Math.hypot(b.x - a.x, b.y - a.y));
      occupied[from].push(angle + offset);
      occupied[to].push(angle + Math.PI - offset);
    });
    // Keep the branch handle clear of arrowheads and the eyes.
    vertices.forEach((n, i) => {
      const choices = [-.68, .68, -2.46, 2.46, 0, Math.PI, Math.PI/2];
      const free = angle => occupied[i].every(a => Math.cos(a - angle) < .83);
      const angle = choices.find(free) ?? choices[0];
      const r = 1 / Math.hypot(Math.cos(angle)/n.rx, Math.sin(angle)/radius);
      n.port.setAttribute('transform', 'translate(' + r*Math.cos(angle) + ' ' + r*Math.sin(angle) + ')');
    });
  }
  function measure() {
    vertices.forEach((n, i) => {
      let width = n.label.getComputedTextLength();
      if (width > 120) {
        const chars = Array.from(n.label.textContent);
        const mid = Math.ceil(chars.length / 2);
        n.label.replaceChildren();
        n.label.removeAttribute('dy');
        n.label.style.fontSize = '13px';
        width = 0;
        for (const [j,line] of [chars.slice(0,mid),chars.slice(mid)].entries()) {
          const part = svg(n.label, 'tspan', {x:0, y:j ? 12 : -4});
          part.textContent = line.join('');
          width = Math.max(width, part.getComputedTextLength());
        }
        width *= 1.12;
      }
      n.rx = Math.max(radius, width / 2 + 14);
      // Hand-drawn loops with stable variation; their hit areas follow the label.
      const a = (i * 5 % 7) - 3;
      const outline = 'M -6 -28 C -21 -28 -31 -14 -29 1 S -20 31 1 29 ' +
        'C 19 28 31 16 29 -2 S 16 -31 -3 -29 Q -11 -28 -15 -25';
      n.ellipse.setAttribute('d', outline);
      n.ellipse.setAttribute('transform', 'scale(' + n.rx / radius + ' 1) rotate(' + (a * 17) + ')');
      n.ring.setAttribute('rx', n.rx + 6);
    });
  }
  function render(model) {
    graph = model;
    dots.replaceChildren();
    links.replaceChildren();
    vertices = graph.nodes.map(({name}, i) => {
      const group = svg(dots, 'g', {'data-node': i, role: 'button', tabindex: 0, 'aria-label': name});
      const ring = svg(group, 'ellipse', {ry: radius + 5, class: 'dag-ring'});
      const ellipse = svg(group, 'path', {class: 'dag-disc'});
      const eyes = svg(group, 'g', {class:'dag-eyes', 'aria-hidden':'true'});
      for (const x of [-5, 5]) {
        svg(eyes, 'ellipse', {cx:x, cy:-32, rx:5.2, ry:6.2});
        svg(eyes, 'circle', {cx:x, cy:-32, r:2.35});
      }
      const label = svg(group, 'text', {'text-anchor': 'middle', dy: '.34em'});
      label.textContent = name;
      if (name.length > 2 || !/^[a-z]+$/i.test(name)) label.classList.add('dag-long');
      const port = svg(group, 'g', {class:'dag-port','aria-hidden':'true'});
      svg(port, 'circle', {r:11});
      svg(port, 'path', {d:'M-4 0H4M0 -4V4'});
      return {group, label, ellipse, ring, eyes, port};
    });
    paths = graph.edges.map(({from, to, type}, i) => {
      const name = [graph.nodes[from].name, symbols[type], graph.nodes[to].name].join(' ');
      const group = svg(links, 'g', {'data-edge': i, tabindex: 0, role: 'button', 'aria-label': name});
      const hit = svg(group, 'path', {class: 'dag-hit'});
      const line = svg(group, 'path', {class: 'dag-line'});
      const heads = svg(group, 'path', {class: 'dag-heads'});
      return {group, line, hit, heads};
    });
    measure();
    move();
  }
  function highlight(node, edge, result) {
    vertices.forEach(({group}, i) => {
      group.classList.toggle('is-selected', i === node);
      group.classList.toggle('is-target', i === result?.x || i === result?.y);
      group.classList.toggle('is-given', !!result?.z.includes(i));
    });
    paths.forEach(({group}, i) => group.classList.toggle('is-selected', i === edge));
  }
  function guide(from, point) {
    preview.setAttribute('visibility', point ? 'visible' : 'hidden');
    if (point) preview.setAttribute('d', curve(vertices[from], point, 0, 'undirected').line);
  }
  function labelCenter(i) {
    const {x, y, rx} = vertices[i];
    return {x: x * scale + tx, y: y * scale + ty, width: rx * scale * 2};
  }
  function reveal(i) {
    const {x, y, width} = labelCenter(i);
    const frame = field.closest('dialog, #top').getBoundingClientRect();
    const place = field.getBoundingClientRect();
    const dx = width / 2 + 8, dy = radius * scale + 12;
    const left = frame.left - place.left, right = frame.right - place.left;
    const top = Math.max(0, frame.top) - place.top, bottom = Math.min(innerHeight, frame.bottom + 200) - place.top;
    if (dx * 2 > right - left) { fit(); return; }
    if (bottom - top < dy * 2) return;
    pan(Math.max(left + dx, Math.min(right - dx, x)) - x, Math.max(top + dy, Math.min(bottom - dy, y)) - y);
  }

  // The pair of eyes follows the pointer without disturbing any graph coordinates.
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let pending;
  document.addEventListener('pointermove', event => {
    if (still.matches || pending || event.pointerType === 'touch') return;
    pending = requestAnimationFrame(() => {
      pending = null;
      if (!field.clientWidth || field.getBoundingClientRect().bottom < 0) return;
      const p = world(local(event));
      for (const n of vertices) {
        if (!n.group.matches(':hover, .is-selected, :nth-child(3)')) continue;
        const dx = p.x - n.x, dy = p.y - n.y + 32;
        const d = Math.max(28, Math.hypot(dx,dy));
        for (const iris of n.eyes.querySelectorAll('circle')) {
          iris.setAttribute('transform', 'translate(' + dx * 2 / d + ' ' + dy * 2 / d + ')');
        }
      }
    });
  }, {passive:true});
  function overlaps(i, pos) {
    const rx = vertices[i]?.rx || radius;
    return vertices.some((n, k) => k !== i &&
      Math.hypot((pos.x - n.x) / (n.rx + rx + 18), (pos.y - n.y) / (radius * 2 + 18)) < 1);
  }
  return {render, move, reveal, fit, zoom, pan, local, world, guide, highlight, labelCenter, overlaps};
}
