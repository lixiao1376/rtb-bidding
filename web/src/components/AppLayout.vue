<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { getHealth } from '../api/monitor'

const route = useRoute()
const collapsed = ref(false)
const backendOnline = ref<boolean | null>(null)

const menus = [
  { to: '/dashboard', label: '数据总览', icon: '▦' },
  { group: '广告管理' },
  { to: '/ads', label: '广告列表', icon: '◈' },
  { to: '/ads/create', label: '新建广告', icon: '＋' },
  { to: '/bid-lab', label: '竞价实验室', icon: '⚗' },
  { group: '数据中心' },
  { to: '/data/bids', label: '竞价明细', icon: '▤' },
  { to: '/data/billing', label: '计费流水', icon: '¥' },
  { group: '系统' },
  { to: '/monitor', label: '系统监控', icon: '⌁' },
]

const title = computed(() => String(route.meta.title || '数据总览'))

onMounted(async () => {
  try {
    const health = await getHealth()
    backendOnline.value = health.status === 'UP'
  } catch {
    backendOnline.value = false
  }
})
</script>

<template>
  <div class="app-shell" :class="{ collapsed }">
    <aside class="sidebar">
      <div class="brand">
        <span class="brand-mark">R</span>
        <span class="brand-copy"><b>RTB 广告投放平台</b><small>BIDDING OPS CONSOLE</small></span>
      </div>
      <nav class="nav-list">
        <template v-for="(item, index) in menus" :key="index">
          <div v-if="item.group" class="nav-group">{{ item.group }}</div>
          <RouterLink v-else :to="item.to!" class="nav-item" :class="{ active: route.path === item.to || (item.to === '/ads' && /^\/ads\/\d/.test(route.path)) }">
            <span class="nav-icon">{{ item.icon }}</span><span>{{ item.label }}</span>
          </RouterLink>
        </template>
      </nav>
      <button class="collapse-button" @click="collapsed = !collapsed"><span>☰</span><span>{{ collapsed ? '' : '收起导航' }}</span></button>
    </aside>
    <div class="workspace">
      <header class="topbar">
        <button class="icon-button" @click="collapsed = !collapsed">☰</button>
        <div class="breadcrumb"><span>RTB 平台</span><i>/</i><b>{{ title }}</b></div>
        <div class="topbar-right">
          <span class="env-badge"><b>DEV</b><i></i>LOCAL</span>
          <span class="connection" :class="{ bad: backendOnline === false }"><i></i>{{ backendOnline === null ? '检测后端…' : backendOnline ? '后端已连接' : '后端未连接' }}</span>
          <span class="avatar">A</span><span class="admin-name">Admin</span>
        </div>
      </header>
      <main class="main-content"><RouterView /></main>
    </div>
  </div>
</template>
