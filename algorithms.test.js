import test from 'node:test';
import assert from 'node:assert/strict';
import {parseValues,parseTarget,runAlgorithm,runStructure,LIMIT} from './algorithms.js';

test('parse signed integers with mixed separators',()=>{
  assert.deepEqual(parseValues(' 5, -3; +2 0 '),[5,-3,2,0]);
});
test('parse rejects empty, decimals, missing values, junk and out-of-range values',()=>{
  for(const val of ['','1.2','1,,2','2,','4 x','1000','1e2','0x10','-1000']) assert.throws(()=>parseValues(val));
  assert.throws(()=>parseValues(Array(LIMIT+1).fill(1).join(',')));
});
test('structure may start empty',()=>assert.deepEqual(parseValues('',true),[]));
test('target parser rejects invalid input',()=>{
  assert.equal(parseTarget('-9'),-9);
  for(const val of ['','a','1,2','2.2','1000']) assert.throws(()=>parseTarget(val));
});
for(const algorithm of ['insertion','bubble','selection']){
  test(`${algorithm}: duplicates, negatives and zero sorted ascending without mutating original`,()=>{
    const base=[8,-3,8,0,-3,4];const trace=runAlgorithm(algorithm,base);
    assert.deepEqual(trace.result,[-3,-3,0,4,8,8]);assert.deepEqual(base,[8,-3,8,0,-3,4]);
    assert.deepEqual(trace.frames[0].values,base);assert.equal(trace.frames.at(-1).done,true);
    for(let i=1;i<trace.frames.length;i++){
      assert.ok(trace.frames[i].stats.comparisons>=trace.frames[i-1].stats.comparisons);
      assert.ok(trace.frames[i].stats.writes>=trace.frames[i-1].stats.writes);
    }
  });
  test(`${algorithm}: single element has no comparisons or writes`,()=>{
    const trace=runAlgorithm(algorithm,[5]);
    assert.deepEqual(trace.result,[5]);
    assert.deepEqual(trace.frames.at(-1).stats,{comparisons:0,writes:0,operations:0});
  });
  test(`${algorithm}: random small arrays match JS numeric sort`,()=>{
    for(let n=2;n<=16;n++){
      const data=Array.from({length:n},(_,i)=>((i*17+n*13)%11)-5);
      assert.deepEqual(runAlgorithm(algorithm,data).result,[...data].sort((a,b)=>a-b));
    }
  });
}
test('insertion reverse 3 has three comparisons and five writes',()=>{
  const {frames}=runAlgorithm('insertion',[3,2,1]); assert.equal(frames.at(-1).stats.comparisons,3);assert.equal(frames.at(-1).stats.writes,5);
});
test('bubble already sorted exits after n-1 comparisons, no writes',()=>{
  const {frames}=runAlgorithm('bubble',[1,2,3,4]); assert.equal(frames.at(-1).stats.comparisons,3);assert.equal(frames.at(-1).stats.writes,0);
});
test('selection always uses n(n-1)/2 comparisons',()=>{
  for(const a of [[1,2,3,4],[4,3,2,1]])assert.equal(runAlgorithm('selection',a).frames.at(-1).stats.comparisons,6);
});
test('linear returns first duplicate index and detects miss',()=>{
  assert.equal(runAlgorithm('linear',[3,2,3,4],3).result,0); assert.equal(runAlgorithm('linear',[3,2,3,4],9).result,-1);
});
test('binary rejects unsorted arrays',()=>assert.throws(()=>runAlgorithm('binary',[3,2],2),/ordem crescente/));
test('binary finds existing target, duplicates and detects absent target',()=>{
  const a=[-3,0,4,4,8,20]; for(const target of a){const {result}=runAlgorithm('binary',a,target);assert.equal(a[result],target);}
  assert.equal(runAlgorithm('binary',a,21).result,-1);
});
test('binary interval frames shrink and found index is marked',()=>{
  const {frames,result}=runAlgorithm('binary',[1,2,3,4,5,6,7,8],8);
  assert.equal(result,7);assert.deepEqual(frames.at(-1).settled,[7]);assert.ok(frames.at(-1).stats.comparisons<=4);
});
test('runAlgorithm validates arrays and algorithm names',()=>{
  for(const a of [[],[NaN],[Infinity],[1.5],Array(LIMIT+1).fill(1)])assert.throws(()=>runAlgorithm('bubble',a));
  assert.throws(()=>runAlgorithm('fake',[1]));
});
test('stack removes most recently inserted item, peek does not mutate',()=>{
  const trace=runStructure('stack',[5,8],[{type:'add',value:12},{type:'peek'},{type:'remove'}]);
  assert.deepEqual(trace.result,[5,8]);assert.deepEqual(trace.outputs,[null,12,12]);assert.equal(trace.frames.at(-1).stats.operations,3);
});
test('queue removes first inserted item, peek does not mutate',()=>{
  const trace=runStructure('queue',[5,8],[{type:'add',value:12},{type:'peek'},{type:'remove'}]);
  assert.deepEqual(trace.result,[8,12]);assert.deepEqual(trace.outputs,[null,5,5]);
});
test('underflow is safe and records empty state',()=>{
  for(const mode of ['queue','stack']){
    const trace=runStructure(mode,[],[{type:'remove'},{type:'peek'}]);assert.deepEqual(trace.result,[]);assert.equal(trace.frames.at(-1).underflow,true);
  }
});
test('reject invalid structure operations, values, capacity and excessive history',()=>{
  assert.throws(()=>runStructure('stack',[],[{type:'mystery'}]));
  assert.throws(()=>runStructure('queue',[],[{type:'add',value:1000}]));
  assert.throws(()=>runStructure('stack',Array(LIMIT).fill(1),[{type:'add',value:2}]));
  assert.throws(()=>runStructure('stack',[],Array(121).fill({type:'peek'})));
});
test('all trace snapshots remain independent',()=>{
  const {frames}=runAlgorithm('bubble',[3,2,1]);
  const initial=frames[0].values.slice(); frames.at(-1).values[0]=100;
  assert.deepEqual(frames[0].values,initial);
});
