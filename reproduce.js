// SPDX-License-Identifier: MIT
'use strict';
const assert = require('node:assert/strict');
const {solve, example, yearExample} = require('./bounds.js');

function valid(series, releases) {
  return releases.every(({start,end,low,high}) => {
    const sum = series.slice(start,end).reduce((a,b) => a+b,0);
    return low <= sum && sum <= high;
  });
}
function check(days, limit, releases) {
  const feasible = [];
  function extend(prefix) {
    if (prefix.length === days) {
      if (valid(prefix,releases)) feasible.push(prefix);
      return;
    }
    for (let m=0; m<=limit; m++) extend([...prefix,m]);
  }
  extend([]);
  if (!feasible.length) {
    assert.throws(() => solve(days,releases,limit), /Inconsistent/);
    return;
  }
  solve(days,releases,limit).forEach((result,i) => {
    const values = feasible.map(series => series[i]);
    assert.equal(result.min, Math.min(...values));
    assert.equal(result.max, Math.max(...values));
    for (const series of [result.atMin,result.atMax]) {
      assert.ok(valid(series,releases));
      assert.ok(series.every(m => Number.isInteger(m) && m>=0 && m<=limit));
    }
    assert.equal(result.atMin[i], result.min);
    assert.equal(result.atMax[i], result.max);
  });
}
for (let a=0; a<=9; a++) {
  for (let b=0; b<=9; b++) {
    for (const width of [0,2]) {
      check(4,3,[{start:0,end:3,low:a,high:a+width},
                 {start:1,end:4,low:b,high:b+width},
                 {start:0,end:1,low:0,high:0}]);
    }
  }
}
console.log('Passed 200 exhaustive small-history checks, including contradictory releases.');
// The first screen uses two walks in one day. The coach joined the first.
const morning = {start:0,end:1,low:20,high:20};
const evening = solve(2,[morning,{start:0,end:2,low:50,high:50}])[1];
assert.deepEqual([evening.min,evening.max],[30,30]);
const goal = solve(2,[morning,{start:0,end:2,low:40,high:1440}])[1];
assert.equal(goal.min,20);
assert.ok(goal.max >= 45);
console.log('Evening walk: exactly 30 minutes with the total, at least 20 with the goal.');

// Sending a less precise second report cannot undo an earlier exact one.
const mixed = solve(8,[
  {start:0,end:1,low:0,high:0},
  {start:0,end:7,low:180,high:180},
  {start:1,end:8,low:210,high:239}
])[7];
assert.deepEqual([mixed.min,mixed.max],[30,59]);
console.log('Exact Monday, Tuesday in a range, known rest day: 30 to 59 minutes.');
for (const [policy,known,min,max] of [
  ['exact',true,30,30], ['exact',false,30,210],
  ['bands',true,1,59], ['threshold',true,0,1440]
]) {
  const result = example(policy,known);
  assert.deepEqual([result.min,result.max],[min,max]);
  console.log(policy, known ? 'known rest day' : 'unknown first day', min, 'to', max, 'minutes');
}
assert.equal(example('exact',true,false).max,1440);

const exact = example('exact', true);
assert.notDeepEqual(exact.atMin,exact.atMax);
for (const series of [exact.atMin,exact.atMax]) {
  assert.equal(series[0],0);
  assert.equal(series[7],30);
  assert.equal(series.slice(0,7).reduce((a,b) => a+b,0),180);
}

// The same synthetic year as the interactive view. Check every day's minimum
// and maximum against all 359 reports and the 52 independently known days.
for (const [policy,rotate,expectedExact,expectedWalked] of [
  ['bands',true,0,185], ['exact',true,313,313],
  ['bands',false,0,157], ['exact',false,1,303]
]) {
  const result = yearExample(policy,rotate);
  const {minutes,known,windows,prior,ranges,hidden,exact,walked,uncertain} = result;
  assert.deepEqual([minutes.length,known.size,windows.length,prior.length,hidden],[365,52,359,52,313]);
  assert.deepEqual([...known], Array.from({length:52},(_,w)=>7*w+(rotate?w%7:0)));
  assert.ok(minutes.every(m => m > 0));
  const evidence = windows.concat(prior);
  assert.ok(valid(minutes,evidence));
  windows.forEach(({start,end,low,high},i)=>{
    assert.deepEqual([start,end,high-low],[i,i+7,policy==='bands'?29:0]);
    if(policy==='bands') assert.equal(low%30,0);
  });
  ranges.forEach(({min,max,atMin,atMax},i)=>{
    assert.ok(min<=minutes[i] && minutes[i]<=max);
    if(known.has(i)) assert.equal(min,max);
    for (const [history,bound] of [[atMin,min],[atMax,max]]) {
      assert.equal(history[i],bound);
      assert.ok(history.every(m=>Number.isInteger(m) && m>=0 && m<=1440));
      assert.ok(valid(history,evidence));
    }
  });
  assert.deepEqual([exact,walked,uncertain],[expectedExact,expectedWalked,313-expectedWalked]);
  console.log(rotate ? 'Rotating weekday' : 'Same weekday',
    policy==='exact' ? 'exact totals' : '30-minute ranges',
    '| hidden days:',hidden,'| exact minutes:',exact,'| definitely walked:',walked,
    '| could have rested:',uncertain);
}
