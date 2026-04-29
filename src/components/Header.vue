<script setup>
import { computed } from 'vue';
import { RefreshCw, Download } from 'lucide-vue-next';
const props = defineProps({
 stats: {
 type: Object,
 default: () => ({
 totalRules: 0,
 activeRules: 0,
 totalOrders: 0,
 totalProducts: 0
 })
 },
 activeNav: {
 type: String,
 default: 'promotion'
 }
});
const activeRate = computed(() => {
 if (props.stats.totalRules === 0)
 return 0;
 return Math.round((props.stats.activeRules / props.stats.totalRules) * 100);
});
const pageTitle = computed(() => {
 const titles = {
 dashboard: '数据概览',
 promotion: '促销规则',
 coupon: '优惠券管理',
 member: '会员权益',
 order: '订单管理',
 product: '商品管理',
 report: '数据报表'
 };
 return titles[props.activeNav] || '促销规则调试台';
});
const pageSubtitle = computed(() => {
 const subtitles = {
 dashboard: '实时监控平台核心指标和业务数据',
 promotion: '实时调试促销规则，模拟订单计算',
 coupon: '管理优惠券发放和使用规则',
 member: '管理会员等级和权益配置',
 order: '管理和查看所有测试订单',
 product: '管理和查看所有商品信息',
 report: '查看详细的数据分析报表'
 };
 return subtitles[props.activeNav] || '';
});
</script>

<template>
  <header class="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0">
    <div class="flex items-center gap-6">
      <div>
        <h1 class="text-lg font-semibold text-slate-800">{{ pageTitle }}</h1>
        <p class="text-xs text-slate-500 mt-0.5">{{ pageSubtitle }}</p>
      </div>
    </div>

    <div class="flex items-center gap-4">
      <div v-if="activeNav === 'promotion'" class="flex items-center gap-6">
        <div class="flex items-center gap-2">
          <div class="w-2 h-2 rounded-full bg-blue-500"></div>
          <span class="text-xs text-slate-500">规则总数</span>
          <span class="text-sm font-semibold text-slate-800">{{ stats.totalRules }}</span>
        </div>
        
        <div class="w-px h-6 bg-slate-200"></div>

        <div class="flex items-center gap-2">
          <div class="w-2 h-2 rounded-full bg-green-500"></div>
          <span class="text-xs text-slate-500">启用规则</span>
          <span class="text-sm font-semibold text-slate-800">{{ stats.activeRules }}</span>
          <span class="text-xs text-slate-400">({{ activeRate }}%)</span>
        </div>

        <div class="w-px h-6 bg-slate-200"></div>

        <div class="flex items-center gap-2">
          <div class="w-2 h-2 rounded-full bg-orange-500"></div>
          <span class="text-xs text-slate-500">测试订单</span>
          <span class="text-sm font-semibold text-slate-800">{{ stats.totalOrders }}</span>
        </div>

        <div class="w-px h-6 bg-slate-200"></div>

        <div class="flex items-center gap-2">
          <div class="w-2 h-2 rounded-full bg-blue-500"></div>
          <span class="text-xs text-slate-500">商品数</span>
          <span class="text-sm font-semibold text-slate-800">{{ stats.totalProducts }}</span>
        </div>
      </div>

      <div class="flex items-center gap-2 ml-4">
        <button class="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
          <RefreshCw class="w-4 h-4" />
          <span>刷新</span>
        </button>
        <button class="flex items-center gap-2 px-3 py-1.5 text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors shadow-sm">
          <Download class="w-4 h-4" />
          <span>导出</span>
        </button>
      </div>
    </div>
  </header>
</template>
