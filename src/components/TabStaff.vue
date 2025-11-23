<script setup lang="ts">
import { computed } from 'vue';

interface TabNote {
  string: number; // 1-6 (1 is high E, 6 is low E)
  fret: number;
}

const props = defineProps<{
  notes: TabNote[];
}>();

const emit = defineEmits<{
  (e: 'noteClick', index: number): void;
}>();

// We'll render the notes from left to right.
// The container will scroll horizontally if needed.
</script>

<template>
  <div class="tab-container">
    <div class="tab-staff">
      <!-- 6 strings -->
      <div v-for="stringNum in 6" :key="stringNum" class="tab-line">
        <div class="line-content">
          <!-- Render notes for this string -->
           <div
            v-for="(note, index) in notes"
            :key="index"
            class="note-placeholder"
            :style="{ left: `${index * 40 + 20}px` }"
           >
             <span
                v-if="note.string === stringNum"
                class="fret-number"
                @click="emit('noteClick', index)"
             >
                {{ note.fret }}
             </span>
           </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tab-container {
  width: 100%;
  overflow-x: auto;
  background: #222;
  padding: 20px;
  border-radius: 8px;
  border: 1px solid #444;
}

.tab-staff {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px; /* Space between strings */
  min-width: 100%;
  width: max-content; /* Allow growing */
  padding-right: 50px;
}

.tab-line {
  position: relative;
  height: 1px;
  background: #888;
  width: 100%;
}

.line-content {
  position: relative;
  width: 100%;
  height: 100%;
}

.note-placeholder {
  position: absolute;
  top: -10px; /* Center on line */
  width: 30px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.fret-number {
  background: #222; /* Mask the line */
  color: #fff;
  font-family: monospace;
  font-size: 14px;
  padding: 0 4px;
  font-weight: bold;
  cursor: pointer;
  user-select: none;
}
.fret-number:hover {
    color: var(--secondary-color, #42b883);
}
</style>
