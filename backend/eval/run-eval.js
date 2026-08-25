/**
 * A minimal evaluation runner. Reads eval-set.json, sends each question
 * to your running API, and checks whether the expected keywords show up
 * in the answer. This does NOT call OpenAI directly, it calls YOUR API
 * (so it's testing the whole pipeline: retrieval + generation together),
 * which means the backend server must already be running.
 *
 * Usage: npm run eval
 * (requires EVAL_API_URL, EVAL_EMAIL, EVAL_PASSWORD in your environment,
 * or edit the constants below directly for a quick local run)
 */
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const API_URL = process.env.EVAL_API_URL || 'http://localhost:5000/api';
const EMAIL = process.env.EVAL_EMAIL;
const PASSWORD = process.env.EVAL_PASSWORD;

async function login() {
  if (!EMAIL || !PASSWORD) {
    console.error('Set EVAL_EMAIL and EVAL_PASSWORD environment variables to an existing account before running eval.');
    process.exit(1);
  }
  const { data } = await axios.post(`${API_URL}/auth/login`, { email: EMAIL, password: PASSWORD });
  return data.token;
}

async function runEval() {
  const evalSet = JSON.parse(fs.readFileSync(path.join(__dirname, 'eval-set.json'), 'utf-8'));
  const token = await login();

  let passed = 0;
  const results = [];

  for (const item of evalSet) {
    try {
      const { data } = await axios.post(
        `${API_URL}/query`,
        { question: item.question },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const answerLower = data.answer.toLowerCase();
      const missingKeywords = item.expectedKeywords.filter(
        (kw) => !answerLower.includes(kw.toLowerCase())
      );
      const ok = missingKeywords.length === 0;
      if (ok) passed += 1;

      results.push({ id: item.id, question: item.question, ok, missingKeywords, answer: data.answer });
    } catch (err) {
      results.push({ id: item.id, question: item.question, ok: false, error: err.message });
    }
  }

  console.log('\n=== Eval results ===\n');
  for (const r of results) {
    console.log(`[${r.ok ? 'PASS' : 'FAIL'}] ${r.id}: ${r.question}`);
    if (!r.ok && r.missingKeywords) console.log(`  missing: ${r.missingKeywords.join(', ')}`);
    if (r.error) console.log(`  error: ${r.error}`);
  }
  console.log(`\n${passed}/${evalSet.length} passed\n`);
}

runEval().catch((err) => {
  console.error('Eval run failed:', err.message);
  process.exit(1);
});
