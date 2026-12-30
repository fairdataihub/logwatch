<script setup lang="ts">
definePageMeta({
  middleware: ["protected"],
});

const route = useRoute();

const { appid, channelid } = route.params as {
  appid: string;
  channelid: string;
};

const channelUrl = ref("");

const loading = ref(false);
const liveLogsLoading = ref(false);
const timelinePeriod = ref(300);
const logLimit = ref(750);
const shownLevels = ref<string[]>([]);
const shownTypes = ref<string[]>([]);
const threadMap = ref<Record<number, string>>({});
const shouldGetLiveLogs = ref(false);

const pendingLogs = ref<LogEvent[]>([]);
const searchTerm = ref("");
const logListEl = ref<HTMLElement | null>(null);
const newLogIds = ref<Set<number>>(new Set());

// The side panel on wide screens and the drawer on small ones
const filtersOpen = ref(true);
const filterDrawerOpen = ref(false);
const filterCount = computed(
  () => shownLevels.value.length + shownTypes.value.length,
);

const threadCodes = [
  "Alpha",
  "Beta",
  "Charlie",
  "Delta",
  "Echo",
  "Foxtrot",
  "Golf",
  "Hotel",
  "India",
  "Juliet",
  "Kilo",
  "Lima",
  "Mike",
  "November",
  "Oscar",
  "Papa",
  "Quebec",
  "Romeo",
  "Sierra",
  "Tango",
  "Uniform",
  "Victor",
  "Whiskey",
  "X-Ray",
  "Yankee",
  "Zulu",
];

const liveLogsInterval = ref<NodeJS.Timeout | null>(null);

const logLimitOptions = Array.from({ length: 5 }, (_, i) => i * 250 + 500).map(
  (value) => ({ label: value.toString(), value }),
);

const timelinePeriodOptions = [
  { label: "1 minute", value: 60 },
  { label: "5 minutes", value: 300 },
  { label: "1 hour", value: 3600 },
  { label: "12 hours", value: 43200 },
  { label: "1 day", value: 86400 },
];

const logsData = ref<LogEvent[]>([]);

/** Assigns a human-readable label (e.g. "Alpha [1]") to any thread ID not yet tracked. */
const updateThreadMap = (logs: LogEvent[]) => {
  for (const { thread } of logs) {
    // -1 means the log has no thread
    if (thread === -1 || threadMap.value[thread]) continue;

    // Number by labels already given out, so two threads never share one
    const idx = Object.keys(threadMap.value).length;
    const code = threadCodes[idx % threadCodes.length];
    threadMap.value[thread] = `${code} [${idx + 1}]`;
  }
};

const { data, error } = await useFetch(
  `/api/applications/${appid}/channels/${channelid}`,
  {
    headers: useRequestHeaders(["cookie"]),
    query: {
      period: timelinePeriod.value,
    },
  },
);

if (error.value) {
  push.error("Failed to fetch channel data.");
  await navigateTo("/applications");
}

if (data.value) {
  logsData.value = data.value.logs as unknown as LogEvent[];

  updateThreadMap(logsData.value);
}

/** Applies level, type, and message search filters to the master log array. */
const filteredLogsData = computed(() => {
  let result = logsData.value;

  if (shownLevels.value.length > 0) {
    result = result.filter((log) => shownLevels.value.includes(log.level));
  }

  if (shownTypes.value.length > 0) {
    result = result.filter((log) => shownTypes.value.includes(log.type));
  }

  if (searchTerm.value.trim()) {
    const term = searchTerm.value.toLowerCase();
    result = result.filter((log) => log.message.toLowerCase().includes(term));
  }

  return result;
});

