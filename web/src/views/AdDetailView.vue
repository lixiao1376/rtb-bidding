<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getAd } from '../api/ads'
import { errorMessage } from '../api/http'
import PageState from '../components/PageState.vue'
import StatusPill from '../components/StatusPill.vue'
import { DIMENSION_META, formatMoney, STATUS_META } from '../utils/mappers'
import type { AdDetail } from '../types/api'

const route=useRoute(); const router=useRouter(); const loading=ref(true); const error=ref(''); const detail=ref<AdDetail>()
async function load(){ loading.value=true; error.value=''; try{ detail.value=await getAd(Number(route.params.id)) }catch(e){error.value=errorMessage(e)}finally{loading.value=false} }
onMounted(load)
</script>

<template>
  <div class="page-header"><div><h1>广告详情</h1><p>查看广告配置、定向条件和运行信息</p></div><div class="header-actions"><button class="btn" @click="router.push('/ads')">返回列表</button><button v-if="detail" class="btn primary" @click="router.push(`/ads/${detail.ad.id}/edit`)">编辑广告</button></div></div>
  <PageState :loading="loading" :error="error" :empty="!detail" @retry="load">
    <div v-if="detail" class="detail-grid"><div class="stack"><section class="card"><div class="card-header"><h3>基础信息</h3><StatusPill :label="STATUS_META[detail.ad.status].label" :tone="STATUS_META[detail.ad.status].tone" /></div><div class="card-body description-grid"><div class="description-item"><div class="key">广告 ID</div><div class="value mono">{{ detail.ad.id }}</div></div><div class="description-item"><div class="key">广告主 ID</div><div class="value">{{ detail.ad.advertiserId }}</div></div><div class="description-item"><div class="key">广告标题</div><div class="value">{{ detail.ad.title }}</div></div><div class="description-item"><div class="key">行业类目</div><div class="value">{{ detail.ad.categoryCode }}</div></div><div class="description-item"><div class="key">单次出价</div><div class="value num">¥{{ formatMoney(detail.ad.bid,4) }}</div></div><div class="description-item"><div class="key">日预算</div><div class="value num">¥{{ formatMoney(detail.ad.dailyBudget) }}</div></div><div class="description-item span-2"><div class="key">素材 URL</div><div class="value mono">{{ detail.ad.creativeUrl }}</div></div></div></section><section class="card"><div class="card-header"><h3>定向条件</h3><span class="small muted">{{ detail.targets.length }} 条</span></div><div class="card-body target-tags"><span v-for="target in detail.targets" :key="`${target.dimType}-${target.dimValue}`" class="target-tag">{{ DIMENSION_META[target.dimType] || `维度 ${target.dimType}` }}<b>{{ target.dimValue }}</b></span></div></section></div><aside class="stack"><section class="card"><div class="card-header"><h3>预算</h3><span class="demo-badge">第二阶段</span></div><div class="card-body"><div class="placeholder-panel"><b>余额接口尚未接入</b><p>当前仅能展示 MySQL 中的日预算；Redis 实时余额与重置功能将在第二阶段补充。</p></div></div></section><section class="card"><div class="card-header"><h3>运行信息</h3></div><div class="card-body description-grid"><div class="description-item span-2"><div class="key">创建时间</div><div class="value">{{ detail.ad.createdAt }}</div></div><div class="description-item span-2"><div class="key">更新时间</div><div class="value">{{ detail.ad.updatedAt }}</div></div></div></section></aside></div>
  </PageState>
</template>
