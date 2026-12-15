const initials = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const medials = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const finals = 'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';

function asJamo(
  char: string,
  modern: string,
  start: number,
  historical: Record<string, string>
): string {
  if (char.length !== 1) return char;
  const index = modern.indexOf(char);
  return index >= 0 ? String.fromCharCode(start + index) : historical[char] ?? char;
}

/** Compose a syllable without changing historical jamo into modern lookalikes. */
export function composeHangul(initial: string, medial: string, final = ''): string {
  if (!initial) return medial + final;
  if (!medial) return initial + final;

  const lead = asJamo(initial, initials, 0x1100, { 'ㆁ': 'ᅌ', 'ㆆ': 'ᅙ', 'ㅿ': 'ᅀ' });
  const vowel = asJamo(medial, medials, 0x1161, { 'ㆍ': 'ᆞ', 'ㆎ': 'ᆡ' });
  const tail = asJamo(final, finals, 0x11a8, { 'ㆁ': 'ᇰ', 'ㆆ': 'ᇹ', 'ㅿ': 'ᇫ' });

  if (/^[\u1100-\u1112]$/u.test(lead) && /^[\u1161-\u1175]$/u.test(vowel) &&
      (tail === '' || /^[\u11a8-\u11c2]$/u.test(tail))) {
    return (lead + vowel + tail).normalize('NFC');
  }
  return lead + vowel + tail;
}
