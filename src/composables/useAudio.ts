import { ref } from 'vue';

export function useAudio() {
  const audioContext = ref<AudioContext | null>(null);
  const activeOscillators = new Map<number, { osc: OscillatorNode, gain: GainNode }>();

  const initAudio = () => {
    if (!audioContext.value) {
      audioContext.value = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioContext.value.state === 'suspended') {
      audioContext.value.resume();
    }
  };

  const midiToFreq = (midi: number) => {
    return 440 * Math.pow(2, (midi - 69) / 12);
  };

  const makeDistortionCurve = (amount: number) => {
    const k = typeof amount === 'number' ? amount : 50;
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < n_samples; ++i) {
      const x = (i * 2) / n_samples - 1;
      curve[i] = (3 + k) * x * 20 * deg / (Math.PI + k * Math.abs(x));
    }
    return curve;
  };

  const playNote = (midiNote: number) => {
    initAudio();
    if (!audioContext.value) return;

    if (activeOscillators.has(midiNote)) {
      stopNote(midiNote);
    }

    const osc = audioContext.value.createOscillator();
    const gain = audioContext.value.createGain();
    const filter = audioContext.value.createBiquadFilter();
    const distortion = audioContext.value.createWaveShaper();

    // Oscillator: Sawtooth for harmonics
    osc.type = 'sawtooth';
    osc.frequency.value = midiToFreq(midiNote);

    // Filter: Lowpass to tame the sawtooth
    filter.type = 'lowpass';
    filter.frequency.value = 2000; // Cutoff
    filter.Q.value = 1; // Resonance

    // Distortion: Soft overdrive
    distortion.curve = makeDistortionCurve(100);
    distortion.oversample = '4x';

    // Envelope
    const now = audioContext.value.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.02); // Fast attack
    gain.gain.exponentialRampToValueAtTime(0.1, now + 1.5); // Sustain level

    // Chain: Osc -> Filter -> Distortion -> Gain -> Dest
    osc.connect(filter);
    filter.connect(distortion);
    distortion.connect(gain);
    gain.connect(audioContext.value.destination);

    osc.start();
    activeOscillators.set(midiNote, { osc, gain });
  };

  const stopNote = (midiNote: number) => {
    if (!audioContext.value || !activeOscillators.has(midiNote)) return;

    const { osc, gain } = activeOscillators.get(midiNote)!;

    const now = audioContext.value.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2); // Release

    osc.stop(now + 0.2);

    setTimeout(() => {
        if (activeOscillators.get(midiNote)?.osc === osc) {
             activeOscillators.delete(midiNote);
        }
    }, 250);
  };

  return {
    playNote,
    stopNote
  };
}
