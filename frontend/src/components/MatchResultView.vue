<template>
  <div class="space-y-5">
    <ScoreCard :score="result.match_score" />

    <section class="card p-5">
      <h3 class="panel-title mb-4"><span class="icon-tile"><el-icon><Flag /></el-icon></span>总评</h3>
      <p v-if="overallComment" class="rounded-2xl bg-gradient-to-r from-cyan-50 to-blue-50 p-4 leading-7 text-slate-700">{{ overallComment }}</p>
      <JsonViewer v-else :data="matchResult" />
    </section>

    <div class="grid gap-5 lg:grid-cols-3">
      <section class="card p-5">
        <h3 class="panel-title mb-4"><span class="icon-tile"><el-icon><Medal /></el-icon></span>技能匹配</h3>
        <JsonViewer :data="matchResult.skill_match || '暂无技能匹配分析'" />
      </section>
      <section class="card p-5">
        <h3 class="panel-title mb-4"><span class="icon-tile"><el-icon><FolderChecked /></el-icon></span>项目匹配</h3>
        <JsonViewer :data="matchResult.project_match || '暂无项目匹配分析'" />
      </section>
      <section class="card p-5">
        <h3 class="panel-title mb-4"><span class="icon-tile"><el-icon><School /></el-icon></span>学历/背景</h3>
        <JsonViewer :data="matchResult.education_match || '暂无学历背景分析'" />
      </section>
    </div>

    <div class="grid gap-5 lg:grid-cols-2">
      <section class="card p-5">
        <h3 class="panel-title mb-4"><span class="icon-tile"><el-icon><Warning /></el-icon></span>风险点</h3>
        <div v-if="riskPoints.length" class="space-y-3">
          <div v-for="(item, index) in riskPoints" :key="index" class="rounded-2xl border border-amber-100 bg-amber-50 p-4 text-amber-950">
            <div class="mb-2 flex items-center gap-2">
              <el-tag type="warning" effect="light" round>风险 {{ index + 1 }}</el-tag>
              <el-tag v-if="priorityText(item)" type="danger" effect="light" round>{{ priorityText(item) }}</el-tag>
            </div>
            <p class="break-words text-sm font-semibold leading-6">{{ itemTitle(item, '风险点') }}</p>
            <p v-if="itemReason(item)" class="mt-2 break-words text-sm leading-6 text-amber-800">{{ itemReason(item) }}</p>
          </div>
        </div>
        <p v-else class="muted">暂无明显风险点</p>
      </section>

      <section class="card p-5">
        <h3 class="panel-title mb-4"><span class="icon-tile"><el-icon><Tools /></el-icon></span>缺失技能</h3>
        <div v-if="missingSkills.length" class="grid gap-3">
          <div v-for="(item, index) in missingSkills" :key="index" class="min-w-0 rounded-2xl border border-orange-100 bg-orange-50 p-4">
            <div class="mb-2 flex flex-wrap items-center gap-2">
              <span class="rounded-full bg-orange-500 px-3 py-1 text-xs font-semibold text-white">{{ itemTitle(item, `技能 ${index + 1}`) }}</span>
              <el-tag v-if="priorityText(item)" type="info" effect="light" round>{{ priorityText(item) }}</el-tag>
            </div>
            <p v-if="itemReason(item)" class="break-words text-sm leading-6 text-orange-900">{{ itemReason(item) }}</p>
            <p v-else class="break-words text-sm leading-6 text-orange-900">{{ stringify(item) }}</p>
          </div>
        </div>
        <p v-else class="muted">暂无缺失技能</p>
      </section>
    </div>

    <section class="card p-5">
      <h3 class="panel-title mb-4"><span class="icon-tile"><el-icon><Opportunity /></el-icon></span>优化建议</h3>
      <ol v-if="suggestions.length" class="space-y-4">
        <li v-for="(item, index) in suggestions" :key="index" class="flex gap-3 rounded-2xl border border-cyan-100 bg-cyan-50 p-4 text-sm text-cyan-950">
          <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cyan-600 text-xs font-bold text-white">{{ index + 1 }}</span>
          <div class="min-w-0 flex-1 leading-6">
            <div class="mb-2 flex flex-wrap items-center gap-2">
              <el-tag v-if="suggestionType(item)" type="primary" effect="light" round>{{ suggestionType(item) }}</el-tag>
              <el-tag v-if="priorityText(item)" type="info" effect="light" round>{{ priorityText(item) }}</el-tag>
            </div>
            <p v-if="suggestionProblem(item)" class="mb-2 break-words text-cyan-800"><b>问题：</b>{{ suggestionProblem(item) }}</p>
            <p class="break-words text-base font-semibold leading-7 text-slate-950">{{ suggestionText(item, `建议 ${index + 1}`) }}</p>
            <p v-if="suggestionExample(item)" class="mt-2 break-words rounded-xl bg-white/70 p-3 text-slate-700"><b>示例：</b>{{ suggestionExample(item) }}</p>
            <JsonViewer v-if="shouldShowRawSuggestion(item)" class="mt-3" :data="item" />
          </div>
        </li>
      </ol>
      <p v-else class="muted">暂无优化建议</p>
    </section>

    <section class="card p-5">
      <div class="mb-4 flex items-center justify-between">
        <h3 class="panel-title"><span class="icon-tile"><el-icon><DocumentCopy /></el-icon></span>优化后简历</h3>
        <el-button size="small" round :disabled="!result.optimized_resume" @click="copyOptimizedResume">
          <el-icon><CopyDocument /></el-icon>
          复制
        </el-button>
      </div>
      <el-input :model-value="result.optimized_resume || '暂无优化后简历'" type="textarea" :rows="14" readonly />
    </section>

    <section class="card p-5">
      <h3 class="panel-title mb-4"><span class="icon-tile"><el-icon><ChatDotRound /></el-icon></span>面试问题</h3>
      <div v-if="questions.length" class="grid gap-3 lg:grid-cols-2">
        <div v-for="(item, index) in questions" :key="index" class="data-card">
          <el-tag class="mb-3" type="primary" effect="light" round>{{ questionType(item, index) }}</el-tag>
          <p class="font-medium text-slate-900">{{ questionText(item) }}</p>
          <p v-if="answerHint(item)" class="mt-2 text-sm leading-6 text-slate-500">答题提示：{{ answerHint(item) }}</p>
        </div>
      </div>
      <p v-else class="muted">暂无面试问题</p>
    </section>

    <section class="card p-5">
      <h3 class="panel-title mb-4"><span class="icon-tile"><el-icon><Search /></el-icon></span>RAG 检索上下文</h3>
      <el-collapse>
        <el-collapse-item title="展开查看 RAG 检索命中的知识片段" name="context">
          <div class="grid gap-4 lg:grid-cols-3">
            <div v-for="section in contextSections" :key="section.key" class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div class="mb-3 flex items-center justify-between gap-2">
                <p class="font-semibold text-slate-950">{{ section.title }}</p>
                <el-tag size="small" effect="light" round>{{ section.badge }}</el-tag>
              </div>
              <p class="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">{{ section.content || "暂无检索内容" }}</p>
            </div>
          </div>
          <details class="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
            <summary class="cursor-pointer text-sm font-semibold text-slate-700">查看原始 retrieved_context JSON</summary>
            <div class="mt-3">
              <JsonViewer :data="retrievedContext" />
            </div>
          </details>
        </el-collapse-item>
      </el-collapse>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { ElMessage } from "element-plus";
