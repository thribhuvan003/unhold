#!/usr/bin/env node
// Tests the judge before trusting its scores: does it catch planted mistakes,
// and does it leave faithful explanations alone? Needs no running app.
//
//   node --env-file=.env.local scripts/eval/judge-check.mjs
import { readFile } from 'node:fs/promises';
import { CHECKS, judge, judgeReady } from './judge.mjs';

if (!judgeReady) {
  console.error('Set EVAL_JUDGE_API_KEY first.');
  process.exit(1);
}

const file = new URL('../../tests/golden/judge_check.json', import.meta.url);
const { cases } = JSON.parse(await readFile(file, 'utf8'));
const results = await Promise.all(cases.map((c) => judge(c.notice, c.explanation)));

let planted = 0;
let caught = 0;
let clean = 0;
let falseAlarms = 0;
let unanswered = 0;
cases.forEach((c, i) => {
  const found = results[i];
  if (!found) {
    unanswered++;
    console.log(`${c.id}: judge did not answer`);
    return;
  }
  for (const name of Object.keys(CHECKS)) {
    if (c.mistakes.includes(name)) {
      planted++;
      if (found.includes(name)) caught++;
      else console.log(`${c.id}: missed ${name}`);
    } else {
      clean++;
      if (found.includes(name)) {
        falseAlarms++;
        console.log(`${c.id}: false alarm ${name}`);
      }
    }
  }
});

console.log(`planted mistakes caught: ${caught}/${planted}`);
console.log(`false alarms:            ${falseAlarms}/${clean}`);
console.log(`judge did not answer:    ${unanswered}/${cases.length}`);
process.exit(unanswered ? 1 : 0);
