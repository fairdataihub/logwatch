<script setup lang="ts">
const devMode = process.env.NODE_ENV === "development";

const route = useRoute();
const user = useUser();

const appid = ref<string | null>(null);
const channelid = ref<string | null>(null);

const { data: applications } = await useFetch("/api/applications", {
  key: "applications",
  headers: useRequestHeaders(["cookie"]),
});

const allApplications = computed(() =>
  (applications.value ?? []).map((app) => ({ label: app.name, value: app.id })),
);

const allChannels = computed(() => {
  const app = applications.value?.find((app) => app.id === appid.value);

  return (app?.channels ?? []).map((channel) => ({
    label: channel.name,
    value: channel.id,
  }));
});

const selectedApplication = computed(() => {
  return allApplications.value.find((app) => app.value === appid.value);
});

const selectedChannel = computed(() => {
  return allChannels.value.find((channel) => channel.value === channelid.value);
});

// Follow the route, clearing the breadcrumbs when leaving an app or channel
watchEffect(() => {
  appid.value = (route.params.appid as string) || null;
  channelid.value = (route.params.channelid as string) || null;
});

const updateAppRoute = (value: string) => {
  channelid.value = null;
  if (value) {
    navigateTo(`/applications/${value}`);
  } else {
    navigateTo("/");
  }
};

const updateChannelRoute = (value: string) => {
  if (appid.value && value) {
    navigateTo(`/applications/${appid.value}/channels/${value}`);
  } else if (appid.value) {
    navigateTo(`/applications/${appid.value}`);
  } else {
    navigateTo("/");
  }
};
</script>

<template>
  <div
    class="relative flex min-h-dvh w-full flex-col"
    :class="{ 'debug-screens': devMode }"
  >
    <header
      class="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6"
    >
      <nav
        aria-label="Breadcrumb"
        class="flex min-w-0 items-center gap-1 sm:gap-2"
      >
        <NuxtLink
          to="/"
          aria-label="logwatch home"
          class="inline-flex shrink-0 items-center gap-2"
        >
          <img
            src="https://www.svgrepo.com/show/227168/log-wood.svg"
            alt=""
            class="h-8 w-8"
          />

          <span
            class="text-xl font-bold text-slate-900"
            :class="{ 'hidden sm:inline': appid }"
          >
            logwatch
          </span>
        </NuxtLink>

        <template v-if="appid">
          <svg
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-width="1"
            viewBox="0 0 24 24"
            class="h-7 w-7 shrink-0 text-slate-300"
          >
            <path d="M16.88 3.549L7.12 20.451" />
          </svg>

          <n-popselect
            v-model:value="appid"
            :options="allApplications"
            scrollable
            @update:value="updateAppRoute"
          >
            <NuxtLink
              :to="`/applications/${appid}`"
              class="flex min-w-0 items-center gap-1 font-medium transition-colors hover:text-black"
              :class="channelid ? 'text-slate-600' : 'text-slate-900'"
            >
              <span class="truncate">
                {{ selectedApplication?.label ?? "Unknown application" }}
              </span>
              <Icon
                name="ph:caret-up-down"
                size="14"
                class="shrink-0 text-slate-400"
              />
            </NuxtLink>
          </n-popselect>
        </template>

        <template v-if="appid && channelid">
          <svg
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-width="1"
            viewBox="0 0 24 24"
            class="h-7 w-7 shrink-0 text-slate-300"
          >
            <path d="M16.88 3.549L7.12 20.451" />
          </svg>

          <n-popselect
            v-model:value="channelid"
            :options="allChannels"
            scrollable
            @update:value="updateChannelRoute"
          >
            <NuxtLink
              :to="`/applications/${appid}/channels/${channelid}`"
              class="flex min-w-0 items-center gap-1 font-medium text-slate-900 transition-colors hover:text-black"
            >
              <span class="truncate">
                {{ selectedChannel?.label ?? "Unknown channel" }}
              </span>
              <Icon
                name="ph:caret-up-down"
                size="14"
                class="shrink-0 text-slate-400"
              />
            </NuxtLink>
          </n-popselect>
        </template>
      </nav>

      <nav
        aria-label="Main"
        class="flex shrink-0 items-center gap-4 font-medium text-slate-700"
      >
        <NuxtLink
          v-if="user"
          to="/applications"
          class="hidden transition-colors hover:text-black md:inline"
          exact-active-class="text-slate-900"
        >
          Applications
        </NuxtLink>

        <NuxtLink
          to="https://github.com/megasanjay/logwatch"
          target="_blank"
          class="hidden items-center gap-1 transition-colors hover:text-black md:inline-flex"
        >
          GitHub
          <Icon name="ph:arrow-up-right" size="14" />
        </NuxtLink>

        <ProfileStatus />
      </nav>
    </header>

    <div class="relative z-10 flex grow flex-col">
      <slot />
    </div>
  </div>
</template>
