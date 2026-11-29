// Audio Synthesizer and Voice Announcer using Web Audio API and Web Speech API
// Zero external sound asset dependencies - works completely offline!

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Plays a rich, airport/hospital-style two-tone announcement chime
 */
export function playAnnouncementChime() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // First Tone: F5 (698.46 Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(698.46, now);
    gain1.gain.setValueAtTime(0.3, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.55);

    // Second Tone: A5 (880 Hz)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880.00, now + 0.22);
    gain2.gain.setValueAtTime(0.35, now + 0.22);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.22);
    osc2.stop(now + 0.95);

    // Third Harmonic Tone: C6 (1046.5 Hz) for extra crispness
    const osc3 = ctx.createOscillator();
    const gain3 = ctx.createGain();
    osc3.type = 'triangle';
    osc3.frequency.setValueAtTime(1046.5, now + 0.42);
    gain3.gain.setValueAtTime(0.2, now + 0.42);
    gain3.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
    osc3.connect(gain3);
    gain3.connect(ctx.destination);
    osc3.start(now + 0.42);
    osc3.stop(now + 1.2);
  } catch (err) {
    console.warn("Audio chime prevented by browser autoplay policy:", err);
  }
}

/**
 * Plays a soft double-pulse alert for "Your turn is near"
 */
export function playTurnNearAlert() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [0, 0.18].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now + offset); // D5
      gain.gain.setValueAtTime(0.25, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.15);
    });
  } catch (err) {
    console.warn("Audio alert error:", err);
  }
}

/**
 * Speaks out the token number and counter using native Web Speech Synthesis
 */
export function announceTokenVoice(tokenNumber, counterNameOrNumber) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  try {
    // Cancel previous speech if still reading
    window.speechSynthesis.cancel();

    // Format spoken string: "Token A 0 4 2, please proceed to Counter 1"
    const formattedToken = tokenNumber.split('').join(' ');
    const text = `Attention please. Token ${formattedToken}, please proceed to ${counterNameOrNumber}`;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95; // Slightly deliberate for clarity
    utterance.pitch = 1.05;
    utterance.volume = 1.0;

    // Pick English female/clarity voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(
      (v) => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha') || v.name.includes('Zira'))
    ) || voices.find((v) => v.lang.startsWith('en'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    // Delay slightly to follow the chime
    setTimeout(() => {
      window.speechSynthesis.speak(utterance);
    }, 600);
  } catch (err) {
    console.warn("Speech synthesis error:", err);
  }
}
