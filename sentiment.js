const Sentiment = {
  lexicon: {
    en: {
      distress: ['fraud','stolen','scam','unauthorized','emergency','not me','help','wrong amount'],
      negative: ['problem','complaint','wrong','error','not working','delay','issue','unable','bad'],
      positive: ['thank','great','helpful','good','received','resolved','ok','fine']
    },
    hi: {
      distress: ['धोखाधड़ी','चोरी','फर्जी','मदद','आपातकाल','गलत लेनदेन'],
      negative: ['समस्या','शिकायत','गलत','नहीं हुआ','देरी','परेशानी'],
      positive: ['धन्यवाद','ठीक है','अच्छा','मिल गया','सही']
    },
    ta: {
      distress: ['மோசடி','திருட்டு','உதவி','அவசரம்','தவறான பரிவர்த்தனை'],
      negative: ['பிரச்சனை','புகார்','தவறு','வேலை செய்யவில்லை'],
      positive: ['நன்றி','சரி','நல்லது','கிடைத்தது']
    },
    te: {
      distress: ['మోసం','దొంగతనం','సహాయం','తప్పు లావాదేవీ'],
      negative: ['సమస్య','ఫిర్యాదు','తప్పు','పనిచేయడం లేదు'],
      positive: ['ధన్యవాదాలు','సరే','మంచిది','వచ్చింది']
    },
    bn: {
      distress: ['জালিয়াতি','চুরি','সাহায্য','জরুরি'],
      negative: ['সমস্যা','অভিযোগ','ভুল','কাজ করছে না'],
      positive: ['ধন্যবাদ','ঠিক আছে','ভালো','পেয়েছি']
    },
    kn: {
      distress: ['ವಂಚನೆ','ಕಳ್ಳತನ','ಸಹಾಯ','ತಪ್ಪು ವಹಿವಾಟು'],
      negative: ['ಸಮಸ್ಯೆ','ದೂರು','ತಪ್ಪು','ಕೆಲಸ ಮಾಡುತ್ತಿಲ್ಲ'],
      positive: ['ಧನ್ಯವಾದ','ಸರಿ','ಒಳ್ಳೆಯದು','ಸಿಕ್ಕಿತು']
    },
    ml: {
      distress: ['തട്ടിപ്പ്','മോഷണം','സഹായം','തെറ്റായ ഇടപാട്'],
      negative: ['പ്രശ്നം','പരാതി','തെറ്റ്','പ്രവർത്തിക്കുന്നില്ല'],
      positive: ['നന്ദി','ശരി','നല്ലത്','ലഭിച്ചു']
    }
  },

  analyze(text, lang = 'en') {
    const lower = text.toLowerCase();
    const l = this.lexicon[lang] || this.lexicon.en;

    if (l.distress?.some(w => lower.includes(w.toLowerCase())))
      return { label: 'DISTRESS', score: -2, escalate: true,  emoji: '🚨', color: '#dc2626' };
    if (l.negative?.some(w => lower.includes(w.toLowerCase())))
      return { label: 'NEGATIVE', score: -1, escalate: false, emoji: '⚠️', color: '#f97316' };
    if (l.positive?.some(w => lower.includes(w.toLowerCase())))
      return { label: 'POSITIVE', score:  1, escalate: false, emoji: '✅', color: '#16a34a' };
    return   { label: 'NEUTRAL',  score:  0, escalate: false, emoji: '➖', color: '#6b7280' };
  }
};