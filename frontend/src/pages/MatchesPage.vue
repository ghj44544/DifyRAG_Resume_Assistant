<template>
  <div class="space-y-5">
    <section class="hero-card p-5 sm:p-6">
      <div class="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 class="panel-title"><span class="icon-tile"><el-icon><Aim /></el-icon></span>执行简历岗位匹配分析</h2>
          <p class="mt-2 max-w-3xl text-sm leading-6 text-slate-600">选择一份简历和一个岗位 JD，系统会完成 RAG 检索并连续调用 Dify 匹配、优化、面试题 Workflow。</p>
        </div>
        <el-tag type="warning" effect="light" round>长耗时任务</el-tag>
      </div>
      <el-alert
        class="mb-4"
        type="info"
        :closable="false"
        title="匹配分析会依次执行 RAG 检索、Dify 匹配分析、Dify 简历优化和 Dify 面试题生成，可能需要较长时间。"
      />
      <el-form label-position="top">
        <div class="grid gap-4 md:grid-cols-3">
          <el-form-item label="选择简历">
            <el-select v-model="form.resume_id" class="w-full" placeholder="请选择简历">
              <el-option v-for="item in resumes" :key="item.id" :label="item.original_file_name" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="选择岗位">
            <el-select v-model="form.job_id" class="w-full" placeholder="请选择岗位">
              <el-option v-for="item in jobs" :key="item.id" :label="`${item.title}${item.company ? ' - ' + item.company : ''}`" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="top_k">
            <el-input-number v-model="form.top_k" :min="1" :max="20" class="w-full" />
          </el-form-item>
        </div>
        <div v-if="analyzing" class="mb-4 rounded-2xl border border-cyan-100 bg-gradient-to-r from-cyan-50 to-blue-50 p-5 text-cyan-950">
          <div class="flex items-center gap-3">
            <span class="grid h-11 w-11 place-items-center rounded-2xl bg-white text-cyan-700 shadow-sm">
              <el-icon class="is-loading" size="22"><Loading /></el-icon>
            </span>
            <div>
              <p class="font-semibold">{{ loadingText }}</p>
              <p class="mt-1 text-sm text-cyan-800">请勿重复点击。若请求超时，Dify Workflow 可能仍在执行，请稍后重试或查看后端日志。</p>
            </div>
          </div>
        </div>
        <el-button type="primary" size="large" :loading="analyzing" :disabled="!form.resume_id || !form.job_id" @click="analyze">
          <el-icon><MagicStick /></el-icon>
          执行匹配分析
        </el-button>
      </el-form>
    </section>

    <MatchResultView v-if="result" :result="result" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { Aim, Loading, MagicStick } from "@element-plus/icons-vue";
import { jobApi } from "../api/jobApi";
import { matchApi } from "../api/matchApi";
import { resumeApi } from "../api/resumeApi";
import { friendlyApiError } from "../api/request";
import MatchResultView from "../components/MatchResultView.vue";
import type { JobDescription, MatchAnalyzeResult, Resume } from "../types";

const resumes = ref<Resume[]>([]);
const jobs = ref<JobDescription[]>([]);
const result = ref<MatchAnalyzeResult | null>(null);
const analyzing = ref(false);
const loadingStep = ref(0);
let timer: number | undefined;

const steps = ["正在检索 RAG 知识库...", "正在调用 Dify 分析匹配度...", "正在生成优化版简历...", "正在生成面试问题..."];
const loadingText = computed(() => steps[loadingStep.value % steps.length]);
const form = reactive({ resume_id: undefined as number | undefined, job_id: undefined as number | undefined, top_k: 5 });

async function loadOptions() {
  try {
    const [resumeList, jobList] = await Promise.all([resumeApi.list(), jobApi.list()]);
    resumes.value = resumeList;
    jobs.value = jobList;
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  }
}

async function analyze() {
  if (!form.resume_id || !form.job_id) return;
  analyzing.value = true;
  loadingStep.value = 0;
  timer = window.setInterval(() => {
    loadingStep.value += 1;
  }, 2800);
  try {
    result.value = await matchApi.analyze({ resume_id: form.resume_id, job_id: form.job_id, top_k: form.top_k });
    ElMessage.success("分析完成");
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  } finally {
    analyzing.value = false;
    if (timer) window.clearInterval(timer);
  }
}

onMounted(loadOptions);
onUnmounted(() => {
  if (timer) window.clearInterval(timer);
});
</script>
