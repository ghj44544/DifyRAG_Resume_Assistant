import { createRouter, createWebHistory } from "vue-router";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: () => import("./pages/DashboardPage.vue") },
    { path: "/resumes", component: () => import("./pages/ResumesPage.vue") },
    { path: "/resumes/:id", component: () => import("./pages/ResumeDetailPage.vue") },
    { path: "/jobs", component: () => import("./pages/JobsPage.vue") },
    { path: "/jobs/:id", component: () => import("./pages/JobDetailPage.vue") },
    { path: "/knowledge", component: () => import("./pages/KnowledgePage.vue") },
    { path: "/knowledge/:id", component: () => import("./pages/KnowledgeDetailPage.vue") },
    { path: "/matches", component: () => import("./pages/MatchesPage.vue") },
    { path: "/matches/:id", component: () => import("./pages/MatchDetailPage.vue") },
    { path: "/:pathMatch(.*)*", component: () => import("./pages/NotFoundPage.vue") },
  ],
});
