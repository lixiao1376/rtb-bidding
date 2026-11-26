<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import * as echarts from 'echarts/core'
import { LineChart } from 'echarts/charts'
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { ECharts } from 'echarts/core'
import { dashboardMetrics, exposureTrend, requestTrend, topAds } from '../mocks/demo'

const chartEl = ref<HTMLDivElement>()
echarts.use([LineChart, GridComponent, LegendComponent, TooltipComponent, CanvasRenderer])

let chart: ECharts | undefined
const resize = () => chart?.resize()

onMounted(() => {
  if (!chartEl.value) return
  chart = echarts.init(chartEl.value)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { top: 2, right: 8, data: ['竞价请求', '广告返回'] },
    grid: { left: 42, right: 18, top: 42, bottom: 30 },
    xAxis: { type: 'category', boundaryGap: false, data: Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`), axisLabel: { fontSize: 10, color: '#868f9d' }, axisLine: { lineStyle: { color: '#e6e8ee' } } },
    yAxis: { type: 'value', axisLabel: { fontSize: 10, color: '#868f9d' }, splitLine: { lineStyle: { color: '#eff1f5' } } },
    series: [
      { name: '竞价请求', type: 'line', smooth: true, symbol: 'none', data: requestTrend, lineStyle: { color: '#3e63dd', width: 2 }, areaStyle: { color: '#3e63dd12' } },
      { name: '广告返回', type: 'line', smooth: true, symbol: 'none', data: exposureTrend, lineStyle: { color: '#24a46d', width: 2 } },
    ],
  })
  window.addEventListener('resize', resize)
})
onBeforeUnmount(() => { window.removeEventListener('resize', resize); chart?.dispose() })
</script>

<template>
  <div class="page-header"><div><h1>数据总览</h1><p>查看实时竞价、曝光、消耗和系统运行趋势</p></div><div class="header-actions"><span class="demo-badge">演示数据</span><button class="btn">最近 24 小时</button></div></div>
  <div class="alert warn">本页数据暂为原型演示数据，第二阶段补充统计接口后切换为真实数据。</div>
  <section class="metric-grid"><div v-for="item in dashboardMetrics" :key="item.label" class="card metric-card"><div class="metric-label">{{ item.label }}</div><div class="metric-value num">{{ item.value }}</div><div class="metric-foot">{{ item.foot }}</div></div></section>
  <section class="dashboard-grid">
    <div class="card"><div class="card-header"><h3>请求与广告返回趋势</h3><span class="small muted">按小时聚合</span></div><div class="card-body"><div ref="chartEl" class="chart"></div></div></div>
    <div class="card"><div class="card-header"><h3>消耗 Top 5 广告</h3><span class="small muted">最近 24 小时</span></div><div class="card-body top-list"><div v-for="item in topAds" :key="item[0]" class="top-row"><span>{{ item[0] }}</span><span class="bar"><i :style="{ width: `${item[1]}%` }"></i></span><b class="num">{{ item[2] }}</b></div></div></div>
  </section>
</template>
