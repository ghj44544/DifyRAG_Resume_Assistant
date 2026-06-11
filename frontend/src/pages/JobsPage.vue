<template>
  <div class="grid gap-5 lg:grid-cols-[420px_1fr]">
    <section class="hero-card p-5">
      <div class="mb-4">
        <h2 class="panel-title"><span class="icon-tile"><el-icon><Briefcase /></el-icon></span>新增岗位 JD</h2>
        <p class="mt-2 text-sm text-slate-500">保存后自动调用 Dify JD Extract Workflow，提取技能、职责、学历和关键词。</p>
      </div>
      <el-form label-position="top">
        <el-form-item label="岗位名称"><el-input v-model="form.title" placeholder="Python 后端开发工程师" /></el-form-item>
        <el-form-item label="公司名称"><el-input v-model="form.company" placeholder="某公司" /></el-form-item>
        <el-form-item label="JD 原文"><el-input v-model="form.jd_text" type="textarea" :rows="12" placeholder="粘贴岗位描述、职责要求、任职资格..." /></el-form-item>
        <div v-if="submitting" class="mb-4 rounded-2xl border border-cyan-100 bg-cyan-50 p-4 text-sm text-cyan-900">
          <el-icon class="is-loading mr-1"><Loading /></el-icon>
          正在调用 Dify 解析岗位 JD...
        </div>
        <el-button type="primary" size="large" :loading="submitting" @click="createJob">
          <el-icon><MagicStick /></el-icon>
          保存并调用 Dify 解析
        </el-button>
      </el-form>
    </section>

    <section class="card p-5">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="panel-title"><span class="icon-tile"><el-icon><Tickets /></el-icon></span>岗位列表</h2>
        <el-button round @click="loadJobs"><el-icon><Refresh /></el-icon>刷新</el-button>
      </div>
      <div v-loading="loading">
        <div v-if="jobs.length" class="grid gap-4 xl:grid-cols-2">
          <div v-for="item in jobs" :key="item.id" class="data-card">
            <div class="mb-4 flex items-start gap-3">
              <div class="icon-tile"><el-icon><Briefcase /></el-icon></div>
              <div class="min-w-0 flex-1">
                <p class="truncate text-lg font-semibold text-slate-950">{{ item.title }}</p>
                <p class="mt-1 text-sm text-slate-500">{{ item.company || '未填写公司' }}</p>
              </div>
              <el-tag type="primary" effect="light" round>JD</el-tag>
            </div>
            <div class="mb-4 flex flex-wrap gap-2 text-xs text-slate-500">
              <span class="rounded-full bg-slate-100 px-3 py-1">创建：{{ formatDate(item.created_at) }}</span>
              <span class="rounded-full bg-cyan-50 px-3 py-1 text-cyan-700">Dify 结构化</span>
            </div>
            <div class="flex justify-end gap-2">
              <el-button type="primary" plain round @click="$router.push(`/jobs/${item.id}`)">
                <el-icon><View /></el-icon>
                详情
              </el-button>
              <el-button type="danger" plain round @click="removeJob(item.id)">
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </div>
          </div>
        </div>
        <el-empty v-else description="暂无岗位 JD，新增一个目标岗位开始匹配" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Briefcase, Delete, Loading, MagicStick, Refresh, Tickets, View } from "@element-plus/icons-vue";
import { jobApi } from "../api/jobApi";
import { friendlyApiError } from "../api/request";
import type { JobDescription } from "../types";

const jobs = ref<JobDescription[]>([]);
const loading = ref(false);
const submitting = ref(false);
const form = reactive({ title: "", company: "", jd_text: "" });

async function loadJobs() {
  loading.value = true;
  try {
    jobs.value = await jobApi.list();
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  } finally {
    loading.value = false;
  }
}

async function createJob() {
  if (!form.title.trim() || !form.jd_text.trim()) {
    ElMessage.warning("岗位名称和 JD 原文不能为空");
    return;
  }
  submitting.value = true;
  try {
    await jobApi.create({ ...form });
    ElMessage.success("岗位已保存并解析");
    form.title = "";
    form.company = "";
    form.jd_text = "";
    await loadJobs();
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  } finally {
    submitting.value = false;
  }
}

async function removeJob(id: number) {
  await ElMessageBox.confirm("确定删除这个岗位 JD 吗？", "确认删除", { type: "warning" });
  try {
    await jobApi.remove(id);
    ElMessage.success("已删除");
    await loadJobs();
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  }
}

onMounted(loadJobs);

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}
</script>
