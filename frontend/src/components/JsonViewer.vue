<template>
  <pre class="max-h-[520px] overflow-auto whitespace-pre-wrap break-words rounded-2xl bg-slate-950 p-4 text-sm leading-6 text-slate-100">{{ formatted }}</pre>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ data: unknown }>();

const formatted = computed(() => {
  if (typeof props.data === "string") return props.data;
  return JSON.stringify(props.data ?? {}, null, 2);
});
</script>
