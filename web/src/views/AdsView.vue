<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { changeAdStatus, deleteAd, listAds } from '../api/ads'
import { errorMessage } from '../api/http'
import PageState from '../components/PageState.vue'
import StatusPill from '../components/StatusPill.vue'
import { formatMoney, STATUS_META } from '../utils/mappers'
import type { Ad, AdStatus, PageResult } from '../types/api'

const router = useRouter()
const loading = ref(true)
const error = ref('')
const actionError = ref('')
const page = ref<PageResult<Ad>>({ total: 0, pageNum: 1, pageSize: 10, pages: 0, list: [] })
const filters = reactive<{ advertiserId: string; titleLike: string; status: '' | AdStatus }>({ advertiserId: '', titleLike: '', status: '' })

async function load(pageNum = page.value.pageNum || 1) {
  loading.value = true; error.value = ''
  try {
    page.value = await listAds({
      advertiserId: filters.advertiserId ? Number(filters.advertiserId) : undefined,
      titleLike: filters.titleLike.trim() || undefined,
      status: filters.status || undefined,
      pageNum,
      pageSize: 10,
    })
  } catch (e) { error.value = errorMessage(e) }
  finally { loading.value = false }
}

function reset() { filters.advertiserId = ''; filters.titleLike = ''; filters.status = ''; load(1) }

async function remove(ad: Ad) {
  if (!window.confirm(`确认删除广告 #${ad.id}「${ad.title}」？删除后不可恢复。`)) return
  actionError.value = ''
  try { await deleteAd(ad.id); await load(page.value.pageNum) }
  catch (e) { actionError.value = errorMessage(e) }
}

async function toggle(ad: Ad) {
  if (ad.status === 3) { actionError.value = '预算耗尽广告需要重置当日预算后才能恢复，预算接口将在第二阶段提供。'; return }
  const next = ad.status === 1 ? 2 : 1
  if (!window.confirm(`确认${next === 1 ? '上架' : '下架'}广告 #${ad.id}？`)) return
  actionError.value = ''
  try { await changeAdStatus(ad.id, next); await load(page.value.pageNum) }
  catch (e) { actionError.value = errorMessage(e) }
}

onMounted(() => load(1))
</script>

<template>
  <div class="page-header"><div><h1>广告列表</h1><p>管理广告的创意、出价、预算、定向和投放状态</p></div><button class="btn primary" @click="router.push('/ads/create')">＋ 新建广告</button></div>
  <div v-if="actionError" class="alert">{{ actionError }}</div>
  <section class="card filter-card"><form class="filter-grid" @submit.prevent="load(1)"><div class="field"><label>广告主 ID</label><input v-model="filters.advertiserId" class="input" inputmode="numeric" placeholder="如 1001" /></div><div class="field"><label>广告标题</label><input v-model="filters.titleLike" class="input" placeholder="模糊搜索标题" /></div><div class="field"><label>状态</label><select v-model="filters.status" class="select"><option value="">全部状态</option><option :value="1">在投</option><option :value="2">暂停</option><option :value="3">预算耗尽</option></select></div><div class="toolbar"><button class="btn primary" type="submit">查询</button><button class="btn" type="button" @click="reset">重置</button></div></form></section>
  <section class="card"><PageState :loading="loading" :error="error" :empty="!page.list.length" empty-text="暂无广告" @retry="load()"><div class="table-wrap"><table class="data-table"><thead><tr><th>ID</th><th>广告标题</th><th>广告主</th><th>类目</th><th>出价</th><th>日预算</th><th>状态</th><th>更新时间</th><th>操作</th></tr></thead><tbody><tr v-for="ad in page.list" :key="ad.id"><td class="mono">{{ ad.id }}</td><td><button class="link-button cell-title" @click="router.push(`/ads/${ad.id}`)">{{ ad.title }}</button><div class="cell-sub">{{ ad.creativeUrl }}</div></td><td>{{ ad.advertiserId }}</td><td>{{ ad.categoryCode }}</td><td class="num">¥{{ formatMoney(ad.bid, 4) }}</td><td class="num">¥{{ formatMoney(ad.dailyBudget) }}</td><td><StatusPill :label="STATUS_META[ad.status].label" :tone="STATUS_META[ad.status].tone" /></td><td>{{ ad.updatedAt }}</td><td><div class="inline-actions"><button class="link-button" @click="router.push(`/ads/${ad.id}`)">详情</button><button class="link-button" @click="router.push(`/ads/${ad.id}/edit`)">编辑</button><button class="link-button" @click="toggle(ad)">{{ ad.status === 1 ? '下架' : ad.status === 2 ? '上架' : '重置预算' }}</button><button class="link-button danger" @click="remove(ad)">删除</button></div></td></tr></tbody></table></div><div class="pagination"><span>共 {{ page.total }} 条，第 {{ page.pageNum }} / {{ page.pages || 1 }} 页</span><button :disabled="page.pageNum <= 1" @click="load(page.pageNum - 1)">‹</button><button v-for="n in page.pages" v-show="Math.abs(n - page.pageNum) < 3" :key="n" :class="{ active: n === page.pageNum }" @click="load(n)">{{ n }}</button><button :disabled="page.pageNum >= page.pages" @click="load(page.pageNum + 1)">›</button></div></PageState></section>
</template>
