// composables/useA11y.ts
import { onMounted, ref, watch } from "vue";

export type FontSize = "normal" | "large" | "xlarge";
export type Contrast = "standard" | "high" | "inverted";

export function useA11y() {
  const storageKey = "site_a11y";
  const defaultState = {
    fontSize: "normal" as FontSize,
    contrast: "standard" as Contrast,
    spacing: "normal" as "normal" | "wide",
    dyslexic: false,
    reduceMotion: false,
    highlightLinks: false,
  };

  const state = ref<{ [k: string]: any }>(defaultState);

  // load from localStorage (client only)
  onMounted(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        state.value = { ...state.value, ...parsed };
      }
      applyAll();
    } catch (e) {
      console.warn("useA11y: failed to load settings", e);
    }
  });

  // persist
  watch(
    state,
    (nv) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(nv));
      } catch (e) {
        // ignore
      }
      applyAll();
    },
    { deep: true }
  );

  function applyAll() {
    if (typeof document === "undefined") return;
    const html = document.documentElement;

    // font size
    html.classList.remove(
      "a11y-font-normal",
      "a11y-font-large",
      "a11y-font-xlarge"
    );
    html.classList.add(`a11y-font-${state.value.fontSize}`);

    // contrast
    html.classList.remove(
      "a11y-contrast-standard",
      "a11y-contrast-high",
      "a11y-contrast-inverted"
    );
    html.classList.add(`a11y-contrast-${state.value.contrast}`);

    // spacing
    html.classList.toggle("a11y-spacing-wide", state.value.spacing === "wide");

    // dyslexic font
    html.classList.toggle("a11y-dyslexic", !!state.value.dyslexic);

    // reduce motion
    html.classList.toggle("a11y-reduce-motion", !!state.value.reduceMotion);

    // highlight links
    html.classList.toggle("a11y-highlight-links", !!state.value.highlightLinks);
  }

  // Toggle helpers
  function setFontSize(size: FontSize) {
    state.value.fontSize = size;
  }
  function setContrast(c: Contrast) {
    state.value.contrast = c;
  }
  function toggleDyslexic() {
    state.value.dyslexic = !state.value.dyslexic;
  }
  function toggleReduceMotion() {
    state.value.reduceMotion = !state.value.reduceMotion;
  }
  function toggleHighlightLinks() {
    state.value.highlightLinks = !state.value.highlightLinks;
  }
  function setSpacing(sp: "normal" | "wide") {
    state.value.spacing = sp;
  }

  function reset() {
    state.value = { ...defaultState };
  }

  return {
    state,
    setFontSize,
    setContrast,
    toggleDyslexic,
    toggleReduceMotion,
    toggleHighlightLinks,
    setSpacing,
    reset,
  };
}
