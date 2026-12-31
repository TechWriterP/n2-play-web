// Every game package stands alone, so each has an identical copy of this file. A unit test keeps the copies the same.

/**
 * Makes a button read text aloud, and stop when pressed again. The button stays hidden without a suitable voice.
 * @param {HTMLButtonElement} button @param {() => string} text @returns {() => void} Stops reading and detaches the button.
 */
export function readAloud(button, text) {
  const speech = window.speechSynthesis;
  if (!speech) return () => {};
  /** @type {SpeechSynthesisUtterance | null} */
  let reading = null;
  // Only voices on this device: a browser's online voices would send the text to another company.
  const voice = () => {
    const voices = speech.getVoices().filter(item => item.localService && item.lang.startsWith('en'));
    const chosen = voices.filter(item => item.default);
    // Safari marks every voice as the default, and some Mac voices are jokes, so prefer the ordinary ones then.
    return (chosen.length === 1 ? chosen[0] : undefined) ?? voices.find(item => /^(Rishi|Samantha|Daniel|Karen|Moira|Tessa)\b/.test(item.name)) ?? voices[0];
  };
  const show = () => { button.hidden = !voice(); };
  const finish = () => { reading = null; button.setAttribute('aria-pressed', 'false'); };
  const stop = () => { if (reading) { finish(); speech.cancel(); } };
  const press = () => {
    if (reading) { stop(); return; }
    const chosen = voice();
    if (!chosen) return;
    const words = new window.SpeechSynthesisUtterance(text());
    words.voice = chosen; words.lang = chosen.lang; words.rate = 0.9;
    words.onend = words.onerror = () => { if (reading === words) finish(); };
    speech.cancel();
    reading = words;
    button.setAttribute('aria-pressed', 'true');
    speech.speak(words);
  };
  show();
  // Some browsers load their voices after the page.
  speech.onvoiceschanged = show;
  button.addEventListener('click', press);
  window.addEventListener('pagehide', stop);
  return () => { stop(); speech.onvoiceschanged = null; button.removeEventListener('click', press); window.removeEventListener('pagehide', stop); };
}