import {
  ChatDotRound,
  CopyDocument,
  DocumentCopy,
  Flag,
  FolderChecked,
  Medal,
  Opportunity,
  School,
  Search,
  Tools,
  Warning,
} from "@element-plus/icons-vue";
import type { ResumeJobMatch, RetrievedContext } from "../types";
import JsonViewer from "./JsonViewer.vue";
import ScoreCard from "./ScoreCard.vue";

const props = defineProps<{ result: ResumeJobMatch }>();

function toArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (value == null) return [];
  return [value];
}

function stringify(value: unknown): string {
  return typeof value === "string" ? value : JSON.stringify(value);
}

function itemTitle(value: unknown, fallback: string): string {
  const record = asRecord(value);
  return String(
    record.skill ||
      record.title ||
      record.name ||
      record.point ||
      record.risk ||
      record.suggestion ||
      record.issue ||
      (typeof value === "string" ? value : fallback)
  );
}

function itemReason(value: unknown): string {
  const record = asRecord(value);
  return String(record.reason || record.description || record.detail || record.action || record.advice || "");
}

function priorityText(value: unknown): string {
  const record = asRecord(value);
  return record.priority ? `优先级：${String(record.priority)}` : "";
}

function normalizeContext(value: ResumeJobMatch["retrieved_context"]): RetrievedContext {
  if (!value) return {};
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as RetrievedContext;
    } catch {
      return { all_context: value };
    }
  }
  return value;
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}

const matchResult = computed(() => props.result.match_result || {});
const overallComment = computed(() => String(matchResult.value.overall_comment || ""));
const riskPoints = computed(() => toArray(matchResult.value.risk_points));
const missingSkills = computed(() => toArray(props.result.missing_skills || matchResult.value.missing_skills));
const suggestions = computed(() => toArray(props.result.suggestions || matchResult.value.suggestions));
const questions = computed(() => toArray(props.result.interview_questions));
const retrievedContext = computed(() => normalizeContext(props.result.retrieved_context));
const contextSections = computed(() => [
  {
    key: "job_requirement_context",
    title: "岗位能力要求",
    badge: "Job Requirement",
    content: String(retrievedContext.value.job_requirement_context || ""),
  },
  {
    key: "resume_template_context",
    title: "优秀简历模板",
    badge: "Resume Template",
    content: String(retrievedContext.value.resume_template_context || ""),
  },
  {
    key: "interview_question_context",
    title: "面试题资料",
    badge: "Interview",
    content: String(retrievedContext.value.interview_question_context || retrievedContext.value.all_context || ""),
  },
]);

function suggestionType(value: unknown): string {
  return String(asRecord(value).type || "");
}

function suggestionProblem(value: unknown): string {
  const record = asRecord(value);
  return String(record.problem || record.issue || "");
}

function suggestionText(value: unknown, fallback: string): string {
  const record = asRecord(value);
  return String(record.suggestion || record.advice || record.action || (typeof value === "string" ? value : fallback));
}

function suggestionExample(value: unknown): string {
  return String(asRecord(value).example || "");
}

function shouldShowRawSuggestion(value: unknown): boolean {
  if (typeof value !== "object" || value === null) return false;
  const record = asRecord(value);
  return !record.suggestion && !record.advice && !record.action && !record.problem && !record.example;
}

function questionType(item: unknown, index: number): string {
  const record = asRecord(item);
  return String(record.type || `问题 ${index + 1}`);
}

function questionText(item: unknown): string {
  const record = asRecord(item);
  return String(record.question || stringify(item));
}

function answerHint(item: unknown): string {
  return String(asRecord(item).answer_hint || "");
}

async function copyOptimizedResume() {
  if (!props.result.optimized_resume) return;
  await navigator.clipboard.writeText(props.result.optimized_resume);
  ElMessage.success("已复制优化后简历");
}
</script>
