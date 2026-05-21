const Templates = {
  fill: (text, values) => {
    let filled = text;
    Object.entries(values).forEach(([key, val]) => {
      filled = filled.replace(new RegExp(`\\{${key}\\}`, 'g'), val);
    });
    return filled;
  },
  getForLanguage: (template, lang, values) => {
    const translations = template.translations || {};
    const base = translations[lang] || template.simplified_english || template.english_text;
    return Templates.fill(base, values);
  },
  validateNumerics: (filledText, values) => {
    const missing = [];
    Object.entries(values).forEach(([key, val]) => {
      if (val && !filledText.includes(val)) missing.push(key);
    });
    return { ok: missing.length === 0, missing };
  }
};