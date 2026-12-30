<script setup lang="ts">
const props = defineProps<{ log: LogEvent; threadLabel: string }>();

const dayjs = useDayjs();
const viewMode = ref<"formatted" | "raw">("formatted");

const parsed = computed(() => {
  if (!props.log.raw) return null;
  try {
    return JSON.parse(props.log.raw);
  } catch {
    return { error: "Could not parse JSON", original: props.log.raw };
  }
});

const viewOptions = [
  { label: "Formatted", value: "formatted" },
  { label: "Stringified", value: "raw" },
];
</script>

<template>
  <div
    class="relative border-t border-slate-200 bg-white py-4 pr-4 pl-4 font-mono text-[13px]"
  >
    <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
      <span class="text-xs text-slate-500">
        {{ dayjs(log.created).format("MMMM D, HH:mm:ss.SSS [GMT]Z") }}
        <template v-if="threadLabel"> · {{ threadLabel }}</template>
      </span>

      <div
        v-if="parsed"
        class="flex overflow-hidden border border-slate-200 text-xs"
      >
        <button
          v-for="opt in viewOptions"
          :key="opt.value"
          type="button"
          :aria-pressed="viewMode === opt.value"
          class="px-2.5 py-1 transition-colors focus-visible:-outline-offset-2"
          :class="
            viewMode === opt.value
              ? 'bg-slate-200 text-slate-900'
              : 'text-slate-600 hover:bg-slate-100'
          "
          @click="viewMode = opt.value as 'formatted' | 'raw'"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>

    <p
      class="font-mono text-[13px] leading-relaxed wrap-anywhere whitespace-pre-wrap text-slate-900"
    >
      {{ log.message }}
    </p>

    <div v-if="parsed" class="mt-3 bg-slate-50 p-3">
      <VueJsonPretty
        v-if="viewMode === 'formatted'"
        :data="parsed"
        show-line
        :deep="2"
        highlight-selected-node
        collapsed-on-click-brackets
        :show-double-quotes="false"
      />
      <pre
        v-else
        class="text-xs break-all whitespace-pre-wrap text-slate-700"
        >{{ log.raw }}</pre>
    </div>
  </div>
</template>
