const Translator = {
  translate: async (text, srcLang, tgtLang) => {
    // Check mock translations first (demo safety net)
    for (const [code, langs] of Object.entries(MOCK_TRANSLATIONS)) {
      if (langs[tgtLang]) {
        const templateKey = text.includes('loan') ? 'EMI_REMINDER'
          : text.includes('suspicious') ? 'FRAUD_ALERT'
          : text.includes('KYC') || text.includes('document') ? 'KYC_EXPIRY'
          : null;
        if (templateKey && MOCK_TRANSLATIONS[templateKey]?.[tgtLang]) {
          return MOCK_TRANSLATIONS[templateKey][tgtLang];
        }
      }
    }
    // Try Bhashini API
    try {
      const res = await fetch(
        'https://dhruva-api.bhashini.gov.in/services/inference/pipeline',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pipelineTasks: [{
              taskType: 'translation',
              config: { language: { sourceLanguage: srcLang, targetLanguage: tgtLang } }
            }],
            inputData: { input: [{ source: text }] }
          })
        }
      );
      const data = await res.json();
      return data?.pipelineResponse?.[0]?.output?.[0]?.target || text;
    } catch(e) {
      return text;
    }
  }
};