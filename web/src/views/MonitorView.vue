<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { getAllLag, getConsumerStatus, getHealth, pauseConsumers, resumeConsumers } from '../api/monitor'
import { errorMessage } from '../api/http'
import PageState from '../components/PageState.vue'
import StatusPill from '../components/StatusPill.vue'
import type { ConsumerStatus, HealthResponse, KafkaLagRow } from '../types/api'

const loading=ref(true); const refreshing=ref(false); const error=ref(''); const actionError=ref(''); const health=ref<HealthResponse>(); const status=ref<ConsumerStatus>(); const rows=ref<KafkaLagRow[]>([]); const auto=ref(false); const updated=ref('—'); let timer:number|undefined
const totalLag=computed(()=>rows.value.reduce((sum,row)=>sum+row.lag,0))
const services=computed(()=>[
  {name:'Spring Boot',key:'app',state:health.value?.status||'DOWN',desc:'竞价与管理 API'},
  {name:'MySQL',key:'db',state:health.value?.components?.db?.status||'UNKNOWN',desc:'广告与投放数据'},
  {name:'Redis',key:'redis',state:health.value?.components?.redis?.status||'UNKNOWN',desc:'实时预算余额'},
  {name:'Kafka',key:'kafka',state:rows.value.length?'UP':'UNKNOWN',desc:'竞价事件旁路'},
])
async function load(initial=false){ if(initial)loading.value=true;else refreshing.value=true; error.value=''; try{ const [h,s,l]=await Promise.all([getHealth(),getConsumerStatus(),getAllLag()]);health.value=h;status.value=s;rows.value=l;updated.value=new Date().toLocaleTimeString('zh-CN',{hour12:false}) }catch(e){error.value=errorMessage(e)}finally{loading.value=false;refreshing.value=false} }
async function pause(){if(!window.confirm('确认暂停全部 Kafka 消费者？暂停期间消息 Lag 会持续增长。'))return;actionError.value='';try{await pauseConsumers();await load()}catch(e){actionError.value=errorMessage(e)}}
async function resume(){actionError.value='';try{await resumeConsumers();await load()}catch(e){actionError.value=errorMessage(e)}}
function toggleAuto(){auto.value=!auto.value;if(timer)window.clearInterval(timer);timer=auto.value?window.setInterval(()=>load(),3000):undefined}
onMounted(()=>load(true));onBeforeUnmount(()=>{if(timer)window.clearInterval(timer)})
</script>

<template>
  <div class="page-header"><div><h1>系统监控</h1><p>观察应用依赖状态、Kafka 消费位点与消息积压</p></div><div class="header-actions"><button class="btn" :disabled="refreshing" @click="load()">{{refreshing?'刷新中…':'刷新数据'}}</button><button class="btn" :class="{primary:auto}" @click="toggleAuto">{{auto?'关闭自动刷新':'3 秒自动刷新'}}</button></div></div>
  <div v-if="actionError" class="alert">{{actionError}}</div>
  <PageState :loading="loading" :error="error" @retry="load(true)">
    <section class="service-grid"><div v-for="service in services" :key="service.key" class="card service-card"><div><h4>{{service.name}}</h4><p>{{service.desc}}</p></div><StatusPill :label="service.state" :tone="service.state==='UP'?'green':service.state==='UNKNOWN'?'amber':'red'"/></div></section>
    <section class="card"><div class="card-header"><div><h3>Kafka 消费组</h3><span class="small muted">真实读取 broker 已提交位点与最新位点</span></div><div class="header-actions"><div class="monitor-summary"><span>总 Lag <b class="num">{{totalLag.toLocaleString()}}</b></span><span>更新于 {{updated}}</span></div><button v-if="!status?.paused" class="btn danger" @click="pause">暂停全部消费者</button><button v-else class="btn primary" @click="resume">恢复全部消费者</button></div></div><div class="card-body"><div class="alert" :class="status?.paused?'warn':'info'">消费者状态：{{status?.paused?'已暂停，生产端仍会继续写入事件。':status?.running?'运行中':'监听容器未运行'}} · 监听器数量 {{status?.listenerCount??0}}</div><div class="table-wrap"><table class="data-table"><thead><tr><th>消费组</th><th>Topic</th><th>Partition</th><th>已提交 Offset</th><th>最新 Offset</th><th>Lag</th><th>状态</th></tr></thead><tbody><tr v-for="row in rows" :key="`${row.group}-${row.partition}`"><td class="mono">{{row.group}}</td><td class="mono">{{row.topic}}</td><td>{{row.partition}}</td><td class="num">{{row.committed.toLocaleString()}}</td><td class="num">{{row.end.toLocaleString()}}</td><td class="num"><b>{{row.lag.toLocaleString()}}</b></td><td><StatusPill :label="status?.paused?'已暂停':row.lag>10000?'积压':'运行中'" :tone="status?.paused?'amber':row.lag>10000?'red':'green'"/></td></tr></tbody></table></div></div></section>
  </PageState>
</template>
