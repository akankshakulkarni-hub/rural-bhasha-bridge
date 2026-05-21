const NumericGuard = {
  extract: (text) => {
    const amounts = [...text.matchAll(/(₹[\d,]+|Rs\.?\s*[\d,]+)/g)].map(m => m[0]);
    const dates   = [...text.matchAll(/\b(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\b/g)].map(m => m[0]);
    return { amounts, dates };
  },
  verify: (original, translated) => {
    const orig = NumericGuard.extract(original);
    const tran = NumericGuard.extract(translated);
    const missingAmounts = orig.amounts.filter(a => !translated.includes(a.replace('₹','')));
    return { ok: missingAmounts.length === 0, missing: missingAmounts };
  },
  highlight: (text) => {
    return text
      .replace(/(₹[\d,]+)/g, '<strong style="color:#276749">$1</strong>')
      .replace(/(\b\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}\b)/g, '<strong style="color:#2b6cb0">$1</strong>');
  }
};