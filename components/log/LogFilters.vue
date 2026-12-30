<script setup lang="ts">
const props = defineProps<{
  logs: LogEvent[];
  loading: boolean;
  isLive: boolean;
  timelinePeriod: number;
  timelineOptions: { label: string; value: number }[];
  limitOptions: { label: string; value: number }[];
}>();

const emit = defineEmits<{ "update:timelinePeriod": [value: number] }>();

const limit = defineModel<number>("limit", { required: true });
const levels = defineModel<string[]>("levels", { required: true });
const types = defineModel<string[]>("types", { required: true });

const typeOptions = [
  { label: "Text", value: "text" },
  { label: "JSON", value: "json" },
];

const countBy = (key: "level" | "type") => {
  const counts: Record<string, number> = {};
  for (const log of props.logs) counts[log[key]] = (counts[log[key]] ?? 0) + 1;
  return counts;
};

const levelCounts = computed(() => countBy("level"));
const typeCounts = computed(() => countBy("type"));
</script>

<template>
  <div class="flex flex-col gap-6 text-sm">
    <section>
      <h2 class="mb-2 text-sm font-semibold text-slate-900">Time range</h2>
      <n-select
        :value="timelinePeriod"
        :options="timelineOptions"
        :loading="loading"
        size="small"
        @update:value="emit('update:timelinePeriod', $event)"
      />
    </section>

    <section>
      <div class="mb-1 flex h-6 items-center justify-between">
        <h2 class="text-sm font-semibold text-slate-900">Level</h2>
        <button
          v-if="levels.length"
          type="button"
          class="text-xs font-medium text-brand-600 hover:underline"
          @click="levels = []"
        >
          Clear
        </button>
      </div>
      <n-checkbox-group v-model:value="levels">
        <div
          v-for="level in LOG_LEVELS"
          :key="level.value"
          class="flex items-center justify-between py-1"
        >
          <n-checkbox :value="level.value">
            <span class="inline-flex items-center gap-2">
              <span class="h-2.5 w-2.5" :class="level.dot" />
              {{ level.label }}
            </span>
          </n-checkbox>
          <span class="text-xs text-slate-500 tabular-nums">
            {{ levelCounts[level.value] ?? 0 }}
          </span>
        </div>
      </n-checkbox-group>
    </section>

    <section>
      <div class="mb-1 flex h-6 items-center justify-between">
        <h2 class="text-sm font-semibold text-slate-900">Type</h2>
        <button
          v-if="types.length"
          type="button"
          class="text-xs font-medium text-brand-600 hover:underline"
          @click="types = []"
        >
          Clear
        </button>
      </div>
      <n-checkbox-group v-model:value="types">
        <div
          v-for="type in typeOptions"
          :key="type.value"
          class="flex items-center justify-between py-1"
        >
          <n-checkbox :value="type.value">{{ type.label }}</n-checkbox>
          <span class="text-xs text-slate-500 tabular-nums">
            {{ typeCounts[type.value] ?? 0 }}
          </span>
        </div>
      </n-checkbox-group>
    </section>

    <section>
      <h2 class="mb-2 text-sm font-semibold text-slate-900">Live log limit</h2>
      <n-select
        v-model:value="limit"
        :options="limitOptions"
        :disabled="!isLive"
        size="small"
      />
      <p v-if="!isLive" class="mt-1.5 text-xs text-slate-500">
        Applies while Live is on.
      </p>
    </section>
  </div>
</template>
