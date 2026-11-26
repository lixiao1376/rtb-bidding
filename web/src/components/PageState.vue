<script setup lang="ts">
defineProps<{ loading?: boolean; error?: string; empty?: boolean; emptyText?: string }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <div v-if="loading" class="page-state"><span class="loader"></span><b>正在加载</b><p>正在从服务端读取数据…</p></div>
  <div v-else-if="error" class="page-state error"><span class="state-icon">!</span><b>加载失败</b><p>{{ error }}</p><button class="btn" @click="$emit('retry')">重新加载</button></div>
  <div v-else-if="empty" class="page-state"><span class="state-icon">○</span><b>{{ emptyText || '暂无数据' }}</b><p>调整筛选条件后再试试。</p></div>
  <slot v-else />
</template>
