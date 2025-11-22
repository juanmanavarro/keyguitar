<script setup lang="ts">
import Fretboard from './components/Fretboard.vue';
import { useMidi } from './composables/useMidi';
import { useAudio } from './composables/useAudio';

const { playNote, stopNote } = useAudio();

const { activeNotes, error, isSupported } = useMidi({
    onNoteOn: (note) => playNote(note),
    onNoteOff: (note) => stopNote(note)
});

const onManualNoteOn = (note: number) => {
    if (!activeNotes.value.includes(note)) {
        activeNotes.value.push(note);
        playNote(note);
    }
};

const onManualNoteOff = (note: number) => {
    activeNotes.value = activeNotes.value.filter(n => n !== note);
    stopNote(note);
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

.instructions {
    margin-top: 2rem;
    color: #888;
    font-size: 0.9rem;
}
</style>
