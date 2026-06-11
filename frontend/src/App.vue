<template>
  <el-container class="min-h-screen">
    <el-aside width="280px" class="hidden border-r border-white/80 bg-white/80 shadow-[16px_0_44px_-36px_rgba(15,23,42,.55)] backdrop-blur-xl lg:block">
      <div class="relative flex h-full flex-col p-5">
        <div class="absolute inset-x-6 top-8 h-32 rounded-full bg-cyan-100/70 blur-3xl"></div>
        <div class="relative mb-8 flex items-center gap-3">
          <div class="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-lg font-bold text-white shadow-lg shadow-cyan-200">DR</div>
          <div>
            <p class="font-semibold text-slate-950">DifyRAG</p>
            <p class="text-xs text-slate-500">Resume Assistant</p>
          </div>
        </div>
        <el-menu router :default-active="$route.path" class="relative border-0">
          <el-menu-item index="/"><el-icon><DataBoard /></el-icon><span>工作台</span></el-menu-item>
          <el-menu-item index="/resumes"><el-icon><Document /></el-icon><span>简历管理</span></el-menu-item>
          <el-menu-item index="/jobs"><el-icon><Briefcase /></el-icon><span>岗位 JD</span></el-menu-item>
          <el-menu-item index="/knowledge"><el-icon><Collection /></el-icon><span>知识库</span></el-menu-item>
          <el-menu-item index="/matches"><el-icon><Aim /></el-icon><span>匹配分析</span></el-menu-item>
        </el-menu>
        <div class="relative mt-auto rounded-2xl border border-cyan-100 bg-gradient-to-br from-cyan-50 to-white p-4 text-sm text-slate-600">
          <div class="mb-3 flex items-center gap-2 font-semibold text-slate-900">
            <el-icon class="text-cyan-700"><Connection /></el-icon>
            Dify Workflow
          </div>
          <p class="leading-6">密钥仅在后端 .env 中配置，前端负责展示流程状态与分析结果。</p>
        </div>
      </div>
    </el-aside>

    <el-container>
      <el-header class="sticky top-0 z-10 flex h-[76px] items-center justify-between border-b border-white/80 bg-white/75 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
        <div>
          <p class="hidden text-sm text-slate-500 sm:block">基于 Dify Workflow 与 RAG 的智能简历优化系统</p>
          <h1 class="text-xl font-semibold tracking-tight text-slate-950">{{ routeTitle }}</h1>
        </div>
        <div class="flex items-center gap-2">
          <el-tag class="hidden sm:inline-flex" type="success" effect="light">Vue 3</el-tag>
          <el-button type="primary" @click="$router.push('/matches')">
            <el-icon><MagicStick /></el-icon>
            开始分析
          </el-button>
        </div>
      </el-header>
      <div class="sticky top-[76px] z-10 border-b border-white/80 bg-white/80 px-3 py-2 backdrop-blur lg:hidden">
        <el-scrollbar>
          <div class="flex gap-2">
            <el-button v-for="item in mobileNav" :key="item.path" :type="$route.path === item.path ? 'primary' : 'default'" plain round size="small" @click="$router.push(item.path)">
              <el-icon><component :is="item.icon" /></el-icon>
              {{ item.label }}
            </el-button>
          </div>
        </el-scrollbar>
      </div>
      <el-main class="p-0">
        <div class="page-shell">
          <router-view />
        </div>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { Aim, Briefcase, Collection, Connection, DataBoard, Document, MagicStick } from "@element-plus/icons-vue";

const route = useRoute();

const mobileNav = [
  { label: "工作台", path: "/", icon: DataBoard },
  { label: "简历", path: "/resumes", icon: Document },
  { label: "岗位", path: "/jobs", icon: Briefcase },
  { label: "知识库", path: "/knowledge", icon: Collection },
  { label: "分析", path: "/matches", icon: Aim },
];

const routeTitle = computed(() => {
  if (route.path.startsWith("/resumes")) return "简历管理";
  if (route.path.startsWith("/jobs")) return "岗位 JD";
  if (route.path.startsWith("/knowledge")) return "知识库";
  if (route.path.startsWith("/matches")) return "匹配分析";
  return "工作台";
});
</script>
