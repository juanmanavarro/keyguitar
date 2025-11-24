import { ref, onMounted } from 'vue';

export function useMidi(callbacks?: {
    onNoteOn?: (note: number) => void,
    onNoteOff?: (note: number) => void
}) {
  const activeNotes = ref<number[]>([]);
  const error = ref<string | null>(null);
  const isSupported = ref<boolean>(false);

  const onMidiMessage = (event: MIDIMessageEvent) => {
    const data = event.data;
    if (!data) {
      return;
    }

    const command = data[0];
    const note = data[1];
    const velocity = data[2];

    if (command === undefined || note === undefined || velocity === undefined) {
      return;
    }

    // MIDI Command constants
    // 144 = Note On (channel 1)
    // 128 = Note Off (channel 1)
    // Some devices send Note On with velocity 0 for Note Off

    // Mask off the channel (lower 4 bits) to handle all channels
    const cmd = command & 0xf0;

    if (cmd === 144 && velocity > 0) {
      // Note On
      if (!activeNotes.value.includes(note)) {
        activeNotes.value.push(note);
        callbacks?.onNoteOn?.(note);
      }
    } else if (cmd === 128 || (cmd === 144 && velocity === 0)) {
      // Note Off
      activeNotes.value = activeNotes.value.filter(n => n !== note);
      callbacks?.onNoteOff?.(note);
    }
  };

  const setupMidi = async () => {
    if (!navigator.requestMIDIAccess) {
      error.value = "Web MIDI API is not supported in this browser.";
      return;
    }

    try {
      const midiAccess = await navigator.requestMIDIAccess();
      isSupported.value = true;

      // Listen to all inputs
      midiAccess.inputs.forEach((input) => {
        input.onmidimessage = onMidiMessage;
      });

      // Handle new connections
      midiAccess.onstatechange = (e: MIDIConnectionEvent) => {
        const port = e.port;
        if (port?.type === 'input' && port.state === 'connected') {
           (port as MIDIInput).onmidimessage = onMidiMessage;
        }
      };

    } catch (err) {
      error.value = "Could not access MIDI devices: " + err;
    }
  };

  onMounted(() => {
    setupMidi();
  });

  return {
    activeNotes,
    error,
    isSupported
  };
}
