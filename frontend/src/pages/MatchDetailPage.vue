<template>
  <div class="space-y-5">
    <el-page-header @back="$router.back()">
      <template #content><span class="font-semibold">匹配结果 #{{ route.params.id }}</span></template>
    </el-page-header>
    <MatchResultView v-if="match" :result="match" />
    <EmptyState v-else title="暂无结果" description="没有找到该匹配记录。" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { ElMessage } from "element-plus";
import { matchApi } from "../api/matchApi";
import { friendlyApiError } from "../api/request";
import EmptyState from "../components/EmptyState.vue";
import MatchResultView from "../components/MatchResultView.vue";
import type { ResumeJobMatch } from "../types";

const route = useRoute();
const match = ref<ResumeJobMatch | null>(null);

onMounted(async () => {
  try {
    match.value = await matchApi.detail(Number(route.params.id));
  } catch (error) {
    ElMessage.error(friendlyApiError(error));
  }
});
</script>
