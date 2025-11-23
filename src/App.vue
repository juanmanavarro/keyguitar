<script setup lang="ts">
import { ref } from 'vue';
import Fretboard from './components/Fretboard.vue';
import TabStaff from './components/TabStaff.vue';
import { useMidi } from './composables/useMidi';
import { useAudio } from './composables/useAudio';

const { playNote, stopNote } = useAudio();

interface TabNote {
  string: number;
  fret: number;
}

const recordedNotes = ref<TabNote[]>([]);

// Standard Tuning: E2, A2, D3, G3, B3, E4
// MIDI: 40, 45, 50, 55, 59, 64
// We use the same default as Fretboard for now.
// Ideally this should be shared state.
const stringBaseNotes = [64, 59, 55, 50, 45, 40]; // High E to Low E (Strings 1 to 6)

const findTabPosition = (midiNote: number): TabNote => {
  // Try to find a position on lower frets first (0-5), then mid (5-12), etc.
  // Or simply iterate strings and find the first one that fits reasonable range.

  // Strategy: Check each string. If note can be played on fret 0-22, it's a candidate.
  // Prefer position with lowest fret number, but maybe not open strings if we want "fretted" sound?
  // Let's just pick the lowest fret number possible > 0, or 0 if open string.

  let bestPos: TabNote | null = null;

  for (let s = 0; s < stringBaseNotes.length; s++) {
    const base = stringBaseNotes[s];
    const fret = midiNote - base;

    if (fret >= 0 && fret <= 22) {
      if (!bestPos || fret < bestPos.fret) {
         bestPos = { string: s + 1, fret };
      }
    }
  }

  return bestPos || { string: 1, fret: 0 }; // Fallback (shouldn't happen for guitar range notes)
};

const recordNote = (note: number) => {
    const pos = findTabPosition(note);
    recordedNotes.value.push(pos);
};

const { activeNotes, error, isSupported } = useMidi({
    onNoteOn: (note) => {
        playNote(note);
        recordNote(note);
    },
    onNoteOff: (note) => stopNote(note)
});

const onManualNoteOn = (note: number) => {
    if (!activeNotes.value.includes(note)) {
        activeNotes.value.push(note);
        playNote(note);
        recordNote(note);
    }
};

const onManualNoteOff = (note: number) => {
    activeNotes.value = activeNotes.value.filter(n => n !== note);
    stopNote(note);
};

const clearRecording = () => {
    recordedNotes.value = [];
};

const toggleNotePosition = (index: number) => {
    const currentNote = recordedNotes.value[index];
    // Calculate MIDI value
    // stringBaseNotes is 0-indexed (0 is string 1), currentNote.string is 1-indexed
    const baseNote = stringBaseNotes[currentNote.string - 1];
    const midiValue = baseNote + currentNote.fret;

    // Find all possible positions
    const possiblePositions: TabNote[] = [];
    for (let s = 0; s < stringBaseNotes.length; s++) {
        const base = stringBaseNotes[s];
        const fret = midiValue - base;
        if (fret >= 0 && fret <= 22) {
            possiblePositions.push({ string: s + 1, fret });
        }
    }

    if (possiblePositions.length <= 1) return;

    // Find current index in possible positions
    // We match by string and fret because multiple strings could theoretically have the same note (unison),
    // though with standard tuning and 22 frets, unisons are on different strings.
    const currentIndex = possiblePositions.findIndex(
        p => p.string === currentNote.string && p.fret === currentNote.fret
    );

    // Cycle to next
    const nextIndex = (currentIndex + 1) % possiblePositions.length;
    recordedNotes.value[index] = possiblePositions[nextIndex];
};
</script>

<template>
  <div class="app-container">
    <h1>KeyGuitar 🎸</h1>

    <div v-if="error" class="error-message">
      {{ error }}
    </div>

    <div v-else-if="!isSupported" class="loading-message">
      Requesting MIDI Access...
    </div>

    <div class="status-bar">
      <span v-if="activeNotes.length === 0">Play a note on your MIDI keyboard or click the fretboard...</span>
      <span v-else>Active Notes: {{ activeNotes.join(', ') }}</span>
    </div>

    <Fretboard
        :activeNotes="activeNotes"
        @noteOn="onManualNoteOn"
        @noteOff="onManualNoteOff"
    />

    <div class="tab-section">
        <div class="tab-header">
            <h2>Recording</h2>
            <button @click="clearRecording" class="reset-btn">Reset</button>
        </div>
        <TabStaff
            :notes="recordedNotes"
            @noteClick="toggleNotePosition"
        />
    </div>

    <div class="instructions">
        <p>Connect your MIDI keyboard and play to see the notes on the fretboard.</p>
    </div>
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.error-message {
  color: #cf6679;
  background: rgba(207, 102, 121, 0.1);
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid #cf6679;
}

.status-bar {
  font-size: 1.2rem;
  color: var(--secondary-color);
  min-height: 1.5em;
}

.tab-section {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.tab-header {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-left: 10px;
}

.tab-section h2 {
    color: #888;
    font-size: 1.2rem;
    margin: 0;
}

.reset-btn {
    background: #333;
    color: #aaa;
    border: 1px solid #555;
    padding: 5px 15px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 0.9rem;
    transition: all 0.2s;
}

.reset-btn:hover {
    background: #444;
    color: #fff;
    border-color: #666;
}

.instructions {
    margin-top: 2rem;
    color: #888;
    font-size: 0.9rem;
}
</style>
