<script setup lang="ts">
defineProps<{ title: string; description?: string }>();
</script>

<template>
  <div class="px-4 py-8 sm:px-6">
    <p class="font-medium text-slate-900">{{ title }}</p>
    <p v-if="description" class="mt-1 text-sm text-slate-600">
      {{ description }}
    </p>
    <div v-if="$slots.default" class="mt-4">
      <slot />
    </div>
  </div>
</template>
