// Run with node --test scripts/dag-model.test.mjs (Node 22.7+).
import test from 'node:test';
import assert from 'node:assert/strict';
import {hasCycle, independences} from '../assets/js/dag-model.js';

function graph(n, ...pairs) {
  return {nodes:Array.from({length:n}), edges:pairs.map(([from,to,type='directed'])=>({from,to,type}))};
}
function pairs(g, ...given) {
  return independences(g, 'given', given).map(({x,y})=>[x,y]);
}

test('chain and fork require the middle variable', () => {
  for (const g of [graph(3,[0,1],[1,2]), graph(3,[1,0],[1,2])]) {
    assert.deepEqual(independences(g), [{x:0,y:2,z:[1]}]);
    assert.deepEqual(pairs(g), []);
  }
});

test('observing a collider or its descendant opens a path', () => {
  const g = graph(4,[0,1],[2,1],[1,3]);
  assert.deepEqual(pairs(g), [[0,2]]);
  assert.deepEqual(pairs(g,3), []);
  assert.deepEqual(pairs(g,1), [[0,3],[2,3]]);
  assert.deepEqual(independences(g,'all').filter(r=>r.x===0 && r.y===2), [{x:0,y:2,z:[]}]);
});

test('all inclusion-minimal sets, including those of different sizes', () => {
  const g = graph(5,[0,1],[0,2],[1,3],[2,3],[3,4]);
  const xy = ({x,y})=>x===0 && y===4;
  assert.deepEqual(independences(g).filter(xy).map(r=>r.z), [[3],[1,2]]);
  assert.equal(independences(g,'all').filter(xy).length,5);
});

test('undirected separation, latent common causes, and selection', () => {
  const u = 'undirected', b = 'bidirected';
  const square = graph(4,[0,1,u],[1,2,u],[2,3,u],[3,0,u]);
  assert.deepEqual(independences(square), [{x:1,y:3,z:[0,2]},{x:0,y:2,z:[1,3]}]);
  assert.deepEqual(independences(graph(3,[0,1,b],[1,2,b])), [{x:0,y:2,z:[]}]);
  assert.deepEqual(independences(graph(3,[0,1,b],[1,2])), [{x:0,y:2,z:[1]}]);
  assert.deepEqual(independences(graph(3,[0,1],[1,2,u])), [{x:0,y:2,z:[1]}]);
});

test('only directed arrows contribute to a directed cycle', () => {
  const g = graph(3,[0,1],[1,2],[2,0]);
  assert.equal(hasCycle(g),true);
  assert.throws(()=>independences(g),/cycle/);
  g.edges[2].type='bidirected';
  assert.equal(hasCycle(g),false);
});

test('isolated variables, empty graphs and explicit conditions above the limit', () => {
  assert.deepEqual(independences(graph(0)), []);
  assert.equal(independences(graph(5)).length,10);
  assert.equal(independences(graph(5),'all').length,80);
  assert.throws(()=>independences(graph(11),'all'),/conditioning/);
  assert.equal(independences(graph(11)).length,55);
  assert.equal(pairs(graph(11), 0, 7).length,36);
});

test('large graph mode returns one true minimal set per pair, including mixed graphs', () => {
  for (const edges of [
    [[0,1],[1,2],[2,3],[3,4]],
    [[0,2],[1,2],[0,3],[1,4],[2,3],[2,4]],
    [[0,1,'bidirected'],[1,2],[0,3],[3,2,'undirected'],[4,2],[1,4,'bidirected']]
  ]) {
    const all = independences(graph(5, ...edges));
    const one = independences(graph(11, ...edges)).filter(r=>r.y<5);
    const id = r=>r.x+','+r.y;
    assert.deepEqual(one.map(id).sort(), [...new Set(all.map(id))].sort());
    for (const row of one) assert.ok(all.some(r=>JSON.stringify(r)===JSON.stringify(row)));
  }
});
