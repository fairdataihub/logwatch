<script setup lang="ts">
definePageMeta({
  middleware: ["protected"],
});

const route = useRoute();

const { appid, channelid } = route.params as {
  appid: string;
  channelid: string;
};

const saveLoading = ref(false);
const channelName = ref("");
const channelDescription = ref("");

const { data, error } = await useFetch(
  `/api/applications/${appid}/channels/${channelid}`,
  {
    headers: useRequestHeaders(["cookie"]),
  },
);

if (error.value) {
  push.error("Failed to fetch channel.");

  await navigateTo(`/applications/${appid}`);
}

if (data.value) {
  channelName.value = data.value?.channel.name;
  channelDescription.value = data.value?.channel.description;
}

const saveChannelSettings = async () => {
  saveLoading.value = true;

  await $fetch(`/api/applications/${appid}/channels/${channelid}`, {
    method: "PUT",
    headers: useRequestHeaders(["cookie"]),
    body: JSON.stringify({
      name: channelName.value,
      description: channelDescription.value,
    }),
  })
    .then((res) => {
      if ("channel" in res) {
        push.success("Channel settings saved successfully.");

        window.location.reload();
      } else {
        push.error("Failed to save channel settings.");
      }
    })
    .catch(() => {
      push.error("Failed to save channel settings.");
    })
    .finally(() => {
      saveLoading.value = false;
    });
};
</script>

<template>
  <main class="w-full">
    <form @submit.prevent="saveChannelSettings">
      <PageHeader title="Settings" description="Manage your app channel here">
        <template #actions>
          <n-button
            color="black"
            attr-type="submit"
            :loading="saveLoading"
            :disabled="channelName.trim() === ''"
          >
            <template #icon>
              <Icon name="ph:floppy-disk" />
            </template>
            Save
          </n-button>
        </template>
      </PageHeader>

      <div class="flex max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
        <label class="flex flex-col gap-1.5">
          <span class="text-sm font-medium text-slate-900">Channel name</span>
          <n-input
            v-model:value="channelName"
            placeholder="Channel name"
            size="large"
          />
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="text-sm font-medium text-slate-900">
            Channel description
          </span>
          <n-input
            v-model:value="channelDescription"
            placeholder="Channel description"
            type="textarea"
            size="large"
          />
        </label>
      </div>
    </form>
  </main>
</template>
