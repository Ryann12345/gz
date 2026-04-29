<script setup>import { computed } from 'vue';
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Package } from 'lucide-vue-next';
const props = defineProps({
 stats: {
 type: Object,
 default: () => ({})
 }
});
const metrics = computed(() => [
 {
 id: 1,
 name: '今日订单数',
 value: '128',
 change: '+12.5%',
 trend: 'up',
 icon: ShoppingCart,
 color: 'blue'
 },
 {
 id: 2,
 name: '今日销售额',
 value: '¥89,520',
 change: '+8.2%',
 trend: 'up',
 icon: DollarSign,
 color: 'green'
 },
 {
 id: 3,
 name: '平均客单价',
 value: '¥699',
 change: '-2.1%',
 trend: 'down',
 icon: Users,
 color: 'orange'
 },
 {
 id: 4,
 name: '活跃规则数',
 value: props.stats.activeRules || '0',
 change: '+1',
 trend: 'up',
 icon: Package,
 color: 'blue'
 }
]);
const recentOrders = [
 {
 id: 'ORDER-2024001',
 customer: '张三',
 amount: 11397,
 status: '已完成',
 time: '10:30:00'
 },
 {
 id: 'ORDER-2024002',
 customer: '李四',
 amount: 9019,
 status: '处理中',
 time: '11:15:00'
 },
 {
 id: 'ORDER-2024003',
 customer: '王五',
 amount: 8298,
 status: '已完成',
 time: '14:00:00'
 }
];
function getStatusColor(status) {
 const map = {
 '已完成': 'bg-green-100 text-green-700',
 '处理中': 'bg-blue-100 text-blue-700',
 '待支付': 'bg-orange-100 text-orange-700',
 '已取消': 'bg-red-100 text-red-700'
 };
 return map[status] || 'bg-gray-100 text-gray-700';
}
function formatCurrency(amount) {
 return '¥' + amount.toLocaleString();
}
</script>

<template>
  <div class="h-full bg-slate-50 overflow-y-auto">
    <div class="p-6 space-y-6">
      <div>
        <h1 class="text-xl font-semibold text-slate-800">数据概览</h1>
        <p class="text-sm text-slate-500 mt-1">实时监控平台核心指标和业务数据</p>
      </div>

      <div class="grid grid-cols-4 gap-5">
        <div
          v-for="metric in metrics"
          :key="metric.id"
          class="bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
        >
          <div class="flex items-start justify-between">
            <div>
              <p class="text-sm text-slate-500">{{ metric.name }}</p>
              <p class="text-2xl font-bold text-slate-800 mt-1">{{ metric.value }}</p>
            </div>
            <div :class="[
              'w-10 h-10 rounded-lg flex items-center justify-center',
              metric.color === 'blue' ? 'bg-blue-100' :
              metric.color === 'green' ? 'bg-green-100' :
              metric.color === 'orange' ? 'bg-orange-100' :
              'bg-slate-100'
            ]">
              <component 
                :is="metric.icon" 
                :class="[
                  'w-5 h-5',
                  metric.color === 'blue' ? 'text-blue-600' :
                  metric.color === 'green' ? 'text-green-600' :
                  metric.color === 'orange' ? 'text-orange-600' :
                  'text-slate-600'
                ]"
              />
            </div>
          </div>
          <div class="flex items-center gap-1 mt-3">
            <component 
              :is="metric.trend === 'up' ? TrendingUp : TrendingDown"
              :class="[
                'w-3.5 h-3.5',
                metric.trend === 'up' ? 'text-green-500' : 'text-red-500'
              ]"
            />
            <span :class="[
              'text-xs font-medium',
              metric.trend === 'up' ? 'text-green-600' : 'text-red-600'
            ]">
              {{ metric.change }}
            </span>
            <span class="text-xs text-slate-400">较昨日</span>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-3 gap-5">
        <div class="col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm">
          <div class="p-5 border-b border-slate-200">
            <h2 class="text-base font-semibold text-slate-800">销售趋势</h2>
          </div>
          <div class="p-5 h-64 flex items-center justify-center">
            <div class="text-center text-slate-400">
              <svg class="w-16 h-16 mx-auto mb-2 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p class="text-sm">图表区域</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl border border-slate-200 shadow-sm">
          <div class="p-5 border-b border-slate-200 flex items-center justify-between">
            <h2 class="text-base font-semibold text-slate-800">最近订单</h2>
            <button class="text-xs text-blue-600 hover:text-blue-700">查看全部</button>
          </div>
          <div class="divide-y divide-slate-100">
            <div
              v-for="order in recentOrders"
              :key="order.id"
              class="p-4 hover:bg-slate-50 transition-colors"
            >
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-slate-800">{{ order.customer }}</p>
                  <p class="text-xs text-slate-500 mt-0.5">{{ order.id }}</p>
                </div>
                <div class="text-right">
                  <p class="text-sm font-medium text-slate-800">{{ formatCurrency(order.amount) }}</p>
                  <span :class="['px-2 py-0.5 rounded-full text-xs font-medium', getStatusColor(order.status)]">
                    {{ order.status }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div class="p-5 border-b border-slate-200">
          <h2 class="text-base font-semibold text-slate-800">促销效果统计</h2>
        </div>
        <div class="grid grid-cols-4 divide-x divide-slate-200">
          <div class="p-6 text-center">
            <p class="text-3xl font-bold text-blue-600">{{ stats.totalRules || 0 }}</p>
            <p class="text-sm text-slate-500 mt-1">总规则数</p>
          </div>
          <div class="p-6 text-center">
            <p class="text-3xl font-bold text-green-600">{{ stats.activeRules || 0 }}</p>
            <p class="text-sm text-slate-500 mt-1">启用规则</p>
          </div>
          <div class="p-6 text-center">
            <p class="text-3xl font-bold text-orange-600">{{ stats.totalOrders || 0 }}</p>
            <p class="text-sm text-slate-500 mt-1">测试订单</p>
          </div>
          <div class="p-6 text-center">
            <p class="text-3xl font-bold text-slate-600">{{ stats.totalProducts || 0 }}</p>
            <p class="text-sm text-slate-500 mt-1">商品数量</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
