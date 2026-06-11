<template>
  <div class="space-y-5">
    <section class="hero-card p-5 sm:p-6">
      <div class="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="panel-title"><span class="icon-tile"><el-icon><Document /></el-icon></span>上传简历</h2>
          <p class="mt-2 text-sm text-slate-500">支持 PDF、DOCX、TXT、MD。上传后会调用 Dify Resume Extract Workflow 解析结构化信息。</p>
        </div>
        <el-tag type="primary" effect="light" round>Dify Resume Extract</el-tag>
      </div>
      <el-upload drag :auto-upload="false" :limit="1" :on-change="onFileChange" :on-remove="onRemove">
        <el-icon class="text-4xl text-cyan-700"><UploadFilled /></el-icon>
        <div class="el-upload__text mt-2">拖拽文件到这里，或点击选择</div>
        <template #tip><div class="mt-2 text-xs text-slate-500">文件上传限制：PDF、DOCX、TXT、MD</div></template>
      </el-upload>
      <div v-if="uploading" class="mt-4 rounded-2xl border border-cyan-100 bg-cyan-50 p-4 text-sm text-cyan-900">
        <el-icon class="is-loading mr-1"><Loading /></el-icon>
        正在上传并调用 Dify 解析简历...
      </div>
      <el-button class="mt-4" type="primary" size="large" :loading="uploading" :disabled="!selectedFile" @click="uploadResume">
        <el-icon><MagicStick /></el-icon>
        上传并解析简历
      </el-button>
    </section>

    <section class="card p-5">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="panel-title">
          <span class="icon-tile"><el-icon><Files /></el-icon></span>
          简历列表
        </h2>
        <el-button round @click="loadResumes"><el-icon><Refresh /></el-icon>刷新</el-button>
      </div>
      <div v-loading="loading">
        <div v-if="resumes.length" class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div v-for="item in resumes" :key="item.id" class="data-card">
            <div class="mb-4 flex items-start gap-3">
              <div class="icon-tile"><el-icon><Document /></el-icon></div>
              <div class="min-w-0 flex-1">
                <p class="truncate font-semibold text-slate-950">{{ item.original_file_name }}</p>
                <p class="mt-1 text-xs text-slate-500">{{ item.file_name }}</p>
              </div>
              <el-tag size="small" type="info" round>{{ item.file_type }}</el-tag>
            </div>
            <div class="mb-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
              上传时间：{{ formatDate(item.created_at) }}
            </div>
            <div class="flex justify-end gap-2">
              <el-button type="primary" plain round @click="$router.push(`/resumes/${item.id}`)">
                <el-icon><View /></el-icon>
                详情
              </el-button>
              <el-button type="danger" plain round @click="removeResume(item.id)">
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </div>
          </div>
        </div>
        <el-empty v-else description="暂无简历，上传一份后即可开始分析" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { ElMessage, ElMessageBox, type UploadFile } from "element-plus";
import { Delete, Document, Files, Loading, MagicStick, Refresh, UploadFilled, View } from "@element-plus/icons-vue";
import { resumeApi } from "../api/resumeApi";
import { friendlyApiError } from "../api/request";
import type { Resume } from "../types";

const resumes = ref<Resume[]>([]);
const loading = ref(false);
const uploading = ref(false);
const selectedFile = ref<File | null>(null);

function onFileChange(file: UploadFile) {
  selectedFile.value = file.raw || null;
}

function onRemove() {
  selectedFile.value = null;
}

async function loadResumes() {
  loading.value = true;
  try {
    resumes.value = await resumeApi.list();
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  } finally {
    loading.value = false;
  }
}

async function uploadResume() {
  if (!selectedFile.value) return;
  uploading.value = true;
  try {
    await resumeApi.upload(selectedFile.value);
    ElMessage.success("简历上传并解析成功");
    selectedFile.value = null;
    await loadResumes();
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  } finally {
    uploading.value = false;
  }
}

async function removeResume(id: number) {
  await ElMessageBox.confirm("确定删除这份简历吗？", "确认删除", { type: "warning" });
  try {
    await resumeApi.remove(id);
    ElMessage.success("已删除");
    await loadResumes();
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  }
}

onMounted(loadResumes);

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}
</script>
