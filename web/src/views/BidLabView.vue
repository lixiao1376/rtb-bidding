<script setup lang="ts">
import { reactive, ref } from 'vue'
import { runBid } from '../api/bid'
import { errorMessage } from '../api/http'
import StatusPill from '../components/StatusPill.vue'
import { formatMoney } from '../utils/mappers'
import type { BidRequest, BidRunResult } from '../types/api'

type BidForm = { slotCode:string; region:string; age:string; ageBucket:string; gender:string; interests:string; categoryCode:string }
const presets: Record<string, { label:string; form:BidForm }> = {
  normal: { label:'正常命中', form:{ slotCode:'slot-01', region:'310000', age:'20', ageBucket:'', gender:'1', interests:'数码科技', categoryCode:'game' } },
  fallback: { label:'无候选走兜底', form:{ slotCode:'slot-01', region:'650000', age:'46', ageBucket:'46-50', gender:'2', interests:'母婴', categoryCode:'baby' } },
  broad: { label:'宽松匹配', form:{ slotCode:'slot-01', region:'110000', age:'', ageBucket:'', gender:'', interests:'', categoryCode:'' } },
}
const activePreset=ref('normal'); const form=reactive<BidForm>({...presets.normal.form}); const loading=ref(false); const error=ref(''); const output=ref<BidRunResult>()
function applyPreset(key:string){ activePreset.value=key; Object.assign(form,presets[key].form); output.value=undefined; error.value='' }
async function submit(){
  if(!form.slotCode.trim()||!form.region.trim()){error.value='slotCode 和 region 为必填项';return}
  const payload:BidRequest={slotCode:form.slotCode.trim(),region:form.region.trim()}
  if(form.age!=='') payload.age=Number(form.age)
  if(form.ageBucket.trim()) payload.ageBucket=form.ageBucket.trim()
  if(form.gender!=='') payload.gender=Number(form.gender)
  if(form.interests.trim()) payload.interests=form.interests.trim()
  if(form.categoryCode.trim()) payload.categoryCode=form.categoryCode.trim()
  loading.value=true; error.value=''
  try{output.value=await runBid(payload)}catch(e){output.value=undefined;error.value=errorMessage(e)}finally{loading.value=false}
}
</script>

<template>
  <div class="page-header"><div><h1>竞价实验室</h1><p>构造一次真实流量请求，观察候选检索、预算扣减和二价结果</p></div><span class="status-pill blue"><i></i>POST /bid · 超时 3s</span></div>
  <div class="lab-grid">
    <section class="card"><div class="card-header"><h3>请求参数</h3><span class="small muted">真实调用后端</span></div><div class="card-body"><div class="preset-row"><button v-for="(preset,key) in presets" :key="key" class="preset" :class="{active:activePreset===key}" @click="applyPreset(key)">{{preset.label}}</button></div><form class="lab-form" @submit.prevent="submit"><div class="field"><label>广告位编码 slotCode <em>*</em></label><input v-model="form.slotCode" class="input" /></div><div class="field"><label>地域 region <em>*</em></label><input v-model="form.region" class="input" /></div><div class="two-fields"><div class="field"><label>年龄 age</label><input v-model="form.age" class="input" type="number" min="0" max="120" /></div><div class="field"><label>年龄段 ageBucket</label><input v-model="form.ageBucket" class="input" placeholder="如 25-30" /></div></div><div class="field"><label>性别 gender</label><select v-model="form.gender" class="select"><option value="">不限制</option><option value="0">未知</option><option value="1">男</option><option value="2">女</option></select></div><div class="field"><label>兴趣 interests</label><input v-model="form.interests" class="input" placeholder="逗号分隔" /><span class="hint">当前后端接收入参，但尚未参与候选 SQL 筛选。</span></div><div class="field"><label>类目 categoryCode</label><input v-model="form.categoryCode" class="input" /></div><button class="btn primary" style="width:100%;height:38px" :disabled="loading">{{loading?'请求中…':'⚡ 发起竞价'}}</button></form></div></section>
    <section class="card"><div class="card-header"><h3>竞价结果</h3><span v-if="output" class="small muted">wallMs {{output.wallMs ?? '—'}} ms</span><span v-else class="small muted">等待请求</span></div><div class="card-body">
      <div v-if="error" class="page-state error"><span class="state-icon">!</span><b>竞价请求失败</b><p>{{error}}</p></div>
      <div v-else-if="!output" class="page-state" style="min-height:540px"><span class="state-icon">⚗</span><b>填写左侧参数并发起竞价</b><p>结果将展示后端真实返回的请求 ID、胜出广告、候选集和成交价。</p></div>
      <template v-else><div class="result-hero"><div><div class="small muted">胜出广告</div><h2 style="margin:5px 0 6px">{{output.result.winner?.title||'未返回广告'}}</h2><div class="inline-actions"><StatusPill :label="output.result.fallback?'兜底广告':'正常胜出'" :tone="output.result.fallback?'amber':'green'"/><span class="mono small">ID {{output.result.winner?.adId??'—'}}</span></div></div><div class="result-price"><span class="small muted">实际成交价</span><strong class="num">{{output.result.payPrice==null?'不计费':`¥${formatMoney(output.result.payPrice,4)}`}}</strong><span class="small muted">{{output.result.priceMode===1?'二价计费':'兜底模式'}}</span></div></div>
        <div class="description-grid"><div class="description-item"><div class="key">请求 ID</div><div class="value mono">{{output.result.requestId}}</div></div><div class="description-item"><div class="key">候选 / 匹配数量</div><div class="value">{{output.result.candidateCnt}} / {{output.result.matchCnt}}</div></div></div>
        <div class="flow"><div class="flow-step"><b>01 参数校验</b>Bean Validation</div><div class="flow-step"><b>02 候选检索</b>MySQL 定向过滤</div><div class="flow-step"><b>03 预算与二价</b>Redis Lua 扣减</div><div class="flow-step"><b>04 事件旁路</b>Kafka 异步发布</div></div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>候选广告</th><th>广告主</th><th>类目</th><th>出价</th><th>结果</th></tr></thead><tbody><tr v-for="ad in output.result.topCandidates" :key="ad.adId" :class="{winner:ad.adId===output.result.winner?.adId}"><td><div class="cell-title">{{ad.title}}</div><div class="cell-sub mono">ID {{ad.adId}}</div></td><td>{{ad.advertiserId}}</td><td>{{ad.categoryCode}}</td><td class="num">¥{{formatMoney(ad.bid,4)}}</td><td><StatusPill v-if="ad.adId===output.result.winner?.adId" label="胜出" tone="blue"/><span v-else class="muted small">候选</span></td></tr></tbody></table></div>
      </template>
    </div></section>
  </div>
</template>
