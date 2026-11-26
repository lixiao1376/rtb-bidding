<script setup lang="ts">
import { computed, ref } from 'vue'
import StatusPill from '../components/StatusPill.vue'
import { demoBidLogs } from '../mocks/demo'

const keyword = ref('')
const rows = computed(() => demoBidLogs.filter((row) => !keyword.value || row.requestId.includes(keyword.value) || String(row.adId).includes(keyword.value)))
</script>

<template>
  <div class="page-header"><div><h1>竞价明细</h1><p>查询每一次实时竞价的候选、成交和耗时信息</p></div><span class="demo-badge">演示数据</span></div>
  <div class="alert warn">明细查询接口尚未提供，本页仅用于确认最终页面结构。</div>
  <div class="card filter-card"><div class="toolbar"><input v-model="keyword" class="input" style="max-width:320px" placeholder="请求 ID 或广告 ID" /><button class="btn primary">查询</button><button class="btn" @click="keyword=''">重置</button></div></div>
  <div class="card"><div class="table-wrap"><table class="data-table"><thead><tr><th>请求 ID</th><th>发生时间</th><th>广告 ID</th><th>广告位 / 地域</th><th>候选数</th><th>成交价</th><th>类型</th><th>总耗时</th></tr></thead><tbody><tr v-for="row in rows" :key="row.requestId"><td class="mono">{{ row.requestId }}</td><td>{{ row.time }}</td><td class="mono">{{ row.adId }}</td><td><div>{{ row.slot }}</div><div class="cell-sub">{{ row.region }}</div></td><td>{{ row.candidates }}</td><td class="num">{{ row.price === '—' ? '—' : `¥${row.price}` }}</td><td><StatusPill :label="row.fallback ? '兜底' : '二价'" :tone="row.fallback ? 'amber' : 'blue'" /></td><td>{{ row.totalMs }} ms</td></tr></tbody></table></div></div>
</template>
