<template>
  <div class="space-y-5">
    <el-page-header @back="$router.back()">
      <template #content><span class="font-semibold">{{ resume?.original_file_name || '简历详情' }}</span></template>
    </el-page-header>

    <section class="hero-card p-5" v-loading="loading">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="文件名">{{ resume?.file_name }}</el-descriptions-item>
        <el-descriptions-item label="原始文件名">{{ resume?.original_file_name }}</el-descriptions-item>
        <el-descriptions-item label="文件类型">{{ resume?.file_type }}</el-descriptions-item>
        <el-descriptions-item label="上传时间">{{ resume?.created_at }}</el-descriptions-item>
      </el-descriptions>
    </section>

    <section class="card p-5">
      <h2 class="panel-title mb-4"><span class="icon-tile"><el-icon><MagicStick /></el-icon></span>Dify 简历结构化结果</h2>
      <JsonViewer :data="resume?.extracted_info || {}" />
    </section>

    <section class="card p-5">
      <h2 class="panel-title mb-4"><span class="icon-tile"><el-icon><Document /></el-icon></span>简历原文</h2>
      <el-input :model-value="resume?.raw_text || ''" type="textarea" :rows="16" readonly />
    </section>

    <section class="card p-5">
      <h2 class="panel-title mb-4"><span class="icon-tile"><el-icon><TrendCharts /></el-icon></span>匹配历史</h2>
      <el-table :data="matches" empty-text="暂无匹配记录">
        <el-table-column prop="id" label="ID" width="90" />
        <el-table-column prop="job_id" label="岗位 ID" width="120" />
        <el-table-column prop="match_score" label="评分" width="100" />
        <el-table-column prop="created_at" label="时间" />
      </el-table>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { ElMessage } from "element-plus";
import { Document, MagicStick, TrendCharts } from "@element-plus/icons-vue";
import { resumeApi } from "../api/resumeApi";
import { friendlyApiError } from "../api/request";
import JsonViewer from "../components/JsonViewer.vue";
import type { Resume, ResumeJobMatch } from "../types";

const route = useRoute();
const resume = ref<Resume | null>(null);
const matches = ref<ResumeJobMatch[]>([]);
const loading = ref(false);

onMounted(async () => {
  loading.value = true;
  try {
    const id = Number(route.params.id);
    resume.value = await resumeApi.detail(id);
    matches.value = await resumeApi.matches(id);
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  } finally {
    loading.value = false;
  }
});
</script>
