<template>
  <div class="space-y-6">
    <section class="hero-card soft-grid p-6 sm:p-8">
      <div class="grid gap-8 lg:grid-cols-[1.25fr_0.95fr] lg:items-center">
        <div>
          <el-tag type="primary" effect="light" round>
            <el-icon><MagicStick /></el-icon>
            AI Resume Optimization
          </el-tag>
          <h2 class="gradient-text mt-5 text-4xl font-black tracking-tight sm:text-5xl">DifyRAG Resume Assistant</h2>
          <p class="mt-4 max-w-3xl text-base leading-8 text-slate-600">
            构建知识库，上传简历和岗位 JD，通过 RAG 检索与 Dify Workflow 生成匹配分析、优化建议、优化版简历和面试问题。
          </p>
          <div class="mt-6 flex flex-wrap gap-3">
            <el-button type="primary" size="large" @click="$router.push('/matches')">
              <el-icon><Aim /></el-icon>
              开始匹配分析
            </el-button>
            <el-button size="large" @click="$router.push('/knowledge')">
              <el-icon><Collection /></el-icon>
              构建知识库
            </el-button>
          </div>
        </div>
        <div class="rounded-3xl border border-white/15 bg-slate-950/95 p-5 text-slate-100 shadow-2xl shadow-cyan-200">
          <div class="mb-5 flex items-center justify-between">
            <div>
              <p class="text-sm text-cyan-200">Workflow Pipeline</p>
              <p class="mt-1 text-lg font-semibold">RAG + Dify 多阶段分析</p>
            </div>
            <div class="rounded-2xl bg-white/10 p-3 text-cyan-200">
              <el-icon size="22"><Connection /></el-icon>
            </div>
          </div>
          <div class="space-y-3 text-sm">
            <div v-for="(step, index) in steps" :key="step.title" class="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-3">
              <span class="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-cyan-400/20 text-cyan-100">{{ index + 1 }}</span>
              <div>
                <p class="font-semibold">{{ step.title }}</p>
                <p class="text-xs text-slate-400">{{ step.desc }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="grid gap-4 md:grid-cols-4">
      <div v-for="stat in stats" :key="stat.label" class="metric-card">
        <div class="flex items-start justify-between gap-4">
          <div>
            <p class="text-sm text-slate-500">{{ stat.label }}</p>
            <p class="mt-2 text-3xl font-black text-slate-950">{{ stat.value }}</p>
            <p class="mt-2 text-xs text-slate-500">{{ stat.hint }}</p>
          </div>
          <div class="icon-tile">
            <el-icon size="20"><component :is="stat.icon" /></el-icon>
          </div>
        </div>
      </div>
    </div>

    <section class="card p-5">
      <div class="mb-4 flex items-center justify-between">
        <h3 class="panel-title">
          <span class="icon-tile"><el-icon><Connection /></el-icon></span>
          Dify Workflow 状态
        </h3>
        <el-button size="small" round @click="loadAll">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
      <div v-if="difyStatus" class="grid gap-3 md:grid-cols-5">
        <div v-for="item in difyStatus.workflows" :key="item.workflow_type" class="data-card">
          <div class="mb-3 flex items-center justify-between">
            <el-icon class="text-cyan-700"><Cpu /></el-icon>
            <el-tag :type="item.configured ? 'success' : 'danger'" size="small" round>
            {{ item.configured ? '已配置' : '未配置' }}
            </el-tag>
          </div>
          <p class="truncate text-sm font-semibold text-slate-800">{{ workflowName(item.workflow_type) }}</p>
          <p class="mt-1 truncate text-xs text-slate-500">{{ item.workflow_type }}</p>
        </div>
      </div>
      <p v-else class="muted">暂无 Dify 状态</p>
    </section>

    <div class="grid gap-5 lg:grid-cols-2">
      <section class="card p-5">
        <h3 class="panel-title mb-4"><span class="icon-tile"><el-icon><Document /></el-icon></span>最近简历</h3>
        <div v-if="resumes.length" class="space-y-3">
          <div v-for="item in resumes.slice(0, 5)" :key="item.id" class="data-card flex items-center justify-between gap-3">
            <div class="min-w-0">
              <p class="truncate font-semibold text-slate-900">{{ item.original_file_name }}</p>
              <p class="mt-1 text-xs text-slate-500">{{ item.file_type }} · {{ formatDate(item.created_at) }}</p>
            </div>
            <el-button text type="primary" @click="$router.push(`/resumes/${item.id}`)">查看</el-button>
          </div>
        </div>
        <el-empty v-else description="暂无简历" />
      </section>
      <section class="card p-5">
        <h3 class="panel-title mb-4"><span class="icon-tile"><el-icon><Briefcase /></el-icon></span>最近岗位</h3>
        <div v-if="jobs.length" class="space-y-3">
          <div v-for="item in jobs.slice(0, 5)" :key="item.id" class="data-card flex items-center justify-between gap-3">
            <div class="min-w-0">
              <p class="truncate font-semibold text-slate-900">{{ item.title }}</p>
              <p class="mt-1 text-xs text-slate-500">{{ item.company || '未填写公司' }} · {{ formatDate(item.created_at) }}</p>
            </div>
            <el-button text type="primary" @click="$router.push(`/jobs/${item.id}`)">查看</el-button>
          </div>
        </div>
        <el-empty v-else description="暂无岗位" />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import { Aim, Briefcase, Collection, Connection, Cpu, Document, Files, MagicStick, Refresh } from "@element-plus/icons-vue";
import { difyApi } from "../api/difyApi";
import { jobApi } from "../api/jobApi";
import { knowledgeApi } from "../api/knowledgeApi";
import { resumeApi } from "../api/resumeApi";
import { friendlyApiError } from "../api/request";
import type { DifyStatus, JobDescription, KnowledgeDocument, Resume } from "../types";

const resumes = ref<Resume[]>([]);
const jobs = ref<JobDescription[]>([]);
const knowledge = ref<KnowledgeDocument[]>([]);
const difyStatus = ref<DifyStatus | null>(null);
const steps = [
  { title: "构建 RAG 知识库", desc: "岗位要求、模板、面试题与技能标准" },
  { title: "Dify 抽取简历信息", desc: "结构化候选人经历与能力" },
  { title: "Dify 抽取 JD 信息", desc: "拆解职责、技能和关键词" },
  { title: "RAG + Dify 匹配分析", desc: "生成匹配评分与风险点" },
  { title: "输出优化材料", desc: "优化简历和面试问题" },
];

const stats = computed(() => [
  { label: "简历数量", value: resumes.value.length, hint: "上传后触发 Dify 解析", icon: Document },
  { label: "岗位 JD", value: jobs.value.length, hint: "结构化岗位画像", icon: Briefcase },
  { label: "知识库文档", value: knowledge.value.length, hint: "本地 RAG 检索材料", icon: Collection },
  { label: "Workflow", value: difyStatus.value?.workflows.filter((x) => x.configured).length ?? 0, hint: "已配置 Dify 流程", icon: Files },
]);

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

function workflowName(type: string) {
  const map: Record<string, string> = {
    resume_extract: "简历结构化抽取",
    jd_extract: "JD 结构化抽取",
    resume_match: "匹配度分析",
    resume_optimize: "简历优化生成",
    interview_question: "面试问题生成",
  };
  return map[type] || type;
}

async function loadAll() {
  try {
    const [resumeList, jobList, knowledgeList, status] = await Promise.all([
      resumeApi.list(),
      jobApi.list(),
      knowledgeApi.list(),
      difyApi.status(),
    ]);
    resumes.value = resumeList;
    jobs.value = jobList;
    knowledge.value = knowledgeList;
    difyStatus.value = status;
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  }
}

onMounted(loadAll);
</script>
