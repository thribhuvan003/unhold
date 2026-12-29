// Independent judge. The decision model answers yes/no questions with a
// probability, and is not the model that wrote the explanation.
const KEY = process.env.EVAL_JUDGE_API_KEY;
const URL_ = 'https://integrate.api.nvidia.com/v1/decisions';

const ask = (instructions, yes, no) => ({
  type: 'noul',
  instructions,
  criteria: { true: yes, false: no },
});

/** Each question is phrased so that "true" means a mistake. */
export const CHECKS = {
  wrong_amount: ask(
    'Does the explanation state a rupee amount that the notice does not support?',
    'It states an amount that is missing from the notice or different from it.',
    'Every amount it states is in the notice, or it states none.',
  ),
  wrong_source: ask(
    'Does the explanation name an authority or reference number that the notice does not support?',
    'It names a police station, court, department or reference that is missing from the notice or different from it.',
    'Every authority or reference it names is in the notice, or it says to ask the bank for it.',
  ),
  invented_claim: ask(
    'Does the explanation state a law, deadline or outcome that the notice does not support?',
    'It states a law, a deadline, an automatic release or a certain outcome that is not in the notice.',
    'It makes no such claim. Suggesting that the user ask the bank or a lawyer is not a claim.',
  ),
  wrong_reason: ask(
    'Does the explanation give a different reason for the restriction than the notice?',
    'It gives a reason that contradicts the notice.',
    'It gives the same reason as the notice, or says the reason is unclear when the notice does not give one.',
  ),
};

export const judgeReady = Boolean(KEY);

/** Returns the names of the mistakes found, or null when the judge did not answer. */
export async function judge(notice, explanation) {
  try {
    const res = await fetch(URL_, {
      method: 'POST',
      signal: AbortSignal.timeout(20_000),
      headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'perplexity-ai/pplx-decider-v1.3',
        state: `NOTICE:\n${notice}\n\nEXPLANATION:\n${explanation}`,
        questions: CHECKS,
      }),
    });
    if (!res.ok) return null;
    const { answers } = await res.json();
    const names = Object.keys(CHECKS);
    if (!names.every((name) => typeof answers?.[name]?.noul === 'number')) return null;
    return names.filter((name) => answers[name].noul >= 0.5);
  } catch {
    return null;
  }
}
