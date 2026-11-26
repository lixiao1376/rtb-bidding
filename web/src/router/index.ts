import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '../components/AppLayout.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: AppLayout,
      children: [
        { path: '', redirect: '/dashboard' },
        { path: 'dashboard', component: () => import('../views/DashboardView.vue'), meta: { title: '数据总览' } },
        { path: 'ads', component: () => import('../views/AdsView.vue'), meta: { title: '广告列表' } },
        { path: 'ads/create', component: () => import('../views/AdFormView.vue'), meta: { title: '新建广告' } },
        { path: 'ads/:id', component: () => import('../views/AdDetailView.vue'), meta: { title: '广告详情' } },
        { path: 'ads/:id/edit', component: () => import('../views/AdFormView.vue'), meta: { title: '编辑广告' } },
        { path: 'bid-lab', component: () => import('../views/BidLabView.vue'), meta: { title: '竞价实验室' } },
        { path: 'data/bids', component: () => import('../views/BidLogsView.vue'), meta: { title: '竞价明细' } },
        { path: 'data/billing', component: () => import('../views/BillingView.vue'), meta: { title: '计费流水' } },
        { path: 'monitor', component: () => import('../views/MonitorView.vue'), meta: { title: '系统监控' } },
      ],
    },
  ],
})

router.afterEach((to) => {
  document.title = `${String(to.meta.title || '管理平台')} · RTB 广告投放平台`
})

export default router
