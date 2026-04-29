<script setup>
import { computed } from 'vue'

const props = defineProps({
  stats: {
    type: Object,
    default: () => ({
      totalRules: 0,
      activeRules: 0,
      totalOrders: 0,
      totalProducts: 0
    })
  }
})

const activeRate = computed(() => {
  if (props.stats.totalRules === 0) return 0
  return Math.round((props.stats.activeRules / props.stats.totalRules) * 100)
})
</script>

<template>
  <header class="h-16 bg-white border-b border-neutral-200 flex items-center justify-between px-6 flex-shrink-0">
    <div class="flex items-center gap-6">
      <div>
        <h1 class="text-lg font-semibold text-neutral-800">促销规则调试台</h1>
        <p class="text-xs text-neutral-500 mt-0.5">实时调试促销规则，模拟订单计算</p>
      </div>
    </div>

    <div class="flex items-center gap-4">
      <div class="flex items-center gap-6">
        <div class="flex items-center gap-2">
          <div class="w-2 h-2 rounded-full bg-primary-500"></div>
          <span class="text-xs text-neutral-500">规则总数</span>
          <span class="text-sm font-semibold text-neutral-800">{{ stats.totalRules }}</span>
        </div>
        
        <div class="w-px h-6 bg-neutral-200"></div>

        <div class="flex items-center gap-2">
          <div class="w-2 h-2 rounded-full bg-success-500"></div>
          <span class="text-xs text-neutral-500">启用规则</span>
          <span class="text-sm font-semibold text-neutral-800">{{ stats.activeRules }}</span>
          <span class="text-xs text-neutral-400">({{ activeRate }}%)</span>
        </div>

        <div class="w-px h-6 bg-neutral-200"></div>

        <div class="flex items-center gap-2">
          <div class="w-2 h-2 rounded-full bg-warning-500"></div>
          <span class="text-xs text-neutral-500">待处理订单</span>
          <span class="text-sm font-semibold text-neutral-800">{{ stats.totalOrders }}</span>
        </div>

        <div class="w-px h-6 bg-neutral-200"></div>

        <div class="flex items-center gap-2">
          <div class="w-2 h-2 rounded-full bg-primary-500"></div>
          <span class="text-xs text-neutral-500">商品数</span>
          <span class="text-sm font-semibold text-neutral-800">{{ stats.totalProducts }}</span>
        </div>
      </div>

      <div class="flex items-center gap-2 ml-4">
        <button class="flex items-center gap-2 px-3 py-1.5 text-sm text-neutral-600 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors">
          <span>🔄</span>
          <span>刷新</span>
        </button>
        <button class="flex items-center gap-2 px-3 py-1.5 text-sm text-white bg-primary-500 rounded-lg hover:bg-primary-600 transition-colors shadow-sm">
          <span>📊</span>
          <span>导出</span>
        </button>
      </div>
    </div>
  </header>
</template>
