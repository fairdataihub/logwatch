import tailwindcss from "@tailwindcss/vite";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2026-12-30",

  app: {
    head: {
      title: "logwatch",
      meta: [
        {
          name: "viewport",
          content: "width=device-width, initial-scale=1",
        },
      ],
    },
    layoutTransition: { name: "layout", mode: "out-in" },
    pageTransition: { name: "page", mode: "out-in" },
  },

  build: {
    // naive-ui's dependencies import seemly files without extensions, which
    // Node can't resolve at runtime unless they are bundled
    transpile: ["seemly"],
  },

  colorMode: {
    classPrefix: "",
    classSuffix: "-mode",
    componentName: "ColorScheme",
    fallback: "light", // fallback value if not system preference found
    globalName: "__NUXT_COLOR_MODE__",
    preference: "light", // default value of $colorMode.preference
    storageKey: "nuxt-color-mode",
  },

  css: [
    "@/assets/css/tailwind.css",
    "notivue/notification.css", // Only needed if using built-in notifications
    "notivue/animations.css", // Only needed if using built-in animations
    "vue-json-pretty/lib/styles.css",
  ],

  devtools: { enabled: true },

  // helm: {
  //   crossOriginResourcePolicy: "cross-origin",
  // },

  modules: [
    "@bg-dev/nuxt-naiveui",
    "notivue/nuxt",
    "@nuxtjs/color-mode",
    "dayjs-nuxt",
    "@pinia/nuxt",
    // "nuxt-helm",
    [
      "@nuxtjs/google-fonts",
      {
        families: {
          Inter: true,
        },
      },
    ],
    "@nuxt/icon",
    "nuxt-rate-limit",
  ],

  routeRules: {
    "/api/log/**": {
      cors: true,
    },
  },

  nitro: {
    experimental: {
      tasks: true,
    },
    scheduledTasks: {
      // Delete expired logs every 10 minutes
      "*/10 * * * *": ["logs:cleanup"],
    },
    // azure: {
    //   config: {
    //     platform: {
    //       apiRuntime: "node:20",
    //     },
    //   },
    // },
    // preset: "azure",
  },

  nuxtRateLimit: {
    routes: {
      "/api/log/*": {
        maxRequests: 300,
        intervalSeconds: 5,
      },
    },
  },

  notivue: {
    position: "bottom-right",
  },

  vite: {
    plugins: [tailwindcss()],
  },
});
