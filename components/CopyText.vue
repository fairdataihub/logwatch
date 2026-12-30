<script setup lang="ts">
const props = defineProps<{ text: string; label: string }>();

const copied = ref(false);
let resetTimer: ReturnType<typeof setTimeout> | undefined;

const copy = async () => {
  try {
    await navigator.clipboard.writeText(props.text);
  } catch {
    push.error("Could not copy to the clipboard.");
    return;
  }

  copied.value = true;
  clearTimeout(resetTimer);
  resetTimer = setTimeout(() => (copied.value = false), 1500);
  push.success("Copied to clipboard.");
};

onBeforeUnmount(() => clearTimeout(resetTimer));
</script>

<template>
  <button
    type="button"
    :title="label"
    :aria-label="label"
    class="inline-flex max-w-full min-w-0 items-center gap-2 border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
    @click="copy"
  >
    <span class="truncate">{{ text }}</span>
    <Icon
      :name="copied ? 'ph:check-bold' : 'ph:copy'"
      size="14"
      class="shrink-0"
      :class="{ 'text-brand-600': copied }"
    />
  </button>
</template>
