<template>
  <div class="space-y-5">
    <div class="grid gap-5 lg:grid-cols-2">
      <section class="hero-card p-5">
        <h2 class="panel-title"><span class="icon-tile"><el-icon><EditPen /></el-icon></span>手动新增知识库文本</h2>
        <p class="mb-4 mt-2 text-sm text-slate-500">适合录入岗位能力要求、技能标准和简历优化规则。</p>
        <el-form label-position="top">
          <el-form-item label="标题"><el-input v-model="textForm.title" placeholder="例如：前端岗位技能标准" /></el-form-item>
          <el-form-item label="类型">
            <el-select v-model="textForm.doc_type" class="w-full">
              <el-option v-for="item in docTypes" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="文本"><el-input v-model="textForm.text" type="textarea" :rows="8" placeholder="输入用于 RAG 检索的知识文本..." /></el-form-item>
          <el-button type="primary" size="large" :loading="submittingText" @click="createText">
            <el-icon><Plus /></el-icon>
            新增并向量化
          </el-button>
        </el-form>
      </section>

      <section class="hero-card p-5">
        <h2 class="panel-title"><span class="icon-tile"><el-icon><UploadFilled /></el-icon></span>上传知识库文件</h2>
        <p class="mb-4 mt-2 text-sm text-slate-500">上传后会切分 chunks 并写入本地向量库，用于匹配分析前的 RAG 检索。</p>
        <el-form label-position="top">
          <el-form-item label="标题"><el-input v-model="uploadTitle" placeholder="可选" /></el-form-item>
          <el-form-item label="类型">
            <el-select v-model="uploadDocType" class="w-full">
              <el-option v-for="item in docTypes" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-upload drag :auto-upload="false" :limit="1" :on-change="onFileChange" :on-remove="onRemove">
            <el-icon class="text-4xl text-cyan-700"><UploadFilled /></el-icon>
            <div class="el-upload__text">上传 PDF、DOCX、TXT、MD</div>
          </el-upload>
          <el-button class="mt-4" type="primary" size="large" :loading="uploading" :disabled="!selectedFile" @click="uploadKnowledge">
            <el-icon><Upload /></el-icon>
            上传并入库
          </el-button>
        </el-form>
      </section>
    </div>

    <section class="card p-5">
      <h2 class="panel-title mb-4"><span class="icon-tile"><el-icon><Search /></el-icon></span>测试知识库检索</h2>
      <div class="grid gap-3 lg:grid-cols-[1fr_220px_120px]">
        <el-input v-model="searchForm.query" placeholder="Python 后端开发需要哪些技能？" />
        <el-select v-model="searchForm.doc_type" clearable placeholder="全部类型">
          <el-option v-for="item in docTypes" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-button type="primary" :loading="searching" @click="searchKnowledge">检索</el-button>
      </div>
      <div v-if="searchResults.length" class="mt-4 space-y-3">
        <div v-for="(item, index) in searchResults" :key="index" class="data-card">
          <div class="mb-2 flex items-center justify-between">
            <el-tag type="success" round>score {{ item.score }}</el-tag>
            <span class="text-xs text-slate-500">{{ item.metadata?.title }}</span>
          </div>
          <p class="text-sm leading-6 text-slate-700">{{ item.chunk_text }}</p>
        </div>
      </div>
    </section>

    <section class="card p-5">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="panel-title"><span class="icon-tile"><el-icon><Collection /></el-icon></span>知识库文档</h2>
        <div class="flex gap-2">
          <el-select v-model="filterDocType" clearable placeholder="筛选类型" style="width: 220px" @change="loadDocuments">
            <el-option v-for="item in docTypes" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <el-button round @click="loadDocuments"><el-icon><Refresh /></el-icon>刷新</el-button>
        </div>
      </div>
      <div v-loading="loading">
        <div v-if="documents.length" class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div v-for="item in documents" :key="item.id" class="data-card">
            <div class="mb-4 flex items-start gap-3">
              <div class="icon-tile"><el-icon><Collection /></el-icon></div>
              <div class="min-w-0 flex-1">
                <p class="truncate font-semibold text-slate-950">{{ item.title }}</p>
                <p class="mt-1 text-xs text-slate-500">{{ item.file_name || '手动文本' }}</p>
              </div>
              <el-tag type="primary" effect="light" round>{{ docTypeLabel(item.doc_type) }}</el-tag>
            </div>
            <div class="mb-4 grid grid-cols-2 gap-2 text-xs">
              <div class="rounded-xl bg-slate-50 p-3">
                <p class="text-slate-500">Chunks</p>
                <p class="mt-1 text-lg font-bold text-slate-950">{{ item.chunk_count }}</p>
              </div>
              <div class="rounded-xl bg-cyan-50 p-3">
                <p class="text-cyan-700">向量状态</p>
                <p class="mt-1 font-semibold text-cyan-900">{{ item.vector_status }}</p>
              </div>
            </div>
            <div class="flex justify-end gap-2">
              <el-button type="primary" plain round @click="$router.push(`/knowledge/${item.id}`)">
                <el-icon><View /></el-icon>
                详情
              </el-button>
              <el-button type="danger" plain round @click="removeDocument(item.id)">
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </div>
          </div>
        </div>
        <el-empty v-else description="暂无知识库文档" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { ElMessage, ElMessageBox, type UploadFile } from "element-plus";
