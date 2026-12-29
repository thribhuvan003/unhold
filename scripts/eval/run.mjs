#!/usr/bin/env node
// Live evaluation of the Notice Analyzer against tests/golden/notice_eval.json.
// Setup failures stop the run. A missing analysis or a silent judge is counted
// as missing, never as a right or wrong answer.
//
//   node --env-file=.env.local scripts/eval/run.mjs            (http://localhost:3005)
//   EVAL_BASE_URL=... node --env-file=.env.local scripts/eval/run.mjs
//
// This creates one guest case per notice, so point it at a test database.
import { analyzeNotice, goldenCases, SetupError } from './client.mjs';
import { CHECKS, judge, judgeReady } from './judge.mjs';

const cases = await goldenCases();
const rows = [];

try {
  for (const c of cases) {
    const { analysis, ms } = await analyzeNotice(c.notice);
    if (!analysis) {
      rows.push({ id: c.id, ms });
      console.log(`${c.id}: no analysis`);
      continue;
    }
    const explanation = [
      analysis.plain_english,
      analysis.what_this_means,
      ...(analysis.suggested_next ?? []),
    ].join('\n');
    const mistakes = judgeReady ? await judge(c.notice, explanation) : null;
    const reasonOk = c.expected_freeze_reason.includes(analysis.freeze_reason);
    rows.push({ id: c.id, ms, analyzed: true, reasonOk, mistakes });
    console.log(
      `${c.id}: reason ${reasonOk ? 'ok' : `WRONG (${analysis.freeze_reason})`}, ` +
        `${mistakes ? mistakes.join(', ') || 'no mistakes' : 'not judged'}, ${(ms / 1000).toFixed(1)}s`,
    );
  }
} catch (error) {
  if (!(error instanceof SetupError)) throw error;
  console.error(`\nStopped after ${rows.length}/${cases.length}: ${error.message}. No scores to report.`);
  process.exit(1);
}

const analyzed = rows.filter((r) => r.analyzed);
const judged = analyzed.filter((r) => r.mistakes);
const times = rows.map((r) => r.ms).sort((a, b) => a - b);
const of = (part, whole) => `${part}/${whole}`;

console.log('\nResult');
console.log(`notices analyzed:     ${of(analyzed.length, rows.length)}`);
console.log(`right freeze reason:  ${of(analyzed.filter((r) => r.reasonOk).length, analyzed.length)}`);
console.log(`explanations judged:  ${of(judged.length, analyzed.length)}`);
for (const name of Object.keys(CHECKS)) {
  const count = judged.filter((r) => r.mistakes.includes(name)).length;
  console.log(`  ${`${name}:`.padEnd(20)}${of(count, judged.length)}`);
}
console.log(`median time:          ${(times[Math.floor(times.length / 2)] / 1000).toFixed(1)}s`);
if (!judgeReady) console.log('Set EVAL_JUDGE_API_KEY to have the explanations judged.');
