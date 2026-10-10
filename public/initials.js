// Keep a decorative avatar initial intact for emoji and combining marks.
const initialSegmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
export function nameInitial(name) {
  const text = String(name ?? '').trim();
  const first = initialSegmenter
    ? initialSegmenter.segment(text)[Symbol.iterator]().next().value?.segment
    : Array.from(text)[0];
  return (first || '?').toLocaleUpperCase();
}
