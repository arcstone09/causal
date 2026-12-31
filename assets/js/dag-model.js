// Node indices identify variables. Geometry and display names never affect separation.
export const exhaustiveLimit = 10;

export function hasCycle({nodes, edges}) {
  const children = nodes.map(() => []);
  const incoming = nodes.map(() => 0);
  for (const {from, to, type} of edges) {
    if (type !== 'directed') continue;
    children[from].push(to);
    incoming[to]++;
  }
  const roots = nodes.map((_, i) => i).filter(i => !incoming[i]);
  for (const i of roots) {
    for (const j of children[i]) if (!--incoming[j]) roots.push(j);
  }
  return roots.length !== nodes.length;
}

// Each extra edge gets its own auxiliary variable. This defines the interpretation
// even for a mix of edge marks that is not an ancestral graph (Richardson & Spirtes,
// 2002, section 6). Never expose auxiliary variables as targets or user conditions.
function expand({nodes, edges}) {
  const parents = nodes.map(() => []);
  const children = nodes.map(() => []);
  const selected = [];
  function link(a, b) {
    children[a].push(b);
    parents[b].push(a);
  }
  for (const {from, to, type} of edges) {
    if (type === 'directed') {
      link(from, to);
    } else {
      const extra = parents.length;
      parents.push([]);
      children.push([]);
      if (type === 'bidirected') { // A ← U → B
        link(extra, from);
        link(extra, to);
      } else { // A → S ← B, always condition on S
        link(from, extra);
        link(to, extra);
        selected.push(extra);
      }
    }
  }
  return {parents, children, selected};
}

// Bayes-ball. Entering from a child and entering from a parent are distinct
// states. Observing a collider sends the ball back up, including when reached
// via an observed descendant. Each state is processed at most once per source.
function reachable({parents, children}, start, observed) {
  const up = new Set(), down = new Set();
  const queue = [[start, true]];
  for (const [v, fromChild] of queue) {
    const visited = fromChild ? up : down;
    if (visited.has(v)) continue;
    visited.add(v);
    const blocked = observed.has(v);
    if (fromChild !== blocked) {
      for (const p of parents[v]) queue.push([p, true]);
    }
    if (!blocked) {
      for (const c of children[v]) queue.push([c, false]);
    }
  }
  return i => up.has(i) || down.has(i);
}

function* conditions(indices, size, start = 0, prefix = []) {
  if (!size) {
    yield prefix;
    return;
  }
  for (let i = start; i <= indices.length - size; ++i) {
    yield* conditions(indices, size - 1, i + 1, [...prefix, indices[i]]);
  }
}

// For larger models find one minimal set per separable pair without a
// powerset search. In the ancestral moral graph of {x,y} ∪ selected, all
// eligible observed ancestors form a separator whenever one exists. Within
// this fixed ancestral graph, deleting redundant conditions is monotone.
function onePerPair(dag, variables) {
  const results = [];
  const fixed = new Set(dag.selected);
  for (const x of variables) {
    const connected = reachable(dag, x, fixed);
    for (const y of variables.slice(x+1)) {
      if (!connected(y)) {
        results.push({x,y,z:[]});
        continue;
      }
      if (dag.parents[x].includes(y) || dag.parents[y].includes(x)) continue;
      const ancestors = new Set([x,y,...fixed]);
      for (const v of ancestors) {
        for (const parent of dag.parents[v]) ancestors.add(parent);
      }
      const candidates = variables.filter(i => i !== x && i !== y && ancestors.has(i));
      const observed = new Set([...fixed, ...candidates]);
      if (reachable(dag, x, observed)(y)) continue;
      for (const i of candidates) {
        observed.delete(i);
        if (reachable(dag, x, observed)(y)) observed.add(i);
      }
      results.push({x,y,z:candidates.filter(i => observed.has(i))});
    }
  }
  return results.sort((a,b) => a.z.length - b.z.length);
}

// 'minimal' means inclusion-minimal for each pair. Do not extrapolate from
// smaller sets: adding a condition can open a previously blocked path.
export function independences(graph, mode = 'minimal', given = []) {
  const variables = graph.nodes.map((_, i) => i);
  if (hasCycle(graph)) throw new RangeError('Directed cycle');
  const dag = expand(graph);
  if (variables.length > exhaustiveLimit) {
    if (mode === 'all') throw new RangeError('Too many conditioning sets');
    if (mode === 'minimal') return onePerPair(dag, variables);
  }
  const results = [], minima = new Map();

  function collect(z) {
    const observed = new Set([...dag.selected, ...z]);
    const free = variables.filter(i => !observed.has(i));
    for (let i = 0; i < free.length - 1; i++) {
      const x = free[i];
      const connected = reachable(dag, x, observed);
      for (const y of free.slice(i + 1)) {
        if (connected(y)) continue;
        if (mode === 'minimal') {
          const key = x * variables.length + y;
          const sets = minima.get(key) || [];
          if (sets.some(set => set.every(k => observed.has(k)))) continue;
          sets.push(z);
          minima.set(key, sets);
        }
        results.push({x, y, z});
      }
    }
  }
  if (mode === 'given') collect(given);
  else for (let size = 0; size <= variables.length - 2; size++) {
    for (const z of conditions(variables, size)) collect(z);
  }
  return results;
}
