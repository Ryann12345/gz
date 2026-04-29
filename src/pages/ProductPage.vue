<script setup>
import { ref, computed } from 'vue';
import { Search, Filter, Package, AlertTriangle, CheckCircle, Plus } from 'lucide-vue-next';

const props = defineProps({
  products: {
    type: Array,
    default: () => []
  }
});

const searchQuery = ref('');
const categoryFilter = ref('all');

const filteredProducts = computed(() => {
  return props.products.filter(product => {
    const matchSearch = !searchQuery.value || 
      product.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      product.brand.toLowerCase().includes(searchQuery.value.toLowerCase());
    const matchCategory = categoryFilter.value === 'all' || product.category === categoryFilter.value;
    return matchSearch && matchCategory;
  });
});

function getStockStatus(stock) {
  if (stock <= 0) {
    return { text: '缺货', color: 'bg-red-100 text-red-700', icon: AlertTriangle };
  }
  else if (stock < 10) {
    return { text: '库存紧张', color: 'bg-orange-100 text-orange-700', icon: AlertTriangle };
  }
  else {
    return { text: '库存充足', color: 'bg-green-100 text-green-700', icon: CheckCircle };
  }
}

function getStatusBadge(status) {
  const map = {
    'active': { text: '在售', color: 'bg-green-100 text-green-700' },
    'out_of_stock': { text: '缺货', color: 'bg-red-100 text-red-700' },
    'inactive': { text: '下架', color: 'bg-gray-100 text-gray-700' }
  };
  return map[status] || { text: status, color: 'bg-gray-100 text-gray-700' };
}

function calculateStockPercentage(stock, total) {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, (stock / total) * 100));
}

const categories = [
  { value: 'all', label: '全部分类' },
  { value: '手机', label: '手机' },
  { value: '笔记本', label: '笔记本' },
  { value: '平板', label: '平板' },
  { value: '耳机', label: '耳机' }
];
</script>

<template>
  <div class="h-full bg-slate-50 overflow-hidden flex flex-col">
    <div class="p-6 border-b border-slate-200 bg-white">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-xl font-semibold text-slate-800">商品管理</h1>
          <p class="text-sm text-slate-500 mt-1">管理和查看所有商品信息</p>
        </div>
        <div class="flex items-center gap-3">
          <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索商品名称、SKU 或品牌"
              class="pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
            />
          </div>
          <select
            v-model="categoryFilter"
            class="px-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option v-for="cat in categories" :key="cat.value" :value="cat.value">
              {{ cat.label }}
            </option>
          </select>
          <button class="flex items-center gap-2 px-4 py-2 text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600">
            <Plus class="w-4 h-4" />
            <span>添加商品</span>
          </button>
        </div>
      </div>
    </div>

    <div class="flex-1 overflow-auto p-6">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <div
          v-for="product in filteredProducts"
          :key="product.id"
          class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
        >
          <div class="relative">
            <div class="h-40 bg-slate-100 flex items-center justify-center">
              <Package class="w-16 h-16 text-slate-300" />
            </div>
            <div class="absolute top-3 left-3 flex items-center gap-2">
              <span :class="['px-2 py-0.5 rounded text-xs font-medium', getStatusBadge(product.status).color]">
                {{ getStatusBadge(product.status).text }}
              </span>
            </div>
          </div>

          <div class="p-4">
            <div class="flex items-start justify-between">
              <div class="flex-1 min-w-0">
                <h3 class="text-sm font-medium text-slate-800 truncate">{{ product.name }}</h3>
                <p class="text-xs text-slate-500 mt-0.5">{{ product.sku }}</p>
              </div>
            </div>

            <div class="flex items-center gap-2 mt-2 flex-wrap">
              <span class="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">
                {{ product.brand }}
              </span>
              <span class="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">
                {{ product.category }}
              </span>
              <span
                v-for="tag in product.tags"
                :key="tag"
                class="px-1.5 py-0.5 bg-orange-100 text-orange-700 rounded text-xs"
              >
                {{ tag }}
              </span>
            </div>

            <div class="mt-4 pt-4 border-t border-slate-100">
              <div class="flex items-center justify-between">
                <div>
                  <span class="text-lg font-bold text-slate-800">¥{{ product.price.toLocaleString() }}</span>
                  <span v-if="product.originalPrice > product.price" class="text-xs text-slate-400 line-through ml-1">
                    ¥{{ product.originalPrice.toLocaleString() }}
                  </span>
                </div>
              </div>

              <div class="flex items-center justify-between mt-3">
                <div class="flex items-center gap-1.5">
                  <component
                    :is="getStockStatus(product.availableStock).icon"
                    :class="[
                      'w-3.5 h-3.5',
                      product.availableStock <= 0 ? 'text-red-500' :
                      product.availableStock < 10 ? 'text-orange-500' : 'text-green-500'
                    ]"
                  />
                  <span :class="['text-xs',
                    product.availableStock <= 0 ? 'text-red-600' :
                    product.availableStock < 10 ? 'text-orange-600' : 'text-green-600'
                  ]">
                    可用库存: {{ product.availableStock }}
                  </span>
                </div>
                <span class="text-xs text-slate-400">
                  总库存: {{ product.stock }}
                </span>
              </div>

              <div class="mt-2">
                <div class="flex justify-between text-xs text-slate-500 mb-1">
                  <span>库存进度</span>
                  <span>{{ product.availableStock }} / {{ product.stock }}</span>
                </div>
                <div class="w-full bg-slate-200 rounded-full h-1.5">
                  <div
                    :class="[
                      'h-1.5 rounded-full transition-all',
                      product.availableStock <= 0 ? 'bg-red-500' :
                      product.availableStock < 10 ? 'bg-orange-500' : 'bg-green-500'
                    ]"
                    :style="{ width: calculateStockPercentage(product.availableStock, product.stock) + '%' }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          v-if="filteredProducts.length === 0"
          class="col-span-full py-12 text-center"
        >
          <Package class="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p class="text-sm text-slate-500">未找到匹配的商品</p>
        </div>
      </div>
    </div>
  </div>
</template>
