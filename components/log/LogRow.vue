<script setup lang="ts">
const props = defineProps<{
  log: LogEvent;
  threadLabel: string;
  isNew?: boolean;
}>();

const dayjs = useDayjs();

const isOpen = ref(false);

const level = computed(() => getLogLevel(props.log.level));

const created = computed(() => dayjs(props.log.created));

const toggle = () => {
  isOpen.value = !isOpen.value;
};
</script>

<template>
  <div class="relative border-b border-slate-100" :class="level.row">
    <span class="absolute inset-y-0 left-0 w-[3px]" :class="level.dot" />

    <!-- New log highlight: fades out without touching the row's own color -->
    <div
      v-if="isNew"
      class="animate-new-log pointer-events-none absolute inset-0 bg-brand-100"
    />

    <div
      role="button"
      tabindex="0"
      :aria-expanded="isOpen"
      class="log-grid relative cursor-pointer py-1.5 pr-3 pl-4 font-mono text-xs hover:bg-slate-900/[0.04] focus-visible:-outline-offset-2"
      @click="toggle"
      @keydown.enter="toggle"
      @keydown.space.prevent="toggle"
    >
      <!-- The server may format in another time zone; the client's wins -->
      <n-tooltip trigger="hover">
        <template #trigger>
          <span
            class="text-slate-500 tabular-nums"
            data-allow-mismatch="text"
            >{{ created.format("HH:mm:ss.SSS") }}</span
          >
        </template>
        {{ created.format("MMM D, HH:mm:ss") }} ({{ created.fromNow() }})
      </n-tooltip>

      <span class="font-medium uppercase" :class="level.text">{{
        log.level
      }}</span>

      <span class="truncate text-[13px] text-slate-900">{{ log.message }}</span>

      <span class="hidden truncate text-slate-500 md:block">{{
        threadLabel
      }}</span>

      <span class="hidden text-slate-500 uppercase md:block">{{
        log.type
      }}</span>

      <Icon
        name="ph:caret-right"
        size="14"
        class="text-slate-400 transition-transform"
        :class="{ 'rotate-90': isOpen }"
      />
    </div>

    <LogDetail v-if="isOpen" :log="log" :thread-label="threadLabel" />
  </div>
</template>

<style scoped>
@keyframes new-log {
  0% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
.animate-new-log {
  animation: new-log 2s ease-out forwards;
}
</style>
