<template>
  <section class="hero-card flex flex-col gap-6 p-6 md:flex-row md:items-center">
    <el-progress type="dashboard" :percentage="scoreValue" :width="160" :color="progressColor" :stroke-width="12">
      <template #default="{ percentage }">
        <div class="text-4xl font-black" :style="{ color: progressColor }">{{ percentage }}</div>
        <div class="text-xs text-slate-500">match score</div>
      </template>
    </el-progress>
    <div class="flex-1">
      <el-tag type="primary" effect="light" round>Resume Match Workflow</el-tag>
      <h2 class="mt-3 text-3xl font-black tracking-tight text-slate-950">{{ scoreLabel }}</h2>
      <p class="mt-2 text-sm leading-6 text-slate-500">评分综合了简历信息、岗位 JD、RAG 检索上下文和 Dify 匹配分析结果。</p>
      <el-progress class="mt-5" :percentage="scoreValue" :show-text="false" :color="progressColor" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ score?: number | null }>();

const scoreValue = computed(() => Math.max(0, Math.min(100, Number(props.score ?? 0))));
const scoreLabel = computed(() => {
  if (scoreValue.value >= 85) return "高度匹配";
  if (scoreValue.value >= 70) return "较为匹配";
  if (scoreValue.value >= 50) return "需要优化";
  return "需要重点优化";
});
const progressColor = computed(() => {
  if (scoreValue.value >= 85) return "#10b981";
  if (scoreValue.value >= 70) return "#06b6d4";
  if (scoreValue.value >= 50) return "#f59e0b";
  return "#e11d48";
});
</script>
