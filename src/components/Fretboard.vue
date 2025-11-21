<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  activeNotes: number[];
}>();

// Standard Tuning: E2, A2, D3, G3, B3, E4
// MIDI numbers: E2=40, A2=45, D3=50, G3=55, B3=59, E4=64
const stringBaseNotes = [64, 59, 55, 50, 45, 40]; // Top to bottom (High E to Low E)
const stringNames = ['Mi', 'Si', 'Sol', 'Re', 'La', 'Mi'];
const numFrets = 22;

const isNoteActive = (stringIndex: number, fretIndex: number) => {
  const noteValue = stringBaseNotes[stringIndex] + fretIndex;
  return props.activeNotes.includes(noteValue);
};

const getNoteName = (stringIndex: number, fretIndex: number) => {
    const noteValue = stringBaseNotes[stringIndex] + fretIndex;
    const notes = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'];
    return notes[noteValue % 12];
}

</script>

<template>
  <div class="fretboard-container">
    <div class="fretboard">
      <!-- Render Strings -->
      <div
        v-for="(baseNote, stringIndex) in stringBaseNotes"
        :key="`string-${stringIndex}`"
        class="string"
      >
        <!-- Tuning Label -->
        <div class="tuning-label">
          {{ stringNames[stringIndex] }}
        </div>

        <!-- Render Frets for each string -->
        <div
          v-for="fretIndex in numFrets + 1"
          :key="`fret-${fretIndex - 1}`"
          class="fret-cell"
          :class="{ 'open-string': fretIndex === 1 }"
        >
            <!-- Note Marker -->
            <div
                v-if="isNoteActive(stringIndex, fretIndex - 1)"
                class="note-marker"
            >
                {{ getNoteName(stringIndex, fretIndex - 1) }}
            </div>
        </div>
      </div>

      <!-- Fret Markers (Inlays) -->
      <div class="fret-markers">
          <div class="marker-row">
             <div class="tuning-label-spacer"></div>
             <span
                v-for="i in numFrets + 1"
                :key="i"
                class="fret-number"
                :class="{ 'nut-number': i === 1 }"
             >
                {{ i - 1 }}
             </span>
          </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fretboard-container {
  overflow-x: auto;
  padding: 20px;
  background: #222;
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
}

.fretboard {
  display: flex;
  flex-direction: column;
  position: relative;
  min-width: 1000px; /* Ensure it doesn't squash on small screens */
}

.string {
  display: flex;
  height: 40px; /* Space between strings */
  position: relative;
  align-items: center;
}

/* The actual string line */
.string::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  height: 2px;
  background: #888;
  z-index: 1;
  top: 50%;
  transform: translateY(-50%);
  box-shadow: 0 1px 2px rgba(0,0,0,0.5);
}

/* Thicker low strings */
.string:nth-child(4)::before, .string:nth-child(5)::before { height: 3px; }
.string:nth-child(6)::before { height: 4px; }


.fret-cell {
  flex: 1;
  border-right: 2px solid #555; /* Fret wire */
  height: 100%;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2;
}

.open-string {
    border-right: 4px solid #ddd; /* Nut */
    flex: 0 0 50px; /* Nut width */
    background: #1a1a1a;
}

.tuning-label {
  width: 40px;
  text-align: center;
  font-weight: bold;
  color: #000;
  background: var(--primary-color);
  margin-right: 10px;
  z-index: 5;
  font-size: 0.9rem;
  padding: 4px 0;
  border-radius: 4px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.5);
}

.note-marker {
  width: 28px;
  height: 28px;
  background: var(--secondary-color);
  border-radius: 50%;
  z-index: 10;
  box-shadow: 0 0 10px var(--secondary-color);
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 0.8rem;
  font-weight: bold;
  color: #000;
  animation: popIn 0.1s ease-out;
}

@keyframes popIn {
    0% { transform: scale(0); }
    80% { transform: scale(1.2); }
    100% { transform: scale(1); }
}

.fret-markers {
    display: flex;
    margin-top: 10px;
    color: #666;
}

.marker-row {
    display: flex;
    width: 100%;
}

.tuning-label-spacer {
    width: 40px; /* Match tuning-label width */
    margin-right: 10px; /* Match tuning-label margin */
    flex-shrink: 0;
}

.fret-number {
    flex: 1;
    text-align: center;
    font-size: 0.8rem;
}
.nut-number {
    flex: 0 0 50px;
}

/* Single Fret Dots (3, 5, 7, 9, 15, 17, 19, 21) */
/* This is a visual simplification, usually dots are on the board not strings.
   For now, let's keep it simple or add a background layer if needed.
   CSS-only dots on the board background would be better but complex to align with flexbox cells.
*/

</style>