/** Reloads logs from the server when the user picks a different timeline period. */
const onTimelinePeriodChange = async (value: number) => {
  if (value === 0 || value === timelinePeriod.value) return;

  timelinePeriod.value = value;
  loading.value = true;
  pendingLogs.value = [];
  newLogIds.value = new Set();

  await $fetch(`/api/applications/${appid}/channels/${channelid}`, {
    headers: useRequestHeaders(["cookie"]),
    query: { period: value },
  })
    .then((res) => {
      logsData.value = res.logs as unknown as LogEvent[];
      // Live logs that arrived during the reload are part of the response
      pendingLogs.value = [];
      updateThreadMap(logsData.value);
    })
    .catch(() => {
      push.error("Failed to fetch channel data.");
      navigateTo("/applications");
    })
    .finally(() => {
      loading.value = false;
    });
};

/** Moves buffered live logs into the visible list and scrolls to the top. */
const flushPendingLogs = () => {
  const incoming = pendingLogs.value;
  newLogIds.value = new Set(incoming.map((l) => l.id));
  logsData.value = [...incoming, ...logsData.value].slice(0, logLimit.value);
  pendingLogs.value = [];
  nextTick(() => logListEl.value?.scrollTo({ top: 0, behavior: "smooth" }));
  setTimeout(() => {
    newLogIds.value = new Set();
  }, 2000);
};

/**
 * Fetches logs newer than lastLogId and queues them in pendingLogs.
 * Auto-flushes immediately if the user is already scrolled to the top.
 */
const getLiveLogs = async (lastLogId: number) => {
  liveLogsLoading.value = true;

  await $fetch(`/api/applications/${appid}/channels/${channelid}/live`, {
    headers: useRequestHeaders(["cookie"]),
    query: {
      period: timelinePeriod.value,
      ...(lastLogId && { lastLogId }),
    },
  })
    .then((res) => {
      // Live was switched off or the page was left while this was in flight
      if (!liveLogsInterval.value) return;

      // The list may have been reloaded while this request was in flight
      const knownIds = new Set(
        [...pendingLogs.value, ...logsData.value].map((l) => l.id),
      );
      const incoming = (res.logs as unknown as LogEvent[]).filter(
        (l) => !knownIds.has(l.id),
      );
      if (incoming.length === 0) return;

      pendingLogs.value = [...incoming, ...pendingLogs.value].slice(
        0,
        logLimit.value,
      );

      const allLogs = [...pendingLogs.value, ...logsData.value];
      updateThreadMap(allLogs);

      const isAtTop = (logListEl.value?.scrollTop ?? 0) < 50;
      if (isAtTop) flushPendingLogs();
    })
    .catch(() => {
      push.error("Failed to fetch live logs.");
    })
    .finally(() => {
      liveLogsLoading.value = false;
    });
};

const stopLiveLogs = () => {
  if (liveLogsInterval.value) {
    clearInterval(liveLogsInterval.value);
    liveLogsInterval.value = null;
  }
};

/**
 * Starts or stops the 2-second live polling interval.
 * Uses Math.max across all known IDs to avoid re-fetching already-seen logs.
 */
const setLiveLogs = (value: boolean) => {
  shouldGetLiveLogs.value = value;
  stopLiveLogs();

  if (!value) {
    flushPendingLogs();
    return;
  }

  liveLogsInterval.value = setInterval(async () => {
    // Skip this tick while a poll or a timeline reload is still running
    if (liveLogsLoading.value || loading.value) return;

    const allKnown = [...pendingLogs.value, ...logsData.value];

    const lastLogId =
      allKnown.length > 0 ? Math.max(...allKnown.map((l) => l.id)) : 0;

    await getLiveLogs(lastLogId);
  }, 2000);
};

const clearFilters = () => {
  shownLevels.value = [];
  shownTypes.value = [];
  searchTerm.value = "";
};

const onLogListScroll = () => {
  if (pendingLogs.value.length > 0 && (logListEl.value?.scrollTop ?? 0) < 50) {
    flushPendingLogs();
  }
};

onMounted(() => {
  channelUrl.value = `${window.location.origin}/api/log/${channelid}`;
  logListEl.value?.addEventListener("scroll", onLogListScroll, {
    passive: true,
  });
});

