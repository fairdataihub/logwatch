<script setup lang="ts">
import type { FormInst } from "naive-ui";

definePageMeta({
  middleware: ["protected"],
});

const route = useRoute();

const { appid } = route.params as { appid: string };

const newChannelModal = ref(false);
const submitLoading = ref(false);

const formRef = ref<FormInst | null>(null);
const formValue = reactive({
  name: "",
  description: "",
});
const rules = {
  name: [{ required: true, message: "Name is required", trigger: "blur" }],
};

const searchTerm = ref("");

const { data: application, error } = await useFetch(
  `/api/applications/${appid}`,
  {
    headers: useRequestHeaders(["cookie"]),
  },
);

if (error.value) {
  push.error("Failed to fetch application.");

  await navigateTo("/applications");
}

const allChannels = computed(() => {
  if (!application.value) return [];

  if (!searchTerm.value) return application.value.channels;

  return application.value?.channels.filter((channel) =>
    channel.name.toLowerCase().includes(searchTerm.value.toLowerCase()),
  );
});

const createChannel = () => {
  formRef.value?.validate(async (errors) => {
    if (!errors) {
      const body = {
        name: formValue.name,
        description: formValue.description,
      };

      submitLoading.value = true;

      await $fetch(`/api/applications/${appid}`, {
        method: "POST",
        headers: useRequestHeaders(["cookie"]),
        body: JSON.stringify(body),
      })
        .then((res) => {
          if ("channel" in res) {
            // useFetch data is shallow, so replace the object to trigger updates
            if (application.value) {
              application.value = {
                ...application.value,
                channels: [...application.value.channels, res.channel],
              };
            }

            // The breadcrumbs in the layout list the channels too
            refreshNuxtData("applications");

            push.success("Channel created successfully.");

            newChannelModal.value = false;

            formValue.name = "";
            formValue.description = "";
          } else {
            push.error("Failed to create channel.");
          }
        })
        .catch((err) => {
          console.log(err);
          push.error("Failed to create channel.");
        })
        .finally(() => {
          submitLoading.value = false;
        });
    } else {
      console.log(errors);
      push.error("Please fill in the required fields.");
    }
  });
};

// if the `/` key is pressed, focus the search input
const keypressHandler = (e: KeyboardEvent) => {
  // Leave the key alone while the user is typing in a field
  if (
    e.target instanceof HTMLInputElement ||
    e.target instanceof HTMLTextAreaElement
  ) {
    return;
  }

  if (e.key === "/") {
    e.preventDefault();
    const searchInput = document.querySelector(
      "input[placeholder='Search...']",
    );

    if (searchInput instanceof HTMLInputElement) {
      searchInput.focus();
    }
  }
};

onMounted(() => {
  window.addEventListener("keypress", keypressHandler);
});

onBeforeUnmount(() => {
  window.removeEventListener("keypress", keypressHandler);
});
</script>

<template>
  <main class="w-full">
    <PageHeader title="Channels" description="Manage your channels.">
      <template #actions>
        <n-button color="black" @click="newChannelModal = true">
          <template #icon>
            <Icon name="ph:plus" />
          </template>
          Create a new channel
        </n-button>
      </template>
    </PageHeader>

    <div v-if="application?.channels.length" class="px-4 py-4 sm:px-6">
      <n-input
        v-model:value="searchTerm"
        placeholder="Search..."
        :input-props="{ 'aria-label': 'Search channels' }"
        size="large"
        clearable
      >
        <template #prefix>
          <Icon name="ph:magnifying-glass" size="18" class="mr-1" />
        </template>
        <template #suffix>
          <Icon name="iconamoon:sign-division-slash-bold" />
        </template>
      </n-input>
    </div>

    <div class="border-t border-slate-200">
      <EmptyState
        v-if="!application?.channels.length"
        title="No channels yet"
        description="A channel collects logs from one source, such as staging or production."
      />

      <EmptyState
        v-else-if="!allChannels?.length"
        title="No matching channels"
        :description="`Nothing matches “${searchTerm}”.`"
      >
        <n-button size="small" @click="searchTerm = ''">Clear search</n-button>
      </EmptyState>

      <div v-else class="divide-y divide-slate-200 border-b border-slate-200">
        <div
          v-for="channel in allChannels"
          :key="channel.id"
          class="group relative flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 transition-colors hover:bg-slate-50 sm:px-6"
        >
          <div class="min-w-0 flex-1 basis-60">
            <!-- The link covers the whole row; the controls sit above it -->
            <NuxtLink
              :to="`/applications/${application?.id}/channels/${channel.id}`"
              class="font-medium wrap-break-word text-slate-900 group-hover:text-brand-700 after:absolute after:inset-0"
            >
              {{ channel.name }}
            </NuxtLink>

            <p
              v-if="channel.description"
              class="mt-0.5 line-clamp-2 text-sm text-slate-600"
            >
              {{ channel.description }}
            </p>
          </div>

          <div class="relative flex min-w-0 items-center gap-2">
            <CopyText :text="channel.id" label="Copy channel ID" />

            <NuxtLink
              :to="`/applications/${application?.id}/channels/${channel.id}/settings`"
              :aria-label="`Settings for ${channel.name}`"
              title="Channel settings"
              class="flex h-8 w-8 shrink-0 items-center justify-center text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-900"
            >
              <Icon name="ph:gear-six" size="18" />
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>

    <n-modal v-model:show="newChannelModal" transform-origin="center">
      <n-card
        style="width: 560px; max-width: calc(100vw - 2rem)"
        title="Create New Channel"
        :bordered="false"
        role="dialog"
        aria-modal="true"
      >
        <template #header-extra>
          <n-button
            quaternary
            aria-label="Close"
            @click="newChannelModal = false"
          >
            <template #icon>
              <Icon name="ph:x" />
            </template>
          </n-button>
        </template>

        <n-form ref="formRef" :model="formValue" :rules="rules">
          <n-form-item label="Channel Name" path="name">
            <n-input
              v-model:value="formValue.name"
              placeholder="Staging"
              maxlength="100"
              show-count
              clearable
              data-1p-ignore
            />
          </n-form-item>

          <n-form-item label="Description" path="description">
            <n-input
              v-model:value="formValue.description"
              placeholder="The staging environment for the app"
              type="textarea"
              maxlength="256"
              show-count
              clearable
            />
          </n-form-item>
        </n-form>

        <template #footer>
          <div class="flex justify-end">
            <n-button
              color="black"
              @click="createChannel"
              :loading="submitLoading"
            >
              <template #icon>
                <Icon name="ph:plus" />
              </template>

              Create channel
            </n-button>
          </div>
        </template>
      </n-card>
    </n-modal>
  </main>
</template>
