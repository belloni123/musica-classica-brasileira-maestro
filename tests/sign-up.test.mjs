import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
function load(path) {
  const code = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  new Function('exports', 'require', code)(exports, require);
  return exports;
}

const { parseSignUpFormData, SELF_SIGN_UP_ROLE } = load('../lib/validators/sign-up.ts');
const { resolveSiteText, siteTextDefaults, isSiteTextKey } = load('../lib/content/site-text-defaults.ts');

function form(values) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

const valid = { full_name: ' Maria Silva ', email: ' Maria@Exemplo.COM ', password: 'Orquestra2026', confirmation: 'Orquestra2026' };

test('sign-up accepts a valid form and normalizes name and e-mail', () => {
  const result = parseSignUpFormData(form(valid));
  assert.equal(result.success, true);
  assert.equal(result.data.fullName, 'Maria Silva');
  assert.equal(result.data.email, 'maria@exemplo.com');
});

test('sign-up rejects weak passwords, mismatched confirmation and bad e-mail', () => {
  const weak = parseSignUpFormData(form({ ...valid, password: 'curta', confirmation: 'curta' }));
  assert.equal(weak.success, false);
  assert.equal(weak.error.issues[0].path[0], 'password');
  const mismatch = parseSignUpFormData(form({ ...valid, confirmation: 'Orquestra2027' }));
  assert.equal(mismatch.success, false);
  assert.equal(mismatch.error.issues[0].path[0], 'confirmation');
  assert.equal(parseSignUpFormData(form({ ...valid, email: 'sem-arroba' })).success, false);
});

test('self sign-up gets full catalog access during the test period', () => {
  assert.equal(SELF_SIGN_UP_ROLE, 'subscriber_individual');
});

test('site texts fall back to the default when empty', () => {
  assert.equal(resolveSiteText('welcome_message', '  '), siteTextDefaults.welcome_message);
  assert.equal(resolveSiteText('signup_intro', ' Olá '), 'Olá');
  assert.equal(isSiteTextKey('signup_intro'), true);
  assert.equal(isSiteTextKey('outra'), false);
});
