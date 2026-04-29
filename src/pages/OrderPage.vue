<script setup>
import { ref, computed } from 'vue';
import { Search, Filter, MoreHorizontal, Eye } from 'lucide-vue-next';

const props = defineProps({
  orders: {
    type: Array,
    default: () => []
  },
  products: {
    type: Array,
    default: () => []
  }
});

const searchQuery = ref('');
const statusFilter = ref('all');

const filteredOrders = computed(() => {
  return props.orders.filter(order => {
    const matchSearch = !searchQuery.value || 
      order.orderNo.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      order.customer.name.toLowerCase().includes(searchQuery.value.toLowerCase());
    return matchSearch;
  });
});

function getStatusColor(status) {
  const map = {
    'pending': 'bg-orange-100 text-orange-700',
    'paid': 'bg-blue-100 text-blue-700',
    'shipped': 'bg-purple-100 text-purple-700',
    'completed': 'bg-green-100 text-green-700',
    'cancelled': 'bg-red-100 text-red-700'
  };
  return map[status] || 'bg-gray-100 text-gray-700';
}

function getStatusText(status) {
  const map = {
    'pending': '待支付',
    'paid': '已支付',
    'shipped': '已发货',
    'completed': '已完成',
    'cancelled': '已取消'
  };
  return map[status] || status;
}

function getMemberLevelColor(level) {
  const colorMap = {
    '普通': 'bg-gray-100 text-gray-600',
    'VIP1': 'bg-blue-100 text-blue-600',
    'VIP2': 'bg-orange-100 text-orange-600',
    'VIP3': 'bg-red-100 text-red-600'
  };
  return colorMap[level] || 'bg-gray-100 text-gray-600';
}

function formatCurrency(amount) {
  return '¥' + amount.toLocaleString();
}

function getOrderItemsSummary(items) {
  const names = items.map(i => i.name.split(' ')[0]);
  if (names.length > 2) {
    return names.slice(0, 2).join('、') + '...';
  }
  return names.join('、');
}
</script>

<template>
  <div class="h-full bg-slate-50 overflow-hidden flex flex-col">
    <div class="p-6 border-b border-slate-200 bg-white">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-xl font-semibold text-slate-800">订单管理</h1>
          <p class="text-sm text-slate-500 mt-1">管理和查看所有测试订单</p>
        </div>
        <div class="flex items-center gap-3">
          <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索订单号或客户名"
              class="pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
            />
          </div>
          <button class="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50">
            <Filter class="w-4 h-4" />
            <span>筛选</span>
          </button>
        </div>
      </div>
    </div>

    <div class="flex-1 overflow-auto p-6">
      <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-slate-50 border-b border-slate-200">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  订单信息
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  客户
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  商品
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  金额
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  状态
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  下单时间
                </th>
                <th class="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              <tr
                v-for="order in filteredOrders"
                :key="order.id"
                class="hover:bg-slate-50 transition-colors"
              >
                <td class="px-6 py-4">
                  <div>
                    <p class="text-sm font-medium text-slate-800">{{ order.orderNo }}</p>
                    <p class="text-xs text-slate-500 mt-0.5">{{ order.id }}</p>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center gap-2">
                    <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-medium">
                      {{ order.customer.name.charAt(0) }}
                    </div>
                    <div>
                      <p class="text-sm font-medium text-slate-800">{{ order.customer.name }}</p>
                      <div class="flex items-center gap-2 mt-0.5">
                        <span :class="['px-1.5 py-0.5 rounded text-xs font-medium', getMemberLevelColor(order.customer.level)]">
                          {{ order.customer.level }}
                        </span>
                        <span class="text-xs text-slate-400">{{ order.customer.points }} 积分</span>
                      </div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div>
                    <p class="text-sm text-slate-800">{{ order.items.length }} 件商品</p>
                    <p class="text-xs text-slate-500 mt-0.5">
                      {{ getOrderItemsSummary(order.items) }}
                    </p>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div>
                    <p class="text-sm font-medium text-slate-800">{{ formatCurrency(order.subtotal) }}</p>
                    <p class="text-xs text-slate-500 mt-0.5">
                      运费 {{ order.shipping > 0 ? formatCurrency(order.shipping) : '免运费' }}
                    </p>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span :class="['px-2.5 py-1 rounded-full text-xs font-medium', getStatusColor(order.status)]">
                    {{ getStatusText(order.status) }}
                  </span>
                </td>
                <td class="px-6 py-4 text-sm text-slate-500">
                  {{ order.createTime }}
                </td>
                <td class="px-6 py-4 text-right">
                  <button class="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                    <Eye class="w-4 h-4" />
                  </button>
                  <button class="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                    <MoreHorizontal class="w-4 h-4" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <p class="text-sm text-slate-500">
            共 <span class="font-medium text-slate-700">{{ filteredOrders.length }}</span> 条订单
          </p>
          <div class="flex items-center gap-2">
            <button class="px-3 py-1.5 text-sm text-slate-500 bg-white border border-slate-300 rounded-md hover:bg-slate-50">
              上一页
            </button>
            <button class="px-3 py-1.5 text-sm text-white bg-blue-600 rounded-md">
              1
            </button>
            <button class="px-3 py-1.5 text-sm text-slate-500 bg-white border border-slate-300 rounded-md hover:bg-slate-50">
              下一页
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
