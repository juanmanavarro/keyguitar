<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const props = defineProps<{
  activeNotes: number[];
}>();

// Standard Tuning: E2, A2, D3, G3, B3, E4
// MIDI numbers: E2=40, A2=45, D3=50, G3=55, B3=59, E4=64
const defaultTuning = [64, 59, 55, 50, 45, 40];
const savedTuning = localStorage.getItem('guitarTuning');
const stringBaseNotes = ref(savedTuning ? JSON.parse(savedTuning) : defaultTuning);

watch(stringBaseNotes, (newTuning) => {
    localStorage.setItem('guitarTuning', JSON.stringify(newTuning));
}, { deep: true });

const numFrets = 22;

const notesLatin = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'];
const notesAnglo = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const savedNotation = localStorage.getItem('notationMode');
const notationMode = ref<'latin' | 'anglo'>(savedNotation === 'anglo' ? 'anglo' : 'latin');

watch(notationMode, (newMode) => {
    localStorage.setItem('notationMode', newMode);
});

const getNoteLabel = (midiNote: number) => {
    const index = midiNote % 12;
    return notationMode.value === 'latin' ? notesLatin[index] : notesAnglo[index];
};

const isNoteActive = (stringIndex: number, fretIndex: number) => {
  const noteValue = stringBaseNotes.value[stringIndex] + fretIndex;
  return props.activeNotes.includes(noteValue);
};

const isFretActive = (fretIndex: number) => {
    return stringBaseNotes.value.some((baseNote) => {
        const noteValue = baseNote + fretIndex;
        return props.activeNotes.includes(noteValue);
    });
};

const getNoteName = (stringIndex: number, fretIndex: number) => {
    const noteValue = stringBaseNotes.value[stringIndex] + fretIndex;
    return getNoteLabel(noteValue);
}



const adjustTuning = (stringIndex: number, semitones: number) => {
    stringBaseNotes.value[stringIndex] += semitones;
};

const emit = defineEmits<{
  (e: 'noteOn', note: number): void;
  (e: 'noteOff', note: number): void;
}>();

const handleNoteOn = (stringIndex: number, fretIndex: number) => {
    const noteValue = stringBaseNotes.value[stringIndex] + fretIndex;
    emit('noteOn', noteValue);
};

const handleNoteOff = (stringIndex: number, fretIndex: number) => {
    const noteValue = stringBaseNotes.value[stringIndex] + fretIndex;
    emit('noteOff', noteValue);
};

</script>

<template>
  <div class="fretboard-container">
    <div class="controls-header">
        <div class="notation-selector">
            <label>
                <input type="radio" value="latin" v-model="notationMode"> Latin
            </label>
            <label>
                <input type="radio" value="anglo" v-model="notationMode"> English
            </label>
        </div>
    </div>

    <div class="fretboard">
      <!-- Render Strings -->
      <div
        v-for="(baseNote, stringIndex) in stringBaseNotes"
        :key="`string-${stringIndex}`"
        class="string"
      >
        <!-- Tuning Label -->
        <div class="tuning-controls">
            <button @click="adjustTuning(stringIndex, -1)" class="tune-btn">-</button>
            <div class="tuning-label">
                {{ getNoteLabel(baseNote) }}
            </div>
            <button @click="adjustTuning(stringIndex, 1)" class="tune-btn">+</button>
        </div>

        <!-- Render Frets for each string -->
        <div
          v-for="fretIndex in numFrets + 1"
          :key="`fret-${fretIndex - 1}`"
          class="fret-cell"
          :class="{ 'open-string': fretIndex === 1 }"
          @mousedown="handleNoteOn(stringIndex, fretIndex - 1)"
          @mouseup="handleNoteOff(stringIndex, fretIndex - 1)"
          @mouseleave="handleNoteOff(stringIndex, fretIndex - 1)"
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
                :class="{
                    'nut-number': i === 1,
                    'active-fret': isFretActive(i - 1)
                }"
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
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.controls-header {
    display: flex;
    justify-content: flex-end;
}

.notation-selector {
    display: flex;
    gap: 15px;
    background: #333;
    padding: 5px 15px;
    border-radius: 20px;
}

.notation-selector label {
    cursor: pointer;
    color: #aaa;
    font-size: 0.9rem;
    display: flex;
    align-items: center;
    gap: 5px;
}

.notation-selector input {
    accent-color: var(--secondary-color);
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
  cursor: pointer;
}

.open-string {
    border-right: 4px solid #ddd; /* Nut */
    flex: 0 0 50px; /* Nut width */
    background: #1a1a1a;
}

.tuning-controls {
    display: flex;
    align-items: center;
    margin-right: 10px;
    z-index: 5;
}

.tune-btn {
    background: #333;
    border: none;
    color: #888;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    cursor: pointer;
    font-size: 0.8rem;
    display: flex;
    justify-content: center;
    align-items: center;
    transition: all 0.2s;
}

.tune-btn:hover {
    background: #555;
    color: #fff;
}

.tuning-label {
  width: 30px;
  text-align: center;
  font-weight: bold;
  color: #000;
  background: var(--primary-color);
  font-size: 0.9rem;
  padding: 4px 0;
  border-radius: 4px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.5);
  margin: 0 5px;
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
    width: 80px; /* Match tuning-controls width */
    margin-right: 10px;
    flex-shrink: 0;
}

.fret-number {
    flex: 1;
    text-align: center;
    font-size: 0.8rem;
    transition: all 0.1s;
}

.active-fret {
    color: var(--secondary-color);
    font-weight: bold;
    text-shadow: 0 0 8px var(--secondary-color);
    transform: scale(1.2);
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