import { Collection, Delete, EditPen, Plus, Refresh, Search, Upload, UploadFilled, View } from "@element-plus/icons-vue";
import { knowledgeApi } from "../api/knowledgeApi";
import { friendlyApiError } from "../api/request";
import type { DocType, KnowledgeDocument, KnowledgeSearchResult } from "../types";

const docTypes: { label: string; value: DocType }[] = [
  { label: "岗位能力要求", value: "job_requirement" },
  { label: "优秀简历模板", value: "resume_template" },
  { label: "面试题资料", value: "interview_question" },
  { label: "技能标准", value: "skill_standard" },
  { label: "其他", value: "other" },
];

const documents = ref<KnowledgeDocument[]>([]);
const searchResults = ref<KnowledgeSearchResult[]>([]);
const loading = ref(false);
const submittingText = ref(false);
const uploading = ref(false);
const searching = ref(false);
const filterDocType = ref<DocType | "">("");
const selectedFile = ref<File | null>(null);
const uploadTitle = ref("");
const uploadDocType = ref<DocType>("job_requirement");

const textForm = reactive<{ title: string; doc_type: DocType; text: string }>({
  title: "",
  doc_type: "job_requirement",
  text: "",
});
const searchForm = reactive<{ query: string; doc_type: DocType | ""; top_k: number }>({
  query: "",
  doc_type: "",
  top_k: 5,
});

function onFileChange(file: UploadFile) {
  selectedFile.value = file.raw || null;
}

function onRemove() {
  selectedFile.value = null;
}

async function loadDocuments() {
  loading.value = true;
  try {
    documents.value = await knowledgeApi.list(filterDocType.value);
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  } finally {
    loading.value = false;
  }
}

async function createText() {
  if (!textForm.title.trim() || !textForm.text.trim()) {
    ElMessage.warning("标题和文本不能为空");
    return;
  }
  submittingText.value = true;
  try {
    await knowledgeApi.createText({ ...textForm });
    ElMessage.success("知识库文本已入库");
    textForm.title = "";
    textForm.text = "";
    await loadDocuments();
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  } finally {
    submittingText.value = false;
  }
}

async function uploadKnowledge() {
  if (!selectedFile.value) return;
  uploading.value = true;
  try {
    await knowledgeApi.upload(selectedFile.value, uploadDocType.value, uploadTitle.value);
    ElMessage.success("知识库文件已入库");
    selectedFile.value = null;
    uploadTitle.value = "";
    await loadDocuments();
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  } finally {
    uploading.value = false;
  }
}

async function searchKnowledge() {
  if (!searchForm.query.trim()) {
    ElMessage.warning("请输入检索问题");
    return;
  }
  searching.value = true;
  try {
    searchResults.value = await knowledgeApi.search({ ...searchForm });
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  } finally {
    searching.value = false;
  }
}

async function removeDocument(id: number) {
  await ElMessageBox.confirm("确定删除该知识库文档吗？", "确认删除", { type: "warning" });
  try {
    await knowledgeApi.remove(id);
    ElMessage.success("已删除");
    await loadDocuments();
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  }
}

onMounted(loadDocuments);

function docTypeLabel(value: string) {
  return docTypes.find((item) => item.value === value)?.label || value;
}
</script>
