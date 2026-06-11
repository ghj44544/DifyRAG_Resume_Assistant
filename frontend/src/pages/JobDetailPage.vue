<template>
  <div class="space-y-5">
    <el-page-header @back="$router.back()">
      <template #content><span class="font-semibold">{{ job?.title || '岗位详情' }}</span></template>
    </el-page-header>

    <section class="hero-card p-5" v-loading="loading">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="岗位">{{ job?.title }}</el-descriptions-item>
        <el-descriptions-item label="公司">{{ job?.company || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ job?.created_at }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ job?.updated_at }}</el-descriptions-item>
      </el-descriptions>
    </section>

    <section class="card p-5">
      <h2 class="panel-title mb-4"><span class="icon-tile"><el-icon><MagicStick /></el-icon></span>Dify JD 结构化结果</h2>
      <JsonViewer :data="job?.extracted_info || {}" />
    </section>

    <section class="card p-5">
      <h2 class="panel-title mb-4"><span class="icon-tile"><el-icon><Briefcase /></el-icon></span>JD 原文</h2>
      <el-input :model-value="job?.jd_text || ''" type="textarea" :rows="14" readonly />
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { ElMessage } from "element-plus";
import { Briefcase, MagicStick } from "@element-plus/icons-vue";
import { jobApi } from "../api/jobApi";
import { friendlyApiError } from "../api/request";
import JsonViewer from "../components/JsonViewer.vue";
import type { JobDescription } from "../types";

const route = useRoute();
const job = ref<JobDescription | null>(null);
const loading = ref(false);

onMounted(async () => {
  loading.value = true;
  try {
    job.value = await jobApi.detail(Number(route.params.id));
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  } finally {
    loading.value = false;
  }
});
</script>
