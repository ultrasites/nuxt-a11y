// nuxt.config.ts
export default defineNuxtConfig({
  css: ["~/assets/a11y.css"],
  plugins: ["~/plugins/a11y.client.ts"],
  typescript: {
    strict: true,
  },
  compatibilityDate: "2024-11-01",
  app: {
    head: {
      title: "Nuxt Accessibility Toolbar",
      meta: [
        {
          name: "description",
          content: "Accessibility Toolbar Plugin for Nuxt 3",
        },
      ],
    },
  },
});
