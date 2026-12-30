<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps({
  error: {
    default: null,
    required: true,
    type: Object as PropType<NuxtError>,
  },
});

const statusCode = props.error?.statusCode ?? 500;

console.log("error.data", props.error);

const showNotAuthorizedError = ref(false);
const requestClosed = ref(false);

if (props.error) {
  const errorCode = props.error.statusMessage ?? "Something went wrong";

  if (statusCode === 403) {
    showNotAuthorizedError.value = true;
  } else if (statusCode === 400) {
    if (errorCode === "request-closed") {
      requestClosed.value = true;

      push.error({
        title: "Request closed",
        message: "This request has been closed. You can't edit it anymore.",
      });
    }
  } else {
    push.error({
      title: "Something went wrong",
    });
  }
}
</script>

<template>
  <!-- Replaces app.vue, so it has to bring the theme itself -->
  <NaiveConfig>
    <NuxtLayout name="default">
      <main
        class="flex grow flex-col items-center justify-center px-6 py-12 text-center"
      >
        <img src="/assets/images/404.svg" alt="" class="w-72 max-w-full" />

        <p class="mt-4 font-mono text-sm text-slate-500">
          {{ error.statusCode }}
        </p>

        <h1 class="mt-1 text-slate-900">
          {{
            showNotAuthorizedError
              ? "You are not authorized to view this page"
              : "Something went wrong"
          }}
        </h1>

        <p class="mt-2 max-w-md text-slate-600">
          {{
            showNotAuthorizedError
              ? "Please contact the administrator."
              : "The page you are looking for might have been removed or is temporarily unavailable."
          }}
        </p>

        <n-button
          color="black"
          class="mt-6"
          @click="clearError({ redirect: '/' })"
        >
          Back to home
        </n-button>
      </main>
    </NuxtLayout>
  </NaiveConfig>
</template>
