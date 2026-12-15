// SPDX-License-Identifier: MIT
'use strict';

// p[j] is the cumulative count after j days, with p[0] = 0.
// A window [i,j) with total in [lo,hi] gives two upper bounds on differences.
function solve(days, disclosures, dailyLimit = 1440) {
  if (!Number.isInteger(days) || days < 1 || days > 365 ||
      !Number.isInteger(dailyLimit) || dailyLimit < 0 || dailyLimit > 1440) {
    throw new RangeError('Reference solver supports 1–365 days and 0–1440 minutes per day.');
  }
  const n = days + 1;
  const dist = Array.from({length: n}, (_, i) =>
    Array.from({length: n}, (_, j) => i === j ? 0 : Infinity));
  function add({start, end, low, high}) {
    if (![start, end, low, high].every(Number.isSafeInteger) ||
        start < 0 || end > days || start >= end || low < 0 || low > high ||
        high > 1440 * days) throw new RangeError('Invalid release');
    dist[start][end] = Math.min(dist[start][end], high);
    dist[end][start] = Math.min(dist[end][start], -low);
  }
  for (let i = 0; i < days; i++) add({start:i, end:i+1, low:0, high:dailyLimit});
  disclosures.forEach(add);
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        dist[i][j] = Math.min(dist[i][j], dist[i][k] + dist[k][j]);
      }
    }
  }
  if (dist.some((row, i) => row[i] < 0)) throw new Error('Inconsistent disclosures');

  // Distances from a fixed source satisfy every inequality by the triangle
  // inequality. Taking consecutive differences removes the arbitrary origin.
  function witness(source) {
    return dist[source].slice(1).map((value, day) => value - dist[source][day]);
  }
  return Array.from({length: days}, (_, day) => ({
    min: 0 - dist[day+1][day], max: dist[day][day+1],
    atMin: witness(day+1), atMax: witness(day)
  }));
}

function example(policy, knowsRestDay, includeSecond = true) {
  function release(start, total) {
    const end = start + 7;
    if (policy === 'exact') return {start, end, low:total, high:total};
    if (policy === 'bands') {
      const low = 30 * Math.floor(total / 30);
      return {start, end, low, high:low+29};
    }
    if (policy === 'threshold') return {start, end, low:150, high:7*1440};
    throw new Error('Unknown policy');
  }
  // The synthetic weekly totals are both above the 150-minute threshold.
  const disclosures = [release(0,180)];
  if (includeSecond) disclosures.push(release(1,210));
  if (knowsRestDay) disclosures.push({start:0, end:1, low:0, high:0});
  const ranges = solve(8, disclosures);
  const today = ranges[7];
  // If the target is fixed, vary a different day so the two examples
  // still demonstrate why the hidden history need not be unique.
  if (today.min === today.max) {
    const variable = ranges.find(day => day.min < day.max);
    if (variable) return {...today, atMin:variable.atMin, atMax:variable.atMax};
  }
  return today;
}

// A fixed illustration, excluded from future evaluation. The coach gets only
// the reports and the 52 observed values, never the generator or its routine.
function yearExample(policy = 'bands', rotate = true) {
  if (!['exact','bands'].includes(policy)) throw new Error('Unknown annual policy');
  const minutes = Array.from({length:365}, (_,i) => 10 + (31*i + 3*i*i) % 61);
  const known = new Set(Array.from({length:52}, (_,w) => 7*w + (rotate ? w%7 : 0)));
  const width = policy === 'exact' ? 1 : 30;
  const windows = Array.from({length:minutes.length-6}, (_,start) => {
    const total = minutes.slice(start,start+7).reduce((a,b) => a+b,0);
    const low = width * Math.floor(total/width);
    return {start,end:start+7,low,high:low+width-1};
  });
  const prior = Array.from(known, i => ({start:i,end:i+1,low:minutes[i],high:minutes[i]}));
  const ranges = solve(minutes.length, windows.concat(prior));
  const hidden = ranges.filter((_,i) => !known.has(i));
  // Two different questions about the same hidden days. These counts overlap.
  const exact = hidden.filter(r => r.min === r.max).length;
  const walked = hidden.filter(r => r.min > 0).length;
  const uncertain = hidden.filter(r => r.min === 0 && r.max > 0).length;
  return {minutes, known, windows, prior, ranges, hidden: hidden.length, exact, walked, uncertain};
}

if (typeof module !== 'undefined') module.exports = {solve, example, yearExample};
