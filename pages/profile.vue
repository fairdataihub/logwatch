<script setup lang="ts">
definePageMeta({
  middleware: ["protected"],
});
const user = useUser();
</script>

<template>
  <main class="w-full">
    <PageHeader
      title="Profile"
      description="This is all the information we know about you."
    />

    <dl class="divide-y divide-slate-200 border-b border-slate-200">
      <div class="grid grid-cols-[10rem_1fr] gap-4 px-4 py-4 sm:px-6">
        <dt class="text-slate-600">GitHub username</dt>
        <dd>
          <NuxtLink
            :to="`https://github.com/${user?.username}`"
            target="_blank"
            class="font-medium text-brand-600 hover:underline"
          >
            {{ user?.username }}
          </NuxtLink>
        </dd>
      </div>

      <div class="grid grid-cols-[10rem_1fr] gap-4 px-4 py-4 sm:px-6">
        <dt class="text-slate-600">GitHub ID</dt>
        <dd class="font-mono text-slate-900">{{ user?.githubId }}</dd>
      </div>
    </dl>
  </main>
</template>
