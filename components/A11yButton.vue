<template>
  <div>
    <!-- Fixed button -->
    <button
      ref="trigger"
      class="a11y-fixed-btn"
      :aria-expanded="open.toString()"
      aria-haspopup="dialog"
      aria-controls="a11y-dialog"
      @click="toggle"
      @keydown.space.prevent="toggle"
      @keydown.enter.prevent="toggle"
      title="Barrierefreiheit Einstellungen"
    >
      ♿
    </button>

    <!-- Dialog / Popup -->
    <div
      v-if="open"
      id="a11y-dialog"
      ref="dialog"
      class="a11y-dialog"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="'a11y-title'"
      @keydown.tab.prevent="onTab"
      @keydown.esc="close"
    >
      <h2 id="a11y-title">Barrierefreihheits-Einstellungen</h2>

      <section class="a11y-section">
        <label>Schriftgröße</label>
        <div class="btn-group">
          <button
            @click="setFont('normal')"
            :class="{ active: fontSize === 'normal' }"
          >
            Normal
          </button>
          <button
            @click="setFont('large')"
            :class="{ active: fontSize === 'large' }"
          >
            Groß
          </button>
          <button
            @click="setFont('xlarge')"
            :class="{ active: fontSize === 'xlarge' }"
          >
            Sehr groß
          </button>
        </div>
      </section>

      <section class="a11y-section">
        <label>Kontrast</label>
        <div class="btn-group">
          <button
            @click="setContrast('standard')"
            :class="{ active: contrast === 'standard' }"
          >
            Standard
          </button>
          <button
            @click="setContrast('high')"
            :class="{ active: contrast === 'high' }"
          >
            Hoher Kontrast
          </button>
          <button
            @click="setContrast('inverted')"
            :class="{ active: contrast === 'inverted' }"
          >
            Invertiert
          </button>
        </div>
      </section>

      <section class="a11y-section">
        <label>
          <input type="checkbox" v-model="dyslexic" /> Dyslexie-Schrift
        </label>
        <label>
          <input type="checkbox" v-model="reduceMotion" /> Animationen
          reduzieren
        </label>
        <label>
          <input type="checkbox" v-model="highlightLinks" /> Links hervorheben
        </label>
      </section>

      <div class="dialog-actions">
        <button @click="reset">Zurücksetzen</button>
        <button @click="close">Schließen</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from "vue";
import { useA11y } from "~/composables/useA11y";

/* local focus trap implementation */
const a11y = useA11y();
const open = ref(false);
const trigger = ref<HTMLElement | null>(null);
const dialog = ref<HTMLElement | null>(null);

const fontSize = computed(() => a11y.state.value.fontSize);
const contrast = computed(() => a11y.state.value.contrast);
const dyslexic = computed({
  get: () => a11y.state.value.dyslexic,
  set: (v: boolean) => a11y.toggleDyslexic(),
});
const reduceMotion = computed({
  get: () => a11y.state.value.reduceMotion,
  set: (v: boolean) => a11y.toggleReduceMotion(),
});
const highlightLinks = computed({
  get: () => a11y.state.value.highlightLinks,
  set: (v: boolean) => a11y.toggleHighlightLinks(),
});

function toggle() {
  if (open.value) {
    close();
  } else {
    openDialog();
  }
}

function openDialog() {
  open.value = true;
  nextTick(() => {
    // save last focus
    (trigger.value as any).__lastFocus = document.activeElement;
    // focus first focusable
    focusFirst(dialog.value);
    document.body.style.overflow = "hidden"; // prevent background scroll (optional)
  });
}

function close() {
  open.value = false;
  document.body.style.overflow = "";
  // restore focus
  const last = (trigger.value as any).__lastFocus as HTMLElement | null;
  if (last) last.focus();
}

function focusFirst(container: HTMLElement | null) {
  if (!container) return;
  const focusable = container.querySelectorAll<HTMLElement>(
    'a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])'
  );
  if (focusable.length) focusable[0].focus();
}

/* Simple tab cycling inside dialog */
function onTab(e: KeyboardEvent) {
  if (!dialog.value) return;
  const focusable = Array.from(
    dialog.value.querySelectorAll<HTMLElement>(
      'a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => !el.hasAttribute("disabled"));
  if (!focusable.length) {
    e.preventDefault();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement as HTMLElement;

  if (e.shiftKey) {
    if (active === first) {
      last.focus();
      e.preventDefault();
    }
  } else {
    if (active === last) {
      first.focus();
      e.preventDefault();
    }
  }
}

function setFont(size: "normal" | "large" | "xlarge") {
  a11y.setFontSize(size);
}
function setContrast(c: "standard" | "high" | "inverted") {
  a11y.setContrast(c);
}
function reset() {
  a11y.reset();
}
</script>

<style scoped>
.a11y-fixed-btn {
  position: fixed;
  right: 18px;
  bottom: 18px;
  width: 52px;
  height: 52px;
  border-radius: 8px;
  background: #0055aa;
  color: white;
  border: none;
  cursor: pointer;
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.2);
}
.a11y-fixed-btn:focus {
  outline: 3px solid #ffd54f;
  outline-offset: 2px;
}

.a11y-dialog {
  position: fixed;
  right: 18px;
  bottom: 86px;
  width: 320px;
  max-width: calc(100% - 36px);
  background: white;
  color: #111;
  border-radius: 8px;
  padding: 14px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
  z-index: 1200;
}

.a11y-section {
  margin-bottom: 12px;
}
.btn-group button {
  margin-right: 6px;
}
button.active {
  outline: 2px solid #0055aa;
}

.dialog-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 8px;
}
</style>
