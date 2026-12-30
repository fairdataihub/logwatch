<script setup lang="ts">
import type { FormInst } from "naive-ui";

definePageMeta({
  middleware: ["protected"],
});

const newApplicationModal = ref(false);
const submitLoading = ref(false);

const formRef = ref<FormInst | null>(null);
const formValue = reactive({
  name: "",
  description: "",
});
const rules = {
  name: [{ required: true, message: "Name is required", trigger: "blur" }],
};

const { data: applications, error } = await useFetch("/api/applications", {
  key: "applications",
  headers: useRequestHeaders(["cookie"]),
});

const createApplication = () => {
  formRef.value?.validate(async (errors) => {
    if (!errors) {
      const body = {
        name: formValue.name,
        description: formValue.description,
      };

      submitLoading.value = true;

      await $fetch("/api/applications", {
        method: "POST",
        headers: useRequestHeaders(["cookie"]),
        body: JSON.stringify(body),
      })
        .then((res) => {
          if ("application" in res) {
            // useFetch data is shallow, so replace the array to trigger updates
            applications.value = [
              ...(applications.value ?? []),
              { ...res.application, channels: [] },
            ];
            push.success("Application created successfully.");

            newApplicationModal.value = false;

            formValue.name = "";
            formValue.description = "";
          } else {
            push.error("Failed to create application.");
          }
        })
        .catch((err) => {
          console.log(err);
          push.error("Failed to create application.");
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
</script>

<template>
  <main class="w-full">
    <PageHeader
      title="Applications"
      description="Manage your applications and their channels."
    >
      <template #actions>
        <n-button color="black" @click="newApplicationModal = true">
          <template #icon>
            <Icon name="ph:plus" />
          </template>
          Create a new application
        </n-button>
      </template>
    </PageHeader>

    <div>
      <EmptyState
        v-if="!applications?.length"
        title="No applications yet"
        description="Create an application, then add a channel to start collecting logs."
      />

      <div v-else class="divide-y divide-slate-200 border-b border-slate-200">
        <NuxtLink
          v-for="application in applications"
          :key="application.id"
          :to="`/applications/${application.id}`"
          class="group flex items-center gap-4 px-4 py-4 transition-colors hover:bg-slate-50 focus-visible:-outline-offset-2 sm:px-6"
        >
          <div class="min-w-0 flex-1">
            <p
              class="truncate font-medium text-slate-900 group-hover:text-brand-700"
            >
              {{ application.name }}
            </p>

            <p
              v-if="application.description"
              class="mt-0.5 line-clamp-2 text-sm text-slate-600"
            >
              {{ application.description }}
            </p>
          </div>

          <span class="shrink-0 text-sm text-slate-600 tabular-nums">
            {{
              application.channels.length
                ? `${application.channels.length} channel${application.channels.length > 1 ? "s" : ""}`
                : "No channels"
            }}
          </span>

          <Icon
            name="ph:caret-right"
            size="16"
            class="shrink-0 text-slate-400 group-hover:text-brand-600"
          />
        </NuxtLink>
      </div>
    </div>

    <n-modal v-model:show="newApplicationModal" transform-origin="center">
      <n-card
        style="width: 560px; max-width: calc(100vw - 2rem)"
        title="Create New Application"
        :bordered="false"
        role="dialog"
        aria-modal="true"
      >
        <template #header-extra>
          <n-button
            quaternary
            aria-label="Close"
            @click="newApplicationModal = false"
          >
            <template #icon>
              <Icon name="ph:x" />
            </template>
          </n-button>
        </template>

        <n-form ref="formRef" :model="formValue" :rules="rules">
          <n-form-item label="Name" path="name">
            <n-input
              v-model:value="formValue.name"
              placeholder="My awesome app"
              maxlength="100"
              show-count
              clearable
            />
          </n-form-item>

          <n-form-item label="Description" path="description">
            <n-input
              v-model:value="formValue.description"
              placeholder="A short description"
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
              @click="createApplication"
              :loading="submitLoading"
            >
              Create application
            </n-button>
          </div>
        </template>
      </n-card>
    </n-modal>
  </main>
</template>
