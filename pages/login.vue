<script setup lang="ts">
const user = useUser();

watchEffect(() => {
  if (user.value) {
    return navigateTo("/");
  }
});
</script>

<template>
  <main class="flex grow items-center justify-center px-4 py-12">
    <div
      class="flex w-full max-w-sm flex-col items-center border border-slate-200 bg-white p-8 text-center"
    >
      <img
        src="https://www.svgrepo.com/show/227168/log-wood.svg"
        alt=""
        class="h-12 w-12"
      />

      <h1 class="mt-4 text-xl text-slate-900">Sign in to logwatch</h1>
      <p class="mt-1 text-sm text-slate-600">
        Use your GitHub account to see your logs.
      </p>

      <a
        href="/login/github"
        class="mt-6 inline-flex h-10 w-full items-center justify-center gap-2 bg-black text-sm font-medium text-white transition-colors hover:bg-slate-700"
      >
        <Icon name="bi:github" size="18" />
        Sign in with GitHub
      </a>
    </div>
  </main>
</template>
