import { defineNuxtPlugin } from "#app";
import { useA11y } from "~/composables/useA11y";

export default defineNuxtPlugin(() => {
  const a11y = useA11y();
  return {
    provide: { a11y },
  };
});
