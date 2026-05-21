const Speech = {
  speak: (text, langCode) => {
    if (!text) return;
    window.speechSynthesis.cancel();

    const lang = langCode || localStorage.getItem('langSpeech') || 'en-IN';

    // Primary: use Web Speech API directly
    const trySpeak = () => {
      const utt  = new SpeechSynthesisUtterance(text);
      utt.lang   = lang;
      utt.rate   = 0.88;
      utt.pitch  = 1;

      // Try to find a matching voice
      const voices  = window.speechSynthesis.getVoices();
      const matched = voices.find(v =>
        v.lang === lang ||
        v.lang.startsWith(lang.split('-')[0])
      );
      if (matched) utt.voice = matched;

      utt.onerror = () => {
        // Fallback: Google TTS popup
        Speech._googleTTS(text, lang);
      };

      window.speechSynthesis.speak(utt);
    };

    // Voices may not be loaded yet
    if (window.speechSynthesis.getVoices().length > 0) {
      trySpeak();
    } else {
      window.speechSynthesis.onvoiceschanged = () => trySpeak();
      // Trigger voice load
      window.speechSynthesis.getVoices();
      // Fallback after 800ms if voices never load
      setTimeout(() => {
        if (window.speechSynthesis.getVoices().length === 0) {
          Speech._googleTTS(text, lang);
        }
      }, 800);
    }
  },

  _googleTTS: (text, lang) => {
    const code   = lang.split('-')[0];
    const url    = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${code}&client=tw-ob&q=${encodeURIComponent(text)}`;
    const audio  = new Audio(url);
    audio.play().catch(() => {
      console.warn('Google TTS also failed. Text was:', text);
    });
  },

  stop: () => {
    window.speechSynthesis?.cancel();
  }
};