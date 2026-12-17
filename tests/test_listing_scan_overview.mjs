import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { listingScanProfile, listingScanProfileOrigin } from '../static/listing-scan-profile.js';
import { listingScanPreviewMarkup } from '../static/listing-scan-preview.js';
import { overviewSnapshot, discoveryFilterMenu } from '../static/discovery-layout.js';

const esc = value => String(value).replace(/[&<>"]/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
const digest = value => createHash('sha256').update(value).digest('hex');

test('bundle matches the exact ex-miriad profile byte digest and commit pin', () => {
  assert.match(listingScanProfileOrigin.sourceCommit, /^[a-f0-9]{40}$/);
  assert.equal(digest(JSON.stringify(listingScanProfile, null, 2) + '\n'), listingScanProfileOrigin.sourceSha256);
});
test('only Overview renders the shared preview; discovery toolbar stays unchanged', () => {
  const args = { ted:null, entry:null, newIds:new Set(), pilot:null, esc, fmt:String, summary:'', indicator:'' };
  const page = overviewSnapshot(args);
  assert.match(page, /Ροή σάρωσης αγγελιών/);
  assert.match(page, /ex-miriad/);
  assert.match(page, /7 ημερών/);
  assert.ok(page.indexOf('Έλεγχος δικαιώματος') < page.indexOf('Επαλήθευση αρχικής'));
  assert.ok(page.indexOf('Επαλήθευση αρχικής') < page.indexOf('Χειροκίνητος έλεγχος'));
  assert.match(page, /δεν ξεκινά σάρωση/);
  assert.doesNotMatch(discoveryFilterMenu(args), /bio-listing-preview-title/);
});
test('limits and labels are read from a validated profile, not hardcoded', () => {
  const next = structuredClone(listingScanProfile);
  next.revision = 2;
  next.options.maxOriginalAgeDays = 3;
  assert.match(listingScanPreviewMarkup(esc, next), /έκδοση 2 · αρχική δημοσίευση έως 3 ημερών/);
});
test('missing, future, or unsafe profiles cannot present an active flow', () => {
  const wrongVersion = { ...listingScanProfile, schemaVersion: 2 };
  const wrongOrder = { ...listingScanProfile, steps: [...listingScanProfile.steps].reverse() };
  const noReview = { ...listingScanProfile, options:{ maxOriginalAgeDays:7, manualReviewRequired:false } };
  const excessive = { ...listingScanProfile, options:{ maxOriginalAgeDays:90, manualReviewRequired:true } };
  for (const bad of [null, wrongVersion, wrongOrder, noReview, excessive]) {
    const card = listingScanPreviewMarkup(esc, bad);
    assert.match(card, /δεν είναι διαθέσιμη/);
    assert.doesNotMatch(card, /<ol>/);
  }
});
