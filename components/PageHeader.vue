<script setup lang="ts">
defineProps<{ title: string; description?: string }>();
</script>

<template>
  <div
    class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-4 py-5 sm:px-6"
  >
    <div class="min-w-0">
      <h1 class="wrap-break-word text-slate-900">{{ title }}</h1>
      <p v-if="description" class="mt-1 text-sm text-slate-600">
        {{ description }}
      </p>
    </div>

    <slot name="actions" />
  </div>
</template>
