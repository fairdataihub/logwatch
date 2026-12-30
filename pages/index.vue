<script setup lang="ts">
const user = useUser();

if (user.value) {
  navigateTo("/applications");
}

const exampleLogs = [
  {
    id: 6,
    level: "error",
    type: "json",
    message: "Payment failed for order 10421: card declined",
    raw: '{"order":10421,"reason":"card_declined","amount":{"value":42.5,"currency":"USD"}}',
    thread: 2,
    created: new Date("2026-01-15T14:02:11.480Z"),
  },
  {
    id: 5,
    level: "info",
    type: "text",
    message: "Order 10422 created",
    raw: "",
    thread: 1,
    created: new Date("2026-01-15T14:02:09.112Z"),
  },
  {
    id: 4,
    level: "warn",
    type: "text",
    message: "Payment provider took 2840 ms to respond",
    raw: "",
    thread: 2,
    created: new Date("2026-01-15T14:02:08.306Z"),
  },
  {
    id: 3,
    level: "debug",
    type: "json",
    message: "Cache miss for cart 8841",
    raw: '{"key":"cart:8841","ttl":300}',
    thread: 1,
    created: new Date("2026-01-15T14:01:57.941Z"),
  },
  {
    id: 2,
    level: "time",
    type: "text",
    message: "Inventory sync finished in 1.82 s",
    raw: "",
    thread: -1,
    created: new Date("2026-01-15T14:01:52.027Z"),
  },
] satisfies LogEvent[];

const threadLabels: Record<number, string> = { 1: "Alpha [1]", 2: "Beta [2]" };

const features = [
  {
    title: "Live view",
    description:
      "Turn on Live and new logs show up within a couple of seconds. Scroll down to read and they wait for you instead of moving the page.",
  },
  {
    title: "Search and filters",
    description:
      "Narrow a channel by level, by type, by time range from one minute to one day, or by any text in the message.",
  },
  {
    title: "Structured JSON",
    description:
      "Attach a JSON payload to any log. Open the row to browse it as a tree or see the original string.",
  },
  {
    title: "Threads",
    description:
      "Send a thread number with each log, and lines from the same job or request get the same readable name.",
  },
  {
    title: "Vercel log drains",
    description:
      "Point a Vercel log drain at a channel to collect your deployment logs next to everything else.",
  },
  {
    title: "Automatic cleanup",
    description:
      "New channels keep logs for 24 hours. Older logs are deleted for you, so there is nothing to prune.",
  },
];

const exampleRequest = `curl https://<your-host>/api/log/<channel-id> \\
  -H "Content-Type: application/json" \\
  -d '{
    "level": "error",
    "message": "Payment failed for order 10421",
    "type": "json",
    "raw": "{\\"order\\": 10421}",
    "thread": 2
  }'`;

const requestFields = [
  {
    name: "level",
    description: "fatal, error, warn, info, debug, trace or time. Required.",
  },
  { name: "message", description: "The line shown in the list." },
  { name: "type", description: "text or json. Defaults to text." },
  { name: "raw", description: "The JSON payload, as a string." },
  { name: "thread", description: "A number that groups related logs." },
];
</script>

<template>
  <main class="w-full">
    <section
      class="flex flex-wrap items-end justify-between gap-8 px-4 pt-14 pb-10 sm:px-6 sm:pt-20"
    >
      <div>
        <h1 class="text-4xl font-bold text-black sm:text-6xl">
          A better log watcher
        </h1>

        <p class="mt-5 max-w-2xl text-lg text-slate-700">
          Send logs from any app with one HTTP request, then watch, search and
          filter them in the browser.
        </p>
      </div>

      <div class="flex flex-wrap gap-3">
        <a
          href="/login/github"
          class="inline-flex h-11 items-center gap-2 bg-black px-5 font-medium text-white transition-colors hover:bg-slate-700"
        >
          <Icon name="bi:github" size="18" />
          Sign in with GitHub
        </a>
        <a
          href="https://github.com/megasanjay/logwatch"
          target="_blank"
          class="inline-flex h-11 items-center border border-slate-300 px-5 font-medium text-black transition-colors hover:border-black"
        >
          View the source
        </a>
      </div>
    </section>

    <!-- The same rows as the channel page, so they open here as well -->
    <section aria-label="Example logs" class="border-y border-slate-200">
      <div
        class="log-grid border-b border-slate-200 bg-slate-50 py-2 pr-3 pl-4 text-xs font-medium text-slate-600"
      >
        <span>Time</span>
        <span>Level</span>
        <span>Message</span>
        <span class="hidden md:block">Thread</span>
        <span class="hidden md:block">Type</span>
      </div>
      <LogRow
        v-for="log in exampleLogs"
        :key="log.id"
        :log="log"
        :thread-label="threadLabels[log.thread] ?? ''"
      />
    </section>

    <section class="px-4 py-14 sm:px-6 sm:py-20">
      <h2 class="text-3xl font-bold text-black">Features</h2>

      <dl class="mt-8 border-t border-slate-200">
        <div
          v-for="feature in features"
          :key="feature.title"
          class="grid gap-x-8 gap-y-1 border-b border-slate-200 py-5 md:grid-cols-[18rem_1fr]"
        >
          <dt class="text-lg font-semibold text-black">{{ feature.title }}</dt>
          <dd class="max-w-2xl text-slate-700">{{ feature.description }}</dd>
        </div>
      </dl>
    </section>

    <section
      class="grid border-y border-slate-200 lg:grid-cols-2 lg:divide-x lg:divide-slate-200"
    >
      <div class="min-w-0 px-4 py-14 sm:px-6">
        <h2 class="text-3xl font-bold text-black">Send your first log</h2>
        <p class="mt-3 max-w-xl text-slate-700">
          Create an application, add a channel, and post to the channel's
          address. There is no library to install.
        </p>

        <dl class="mt-8 text-sm">
          <div
            v-for="field in requestFields"
            :key="field.name"
            class="grid grid-cols-[6rem_1fr] border-t border-slate-200 py-2.5"
          >
            <dt class="font-mono text-black">{{ field.name }}</dt>
            <dd class="text-slate-700">{{ field.description }}</dd>
          </div>
        </dl>
      </div>

      <pre
        class="min-w-0 overflow-x-auto bg-slate-50 px-4 py-10 font-mono text-[13px] leading-relaxed whitespace-pre text-slate-900 sm:px-6 lg:py-14"
        >{{ exampleRequest }}</pre>
    </section>

    <footer
      class="flex flex-wrap justify-between gap-3 px-4 py-8 text-sm text-slate-600 sm:px-6"
    >
      <span>logwatch is open source under the MIT License.</span>
      <a
        href="https://github.com/megasanjay/logwatch"
        target="_blank"
        class="font-medium text-black hover:underline"
      >
        GitHub
      </a>
    </footer>
  </main>
</template>
