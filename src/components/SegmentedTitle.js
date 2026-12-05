import React from 'react';

// Keep the selectable, accessible word in normal flow. The decorative layer
// can animate graphemes, or whole words when separate letters lose their shaping.
export default function SegmentedTitle({ text, segmenter, prefix }) {
  let glyphIndex = 0;
  return text.split(/(\s+)/u).map((word, wordIndex) => {
    if (!word.trim()) return word;
    const glyphs = segmenter && !/[\p{Script=Gujarati}\p{Script=Devanagari}]/u.test(word)
      ? Array.from(segmenter.segment(word), part => part.segment)
      : [word];
    const firstGlyph = glyphIndex;
    glyphIndex += glyphs.length;
    return <span className={prefix + '-word'} key={wordIndex}>{word}<span className={prefix + '-lettering'} aria-hidden="true">
      {glyphs.map((glyph, index) => <span key={index} data-glyph={glyph}
        style={{ '--glyph-delay': Math.min((firstGlyph + index) * 32, 480) + 'ms' }} />)}
    </span></span>;
  });
}
