<template>
  <div class="space-y-5">
    <el-page-header @back="$router.back()">
      <template #content><span class="font-semibold">{{ document?.title || '知识库详情' }}</span></template>
    </el-page-header>

    <section class="hero-card p-5" v-loading="loading">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="标题">{{ document?.title }}</el-descriptions-item>
        <el-descriptions-item label="类型">{{ document?.doc_type }}</el-descriptions-item>
        <el-descriptions-item label="Chunks">{{ document?.chunk_count }}</el-descriptions-item>
        <el-descriptions-item label="向量状态">{{ document?.vector_status }}</el-descriptions-item>
      </el-descriptions>
    </section>

    <section class="card p-5">
      <h2 class="panel-title mb-4"><span class="icon-tile"><el-icon><Document /></el-icon></span>原始文本</h2>
      <el-input :model-value="document?.raw_text || ''" type="textarea" :rows="12" readonly />
    </section>

    <section class="card p-5">
      <h2 class="panel-title mb-4"><span class="icon-tile"><el-icon><Collection /></el-icon></span>Chunks</h2>
      <el-table :data="document?.chunks || []" empty-text="暂无 chunks">
        <el-table-column prop="chunk_index" label="#" width="80" />
        <el-table-column prop="chunk_text" label="文本" />
        <el-table-column prop="vector_id" label="Vector ID" width="220" />
      </el-table>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { ElMessage } from "element-plus";
import { Collection, Document } from "@element-plus/icons-vue";
import { knowledgeApi } from "../api/knowledgeApi";
import { friendlyApiError } from "../api/request";
import type { KnowledgeDocument } from "../types";

const route = useRoute();
const document = ref<KnowledgeDocument | null>(null);
const loading = ref(false);

onMounted(async () => {
  loading.value = true;
  try {
    document.value = await knowledgeApi.detail(Number(route.params.id));
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  } finally {
    loading.value = false;
  }
});
</script>
