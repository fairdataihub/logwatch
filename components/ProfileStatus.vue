<script setup lang="ts">
const user = useUser();
const route = useRoute();

const loggedIn = computed(() => !!user.value);
const onLoginPage = computed(() => route.path === "/login");

async function logout() {
  await $fetch("/api/logout", {
    method: "POST",
  });
  window.location.href = "/";
}
</script>

<template>
  <div v-if="loggedIn" class="flex items-center gap-2">
    <NuxtLink
      to="/profile"
      aria-label="Your profile"
      class="flex items-center rounded-full transition-opacity hover:opacity-80"
    >
      <n-avatar
        round
        :size="34"
        :src="`https://avatars.githubusercontent.com/u/${user?.githubId}?v=4`"
        :fallback-src="`https://api.dicebear.com/8.x/adventurer/svg?seed=${user?.githubId}`"
      />
    </NuxtLink>

    <n-button color="black" aria-label="Sign out" @click="logout">
      <Icon name="ph:sign-out" size="18" class="sm:hidden" />
      <span class="hidden sm:inline">Sign out</span>
    </n-button>
  </div>

  <a
    v-else-if="!onLoginPage"
    href="/login/github"
    class="inline-flex h-9 items-center gap-2 bg-black px-3 text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-slate-700"
  >
    <Icon name="bi:github" size="16" />
    <span>Sign in<span class="hidden sm:inline"> with GitHub</span></span>
  </a>
</template>
