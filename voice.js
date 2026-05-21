const Voice = {
  _stream: null,
  _recognition: null,

  // Request mic permission explicitly
  requestPermission: async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      Voice._stream = stream;
      return true;
    } catch(e) {
      console.warn('Mic permission denied:', e);
      return false;
    }
  },

  // Start recognition and fill a target element
  start: async (targetId, btnId, onResult) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert('Voice input requires Chrome browser. Please open in Chrome.');
      return;
    }

    const permitted = await Voice.requestPermission();
    if (!permitted) {
      alert('Microphone access denied. Please allow microphone in your browser settings.');
      return;
    }

    const lang = localStorage.getItem('langSpeech') || 'en-IN';
    const btn  = btnId ? document.getElementById(btnId) : null;

    if (btn) { btn.classList.add('listening'); btn.textContent = '⏹'; }

    const rec      = new SR();
    rec.lang       = lang;
    rec.continuous = false;
    rec.interimResults = false;
    Voice._recognition = rec;

    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      const target = document.getElementById(targetId);
      if (target) {
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
          target.value = target.value ? target.value + ' ' + text : text;
        }
      }
      if (btn) { btn.classList.remove('listening'); btn.textContent = '🎤'; }
      if (onResult) onResult(text);
      Voice._stopStream();
    };

    rec.onerror = (e) => {
      console.warn('Speech error:', e.error);
      if (btn) { btn.classList.remove('listening'); btn.textContent = '🎤'; }
      Voice._stopStream();
      if (e.error === 'not-allowed') {
        alert('Microphone blocked. Check your browser address bar and allow microphone.');
      }
    };

    rec.onend = () => {
      if (btn) { btn.classList.remove('listening'); btn.textContent = '🎤'; }
    };

    try { rec.start(); }
    catch(e) { console.warn('rec.start error:', e); }
  },

  // For big mic button — promise-based, returns transcript
  listen: async (btnId) => {
    return new Promise(async (resolve, reject) => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { reject('no-sr'); return; }

      const permitted = await Voice.requestPermission();
      if (!permitted) { reject('no-permission'); return; }

      const lang = localStorage.getItem('langSpeech') || 'en-IN';
      const btn  = btnId ? document.getElementById(btnId) : null;
      if (btn) { btn.classList.add('listening'); btn.textContent = '⏹'; }

      const rec = new SR();
      rec.lang  = lang;
      rec.continuous    = false;
      rec.interimResults = false;

      rec.onresult = (e) => {
        const text = e.results[0][0].transcript;
        if (btn) { btn.classList.remove('listening'); btn.textContent = '🎤'; }
        Voice._stopStream();
        resolve(text);
      };
      rec.onerror = (e) => {
        if (btn) { btn.classList.remove('listening'); btn.textContent = '🎤'; }
        Voice._stopStream();
        reject(e.error);
      };
      rec.onend = () => {
        if (btn) { btn.classList.remove('listening'); btn.textContent = '🎤'; }
      };

      try { rec.start(); }
      catch(e) { reject(e); }
    });
  },

  stop: () => {
    if (Voice._recognition) {
      try { Voice._recognition.stop(); } catch(e) {}
      Voice._recognition = null;
    }
    Voice._stopStream();
  },

  _stopStream: () => {
    if (Voice._stream) {
      Voice._stream.getTracks().forEach(t => t.stop());
      Voice._stream = null;
    }
  }
};