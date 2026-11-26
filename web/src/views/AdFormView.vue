<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import { createAd, getAd, updateAd } from '../api/ads'
import { errorMessage } from '../api/http'
import { DIMENSION_META, toAdPayload } from '../utils/mappers'
import type { AdUpsertRequest } from '../types/api'

const route = useRoute(); const router = useRouter()
const editId = computed(() => route.params.id ? Number(route.params.id) : undefined)
const loading = ref(Boolean(editId.value)); const saving = ref(false); const error = ref(''); const dirty = ref(false)
const errors = reactive<Record<string, string>>({})
const form = reactive<AdUpsertRequest>({ advertiserId: undefined, title:'', creativeUrl:'', categoryCode:'travel', bid:'', dailyBudget:'', status:1, targets:[{ dimType:1, dimValue:'' }] })
const categories = ['news','game','edu','finance','ecom','travel','auto','health','mobile']

async function init() {
  if (!editId.value) return
  try {
    const detail = await getAd(editId.value)
    Object.assign(form, { advertiserId:detail.ad.advertiserId, title:detail.ad.title, creativeUrl:detail.ad.creativeUrl, categoryCode:detail.ad.categoryCode, bid:String(detail.ad.bid), dailyBudget:String(detail.ad.dailyBudget), status:detail.ad.status === 2 ? 2 : 1, targets:detail.targets.map(t => ({...t})) })
  } catch (e) { error.value = errorMessage(e) }
  finally { loading.value = false; dirty.value = false }
}

function validate() {
  Object.keys(errors).forEach(k => delete errors[k])
  if (!form.advertiserId || form.advertiserId < 1) errors.advertiserId = '请输入正整数广告主 ID'
  if (!form.title.trim()) errors.title = '请输入广告标题'
  if (!form.creativeUrl.trim()) errors.creativeUrl = '请输入素材 URL'
  if (!form.categoryCode.trim()) errors.categoryCode = '请输入行业类目'
  if (!/^\d+(\.\d{1,4})?$/.test(form.bid) || Number(form.bid) <= 0) errors.bid = '请输入大于 0 且最多 4 位小数的金额'
  if (!/^\d+(\.\d{1,2})?$/.test(form.dailyBudget) || Number(form.dailyBudget) < 1) errors.dailyBudget = '日预算不小于 1 元，最多 2 位小数'
  if (!form.targets.length || form.targets.some(t => !t.dimValue.trim())) errors.targets = '至少配置一条完整定向条件'
  const keys = form.targets.map(t => `${t.dimType}|${t.dimValue.trim().toLowerCase()}`)
  if (new Set(keys).size !== keys.length) errors.targets = '定向条件不能重复'
  return !Object.keys(errors).length
}

async function submit() {
  if (!validate()) return
  saving.value = true; error.value = ''
  try {
    const payload = toAdPayload(form)
    if (editId.value) { await updateAd(editId.value, payload); dirty.value = false; await router.push(`/ads/${editId.value}`) }
    else { const id = await createAd(payload); dirty.value = false; await router.push(`/ads/${id}`) }
  } catch (e) { error.value = errorMessage(e) }
  finally { saving.value = false }
}

function addTarget() { form.targets.push({ dimType:2, dimValue:'' }); dirty.value = true }
function removeTarget(index:number) { if (form.targets.length > 1) form.targets.splice(index,1); dirty.value = true }
onMounted(init)
onBeforeRouteLeave(() => !dirty.value || window.confirm('当前广告尚未保存，确认离开吗？'))
</script>

<template>
  <div class="page-header"><div><h1>{{ editId ? '编辑广告' : '新建广告' }}</h1><p>配置广告创意、出价、日预算和投放定向</p></div></div>
  <div v-if="error" class="alert">{{ error }}</div>
  <div v-if="loading" class="card"><div class="page-state"><span class="loader"></span><b>正在加载广告</b></div></div>
  <form v-else class="card form-card" @input="dirty=true" @submit.prevent="submit">
    <section class="form-section"><h3>基础信息</h3><div class="form-grid">
      <div class="field"><label>广告主 ID <em>*</em></label><input v-model.number="form.advertiserId" :disabled="Boolean(editId)" class="input" type="number" min="1" /><span v-if="errors.advertiserId" class="field-error">{{ errors.advertiserId }}</span></div>
      <div class="field"><label>行业类目 <em>*</em></label><select v-model="form.categoryCode" class="select"><option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option></select><span v-if="errors.categoryCode" class="field-error">{{ errors.categoryCode }}</span></div>
      <div class="field span-2"><label>广告标题 <em>*</em></label><input v-model="form.title" class="input" maxlength="128" placeholder="请输入广告标题" /><span v-if="errors.title" class="field-error">{{ errors.title }}</span></div>
      <div class="field span-2"><label>素材 URL <em>*</em></label><input v-model="form.creativeUrl" class="input" maxlength="255" placeholder="https://..." /><span v-if="errors.creativeUrl" class="field-error">{{ errors.creativeUrl }}</span></div>
      <div class="field"><label>单次出价 <em>*</em></label><input v-model="form.bid" class="input" inputmode="decimal" placeholder="0.0000" /><span v-if="errors.bid" class="field-error">{{ errors.bid }}</span></div>
      <div class="field"><label>日预算 <em>*</em></label><input v-model="form.dailyBudget" class="input" inputmode="decimal" placeholder="0.00" /><span v-if="errors.dailyBudget" class="field-error">{{ errors.dailyBudget }}</span></div>
      <div class="field"><label>投放状态</label><select v-model="form.status" class="select"><option :value="1">在投</option><option :value="2">暂停</option></select></div>
    </div></section>
    <section class="form-section"><div class="page-header" style="margin-bottom:14px"><div><h3 style="margin:0">定向条件</h3><p>新建广告至少需要一条定向条件</p></div><button type="button" class="btn" @click="addTarget">＋ 添加条件</button></div><div v-for="(target,index) in form.targets" :key="index" class="target-row"><select v-model="target.dimType" class="select"><option v-for="(label,id) in DIMENSION_META" :key="id" :value="Number(id)">{{ label }}</option></select><input v-model="target.dimValue" class="input" placeholder="填写定向值" /><button type="button" class="btn danger" :disabled="form.targets.length<=1" @click="removeTarget(index)">删除</button></div><span v-if="errors.targets" class="field-error">{{ errors.targets }}</span></section>
    <footer class="form-footer"><button type="button" class="btn" @click="router.back()">取消</button><button class="btn primary" :disabled="saving">{{ saving ? '保存中…' : '保存广告' }}</button></footer>
  </form>
</template>
