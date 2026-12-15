import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import DefaultInput, { OldHangulInput, composeHangul, INITIALS, MEDIALS, FINALS } from 'old-hangul-input';

test('ESM and CommonJS can load the package without a DOM', () => {
  const cjs = createRequire(import.meta.url)('old-hangul-input');
  assert.equal(DefaultInput, OldHangulInput);
  assert.equal(cjs.default, cjs.OldHangulInput);
  assert.equal(cjs.composeHangul('ㅎ', 'ㅏ', 'ㄴ'), '한');
});

test('all 11,172 modern syllables compose in both compatibility and positional jamo', () => {
  const leads = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const vowels = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  const tails = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
  for (let l = 0; l < leads.length; l++) {
    for (let v = 0; v < vowels.length; v++) {
      for (let t = 0; t < tails.length; t++) {
        const expected = String.fromCharCode(0xac00 + l * 588 + v * 28 + t);
        assert.equal(composeHangul(leads[l], vowels[v], tails[t]), expected);
        assert.equal(composeHangul(String.fromCharCode(0x1100 + l),
          String.fromCharCode(0x1161 + v), t ? String.fromCharCode(0x11a7 + t) : ''), expected);
      }
    }
  }
});

test('archaic and mixed jamo preserve distinctions and use positional forms', () => {
  assert.equal(composeHangul('ㅎ', 'ㆍ', 'ㄴ'), '\u1112\u119e\u11ab');
  assert.equal(composeHangul('ㅿ', 'ㆎ', 'ㆁ'), '\u1140\u11a1\u11f0');
  assert.equal(composeHangul('ㆁ', 'ㅏ', 'ㆆ'), '\u114c\u1161\u11f9');
  assert.equal(composeHangul('\ua960', '\ud7b0', '\ud7cb'), '\ua960\ud7b0\ud7cb');
  assert.equal(composeHangul('ᄀ', 'ᆞ', 'ᆯ'), 'ᄀᆞᆯ');
  assert.equal(composeHangul('', 'ㆍ'), 'ㆍ');
  assert.equal(composeHangul('ㄱ', ''), 'ㄱ');
});

test('key lists have no duplicates and include Extended-A/B endpoints', () => {
  for (const keys of [INITIALS, MEDIALS, FINALS]) assert.equal(new Set(keys).size, keys.length);
  assert.ok(INITIALS.includes('\ua960') && INITIALS.includes('\ua97c'));
  assert.ok(MEDIALS.includes('\ud7b0') && MEDIALS.includes('\ud7c6'));
  assert.ok(FINALS.includes('\ud7cb') && FINALS.includes('\ud7fb'));
});
