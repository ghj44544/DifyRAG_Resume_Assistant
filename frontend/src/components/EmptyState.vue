<template>
  <div class="card grid min-h-48 place-items-center p-8 text-center">
    <div>
      <div class="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-cyan-50 text-cyan-700">
        <el-icon size="24"><Box /></el-icon>
      </div>
      <p class="text-base font-semibold text-slate-800">{{ title }}</p>
      <p class="mt-2 text-sm text-slate-500">{{ description }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Box } from "@element-plus/icons-vue";

defineProps<{
  title?: string;
  description?: string;
}>();
</script>
