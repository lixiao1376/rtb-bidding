<script setup lang="ts">
import { computed, ref } from 'vue'
import { demoBilling } from '../mocks/demo'
const keyword = ref('')
const rows = computed(() => demoBilling.filter((row) => !keyword.value || row.eventId.includes(keyword.value) || String(row.adId).includes(keyword.value)))
</script>

<template>
  <div class="page-header"><div><h1>计费流水</h1><p>查看 Kafka 对账消费组生成的计费记录</p></div><span class="demo-badge">演示数据</span></div>
  <div class="alert warn">计费流水分页接口尚未提供，本页当前不代表数据库真实数据。</div>
  <div class="card filter-card"><div class="toolbar"><input v-model="keyword" class="input" style="max-width:320px" placeholder="事件 ID 或广告 ID" /><button class="btn primary">查询</button><button class="btn" @click="keyword=''">重置</button></div></div>
  <div class="card"><div class="table-wrap"><table class="data-table"><thead><tr><th>事件 ID</th><th>广告 ID</th><th>广告主 ID</th><th>实际成交价</th><th>事件时间</th><th>数据来源</th></tr></thead><tbody><tr v-for="row in rows" :key="row.eventId"><td class="mono">{{ row.eventId }}</td><td class="mono">{{ row.adId }}</td><td>{{ row.advertiserId }}</td><td class="num">¥{{ row.price }}</td><td>{{ row.time }}</td><td><span class="status-pill green"><i></i>billing-recon</span></td></tr></tbody></table></div></div>
</template>