onBeforeUnmount(() => {
  stopLiveLogs();
  logListEl.value?.removeEventListener("scroll", onLogListScroll);
});
</script>

<template>
  <main class="flex h-[calc(100dvh-4rem)] flex-col">
    <!-- Fills the window below the 4rem header; only the log list scrolls -->
    <div
      class="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-slate-200 bg-white px-4 py-5 sm:px-6"
    >
      <h1 class="truncate text-slate-900">
        {{ data?.channel.name }}
      </h1>

      <div class="flex max-w-full min-w-0 items-center gap-2">
        <CopyText
          v-if="channelUrl"
          :text="channelUrl"
          label="Copy channel collection endpoint"
        />
        <NuxtLink
          :to="`/applications/${appid}/channels/${channelid}/settings`"
          aria-label="Channel settings"
          title="Channel settings"
          class="flex h-8 w-8 shrink-0 items-center justify-center text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <Icon name="ph:gear-six" size="18" />
        </NuxtLink>
      </div>
    </div>

    <div class="flex min-h-0 flex-1">
      <aside
        v-show="filtersOpen"
        aria-label="Filters"
        class="hidden w-56 shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-4 lg:block"
      >
        <LogFilters
          v-model:limit="logLimit"
          v-model:levels="shownLevels"
          v-model:types="shownTypes"
          :logs="logsData"
          :loading="loading"
          :is-live="shouldGetLiveLogs"
          :timeline-period="timelinePeriod"
          :timeline-options="timelinePeriodOptions"
          :limit-options="logLimitOptions"
          @update:timeline-period="onTimelinePeriodChange"
        />
      </aside>

      <n-drawer v-model:show="filterDrawerOpen" placement="left" :width="280">
        <n-drawer-content title="Filters" closable>
          <LogFilters
            v-model:limit="logLimit"
            v-model:levels="shownLevels"
            v-model:types="shownTypes"
            :logs="logsData"
            :loading="loading"
            :is-live="shouldGetLiveLogs"
            :timeline-period="timelinePeriod"
            :timeline-options="timelinePeriodOptions"
            :limit-options="logLimitOptions"
            @update:timeline-period="onTimelinePeriodChange"
          />
        </n-drawer-content>
      </n-drawer>

      <div class="flex min-w-0 flex-1 flex-col">
        <LogToolbar
          v-model:search-term="searchTerm"
          :log-count="filteredLogsData.length"
          :pending-count="pendingLogs.length"
          :is-live="shouldGetLiveLogs"
          :filter-count="filterCount"
          :filters-open="filtersOpen"
          @update:is-live="setLiveLogs"
          @flush-pending="flushPendingLogs"
          @toggle-filters="filtersOpen = !filtersOpen"
          @open-filter-drawer="filterDrawerOpen = true"
        />

        <n-spin :show="loading" class="min-h-0 flex-1" content-class="h-full">
          <div ref="logListEl" class="h-full overflow-y-auto bg-white">
            <div
              class="log-grid sticky top-0 z-10 border-b border-slate-200 bg-slate-50 py-2 pr-3 pl-4 text-xs font-medium text-slate-600"
            >
              <span>Time</span>
              <span>Level</span>
              <span>Message</span>
              <span class="hidden md:block">Thread</span>
              <span class="hidden md:block">Type</span>
            </div>

            <LogRow
              v-for="log in filteredLogsData"
              :key="log.id"
              :log="log"
              :thread-label="threadMap[log.thread] || ''"
              :is-new="newLogIds.has(log.id)"
            />

            <template v-if="filteredLogsData.length === 0 && !loading">
              <EmptyState
                v-if="logsData.length > 0"
                title="No logs match your filters"
              >
                <n-button size="small" @click="clearFilters">
                  Clear filters
                </n-button>
              </EmptyState>
              <EmptyState
                v-else
                title="No logs in this time range"
                description="Pick a longer time range, or turn on Live to wait for new logs."
              />
            </template>
          </div>
        </n-spin>
      </div>
    </div>
  </main>
</template>
