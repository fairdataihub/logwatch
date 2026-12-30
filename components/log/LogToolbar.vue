<script setup lang="ts">
defineProps<{
  logCount: number;
  pendingCount: number;
  isLive: boolean;
  searchTerm: string;
  filterCount: number;
  filtersOpen: boolean;
}>();

const emit = defineEmits<{
  "update:searchTerm": [value: string];
  "update:isLive": [value: boolean];
  flushPending: [];
  toggleFilters: [];
  openFilterDrawer: [];
}>();
</script>

<template>
  <div class="relative border-b border-slate-200 bg-white">
    <div class="flex items-center gap-2 px-4 py-2 sm:gap-3">
      <!-- Collapses the side panel on wide screens, opens a drawer on small -->
      <n-button
        size="small"
        class="hidden! lg:inline-flex!"
        :aria-expanded="filtersOpen"
        @click="emit('toggleFilters')"
      >
        <template #icon><Icon name="ph:sliders-horizontal" /></template>
        {{ filtersOpen ? "Hide filters" : "Show filters" }}
      </n-button>
      <n-button
        size="small"
        class="lg:hidden!"
        aria-label="Filters"
        @click="emit('openFilterDrawer')"
      >
        <template #icon><Icon name="ph:sliders-horizontal" /></template>
        <span v-if="filterCount">{{ filterCount }}</span>
      </n-button>

      <n-input
        :value="searchTerm"
        placeholder="Search messages..."
        :input-props="{ 'aria-label': 'Search messages' }"
        size="small"
        clearable
        class="max-w-sm"
        @update:value="emit('update:searchTerm', $event)"
      >
        <template #prefix>
          <Icon name="ph:magnifying-glass" size="14" class="text-slate-500" />
        </template>
      </n-input>

      <span
        class="ml-auto hidden text-xs whitespace-nowrap text-slate-600 tabular-nums sm:inline"
      >
        {{ logCount }} {{ logCount === 1 ? "log" : "logs" }}
      </span>

      <label
        class="flex shrink-0 cursor-pointer items-center gap-2 text-sm font-medium"
        :class="isLive ? 'text-brand-700' : 'text-slate-600'"
      >
        Live
        <n-switch
          :value="isLive"
          size="small"
          aria-label="Live logs"
          @update:value="emit('update:isLive', $event)"
        />
      </label>
    </div>

    <!-- Floats over the list, so that the rows do not jump when it appears -->
    <Transition name="fade">
      <button
        v-if="pendingCount > 0"
        type="button"
        class="absolute inset-x-0 top-full z-20 bg-black py-1.5 text-center text-xs font-medium text-white transition-colors hover:bg-slate-700"
        @click="emit('flushPending')"
      >
        Show {{ pendingCount }} new {{ pendingCount === 1 ? "log" : "logs" }}
      </button>
    </Transition>
  </div>
</template>
