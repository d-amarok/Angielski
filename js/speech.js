const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition || null;

let activeRecognition = null;
let cachedVoices = [];

export function isRecognitionSupported() {
  return Boolean(SpeechRecognitionCtor);
}

export function isSynthesisSupported() {
  return 'speechSynthesis' in window;
}

export function getEnglishVoices() {
  if (!isSynthesisSupported()) return [];
  const all = window.speechSynthesis.getVoices() || [];
  if (all.length) cachedVoices = all;
  const source = all.length ? all : cachedVoices;

  const english = source.filter((v) => /^en(-|_|$)/i.test(v.lang));
  english.sort((a, b) => {
    const score = (v) => {
      let s = 0;
      if (/^en-US/i.test(v.lang)) s += 4;
      else if (/^en-GB/i.test(v.lang)) s += 3;
      if (/Google|Natural|Enhanced|Samantha|Daniel|Arthur|Aria|Jenny/i.test(v.name)) s += 5;
      if (v.localService) s += 1;
      return s;
    };
    return score(b) - score(a);
  });
  return english;
}

export function subscribeVoicesChanged(callback) {
  if (!isSynthesisSupported()) return;
  const handler = () => callback(getEnglishVoices());
  window.speechSynthesis.addEventListener?.('voiceschanged', handler);
  if ('onvoiceschanged' in window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = handler;
  }
  // Immediate invoke + short retry for mobile browsers
  handler();
  setTimeout(handler, 400);
}

export function stopSpeaking() {
  if (isSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function speakText(text, { voiceURI = '', accent = 'en-US', rate = 1.0, onStart, onEnd } = {}) {
  if (!isSynthesisSupported() || !text || !text.trim()) {
    onEnd?.();
    return false;
  }

  stopSpeaking();

  const utterance = new SpeechSynthesisUtterance(text.trim());
  utterance.rate = Number(rate) || 1.0;
  utterance.lang = accent || 'en-US';

  const voices = getEnglishVoices();
  let chosen = null;
  if (voiceURI) {
    chosen = voices.find((v) => v.voiceURI === voiceURI);
  }
  if (!chosen) {
    chosen =
      voices.find((v) => v.lang.toLowerCase().startsWith((accent || 'en-US').toLowerCase())) ||
      voices[0] ||
      null;
  }
  if (chosen) {
    utterance.voice = chosen;
    utterance.lang = chosen.lang;
  }

  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  try {
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

export function stopListening() {
  if (activeRecognition) {
    try {
      activeRecognition.stop();
    } catch {
      // ignore
    }
    activeRecognition = null;
  }
}

export function startListening({ lang = 'en-US', onInterim, onFinal, onEnd, onError } = {}) {
  if (!SpeechRecognitionCtor) {
    onError?.('Twoja przeglądarka nie obsługuje rozpoznawania mowy. Użyj przycisku klawiatury ⌨️.');
    return false;
  }

  stopSpeaking();
  stopListening();

  const recognition = new SpeechRecognitionCtor();
  activeRecognition = recognition;
  recognition.lang = lang || 'en-US';
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;

  let finalTranscript = '';
  let finished = false;

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const transcript = event.results[i][0]?.transcript || '';
      if (event.results[i].isFinal) {
        finalTranscript += `${transcript} `;
      } else {
        interim += transcript;
      }
    }
    const preview = `${finalTranscript}${interim}`.trim();
    if (preview) {
      onInterim?.(preview);
    }
  };

  recognition.onerror = (event) => {
    const code = event?.error || 'unknown';
    if (code === 'aborted') return;
    let msg = 'Nie udało się rozpoznać mowy. Spróbuj ponownie.';
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      msg = 'Brak dostępu do mikrofonu. Zezwól przeglądarce na użycie mikrofonu.';
    } else if (code === 'no-speech') {
      msg = 'Nie wykryto mowy. Kliknij „Mów” i powiedz zdanie po angielsku.';
    } else if (code === 'network') {
      msg = 'Błąd sieciowy rozpoznawania mowy. Sprawdź połączenie z internetem.';
    } else if (code === 'audio-capture') {
      msg = 'Nie wykryto mikrofonu w urządzeniu.';
    }
    onError?.(msg);
  };

  recognition.onend = () => {
    if (finished) return;
    finished = true;
    activeRecognition = null;
    const text = finalTranscript.trim();
    if (text) {
      onFinal?.(text);
    }
    onEnd?.();
  };

  try {
    recognition.start();
    return true;
  } catch (err) {
    activeRecognition = null;
    onError?.(err?.message || 'Nie udało się uruchomić mikrofonu.');
    return false;
  }
}
