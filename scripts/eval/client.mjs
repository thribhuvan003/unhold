// Talks to a running Unhold the way a guest's browser does. Shared by the evals.
import { readFile } from 'node:fs/promises';

const BASE = process.env.EVAL_BASE_URL ?? 'http://localhost:3005';

/** The run cannot continue: the app, not the model, is the problem. */
export class SetupError extends Error {}

export async function goldenCases() {
  const file = new URL('../../tests/golden/notice_eval.json', import.meta.url);
  return JSON.parse(await readFile(file, 'utf8')).cases;
}

async function post(path, body, headers = {}) {
  return fetch(`${BASE}/api/v1${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  }).catch((cause) => {
    throw new SetupError(`Cannot reach ${BASE}: ${cause.message}`);
  });
}

/** Returns the analysis, or null when the app answered without one. */
export async function analyzeNotice(notice) {
  const session = await post('/guest/sessions', {});
  // The token is only ever sent as an HttpOnly cookie. Never log it.
  const cookie = session.headers
    .getSetCookie()
    .find((c) => c.startsWith('ll_guest='))
    ?.split(';')[0];
  if (!session.ok || !cookie) throw new SetupError(`Guest session failed (${session.status})`);

  const created = await post(
    '/cases',
    {
      bank_slug: 'state-bank-of-india',
      consent_accepted: true,
      ai_consent_accepted: true,
      frozen_amount_paise: 200000,
    },
    { Cookie: cookie, 'Idempotency-Key': crypto.randomUUID() },
  );
  const id = created.ok ? (await created.json()).id : null;
  if (!id) throw new SetupError(`Creating a case failed (${created.status})`);

  const started = Date.now();
  const res = await post(
    `/cases/${id}/notice-analysis`,
    { input_kind: 'text', pasted_text: notice },
    { Cookie: cookie },
  );
  const body = await res.json().catch(() => ({}));
  return { analysis: body.analysis ?? null, ms: Date.now() - started };
}
