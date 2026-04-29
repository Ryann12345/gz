<script setup>
import { ref, computed } from 'vue';
import { Play, Loader2, BarChart3, Target, Package, FileText, AlertTriangle, CheckCircle, XCircle } from 'lucide-vue-next';

const props = defineProps({
  order: {
    type: Object,
    required: true
  },
  orders: {
    type: Array,
    default: () => []
  },
  products: {
    type: Array,
    default: () => []
  },
  simulationResult: {
    type: Object,
    default: null
  },
  isSimulating: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:order', 'runSimulation']);

const activeTab = ref('result');

const tabs = [
  { id: 'result', name: '计算结果', icon: BarChart3 },
  { id: 'rules', name: '规则明细', icon: Target },
  { id: 'stock', name: '库存变化', icon: Package },
  { id: 'log', name: '执行日志', icon: FileText }
];

const hasErrors = computed(() => {
  return props.simulationResult && props.simulationResult.errors.length > 0;
});

function getMemberLevelColor(level) {
  const colorMap = {
    '普通': 'bg-slate-100 text-slate-600',
    'VIP1': 'bg-blue-50 text-blue-600',
    'VIP2': 'bg-orange-50 text-orange-600',
    'VIP3': 'bg-red-50 text-red-600'
  };
  return colorMap[level] || 'bg-slate-100 text-slate-600';
}

function getStatusColor(status) {
  const map = {
    'pending': 'bg-orange-100 text-orange-700',
    'paid': 'bg-blue-100 text-blue-700',
    'shipped': 'bg-purple-100 text-purple-700',
    'completed': 'bg-green-100 text-green-700',
    'cancelled': 'bg-red-100 text-red-700'
  };
  return map[status] || 'bg-slate-100 text-slate-700';
}

function formatCurrency(amount) {
  return '¥' + amount.toFixed(2);
}

function calculateStockPercentage(stock, total) {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, (stock / total) * 100));
}
</script>

<template>
  <div class="flex flex-col h-full">
    <div class="p-4 border-b border-slate-200 bg-white">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-base font-semibold text-slate-800">模拟预览</h2>
        <button
          @click="emit('runSimulation')"
          :disabled="isSimulating"
          :class="[
            'flex items-center gap-1.5 px-4 py-1.5 text-sm rounded-lg transition-colors shadow-sm',
            isSimulating
              ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
              : 'bg-green-500 text-white hover:bg-green-600'
          ]"
        >
          <Loader2 v-if="isSimulating" class="w-4 h-4 animate-spin" />
          <Play v-else class="w-4 h-4" />
          <span>{{ isSimulating ? '计算中...' : '运行计算' }}</span>
        </button>
      </div>

      <div>
        <label class="block text-xs font-medium text-slate-600 mb-1.5">
          选择测试订单
        </label>
        <select
          :value="order.id"
          @change="emit('update:order', orders.find(o => o.id === $event.target.value))"
          class="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option v-for="o in orders" :key="o.id" :value="o.id">
            {{ o.orderNo }} - {{ o.customer.name }} ({{ formatCurrency(o.subtotal) }})
          </option>
        </select>
      </div>
    </div>

    <div class="p-4 border-b border-slate-200 bg-slate-50">
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-xs text-slate-500">订单编号</span>
          <span class="text-sm font-medium text-slate-800">{{ order.orderNo }}</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-xs text-slate-500">下单时间</span>
          <span class="text-sm text-slate-700">{{ order.createTime }}</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-xs text-slate-500">客户</span>
          <div class="flex items-center gap-2">
            <span class="text-sm text-slate-700">{{ order.customer.name }}</span>
            <span :class="[
              'px-2 py-0.5 rounded-full text-xs font-medium',
              getMemberLevelColor(order.customer.level)
            ]">
              {{ order.customer.level }}
            </span>
          </div>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-xs text-slate-500">会员积分</span>
          <span class="text-sm text-slate-700">{{ order.customer.points.toLocaleString() }}</span>
        </div>
      </div>

      <div class="mt-4 pt-4 border-t border-slate-200">
        <div class="text-xs font-medium text-slate-600 mb-2">订单商品</div>
        <div class="space-y-2">
          <div
            v-for="item in order.items"
            :key="item.productId"
            class="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-200"
          >
            <div class="flex items-center gap-2 min-w-0">
              <div
                class="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-xs flex-shrink-0"
              >
                <Package class="w-4 h-4 text-slate-400" />
              </div>
              <div class="min-w-0">
                <div class="text-xs font-medium text-slate-800 truncate">
                  {{ item.name }}
                </div>
                <div class="text-xs text-slate-500">
                  x{{ item.quantity }}
                </div>
              </div>
            </div>
            <div class="text-xs font-medium text-slate-800">
              {{ formatCurrency(item.subtotal) }}
            </div>
          </div>
        </div>
      </div>

      <div class="mt-4 pt-4 border-t border-slate-200">
        <div class="flex items-center justify-between">
          <span class="text-xs text-slate-500">商品小计</span>
          <span class="text-sm text-slate-700">{{ formatCurrency(order.subtotal) }}</span>
        </div>
        <div class="flex items-center justify-between mt-1.5">
          <span class="text-xs text-slate-500">运费</span>
          <span class="text-sm text-slate-700">
            {{ order.shipping > 0 ? formatCurrency(order.shipping) : '免运费' }}
          </span>
        </div>
        <div class="flex items-center justify-between mt-2 pt-2 border-t border-dashed border-slate-300">
          <span class="text-xs font-medium text-slate-700">订单原价</span>
          <span class="text-base font-semibold text-slate-800">
            {{ formatCurrency(order.subtotal + order.shipping) }}
          </span>
        </div>
      </div>
    </div>

    <div class="flex border-b border-slate-200 bg-white">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        @click="activeTab = tab.id"
        :class="[
          'flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium transition-colors border-b-2',
          activeTab === tab.id
            ? 'text-blue-600 border-blue-500 bg-blue-50'
            : 'text-slate-500 border-transparent hover:text-slate-700 hover:bg-slate-50'
        ]"
      >
        <component :is="tab.icon" class="w-3.5 h-3.5" />
        <span>{{ tab.name }}</span>
        <span
          v-if="tab.id === 'result' && hasErrors"
          class="w-1.5 h-1.5 rounded-full bg-red-500"
        ></span>
      </button>
    </div>

    <div class="flex-1 overflow-y-auto bg-white">
      <template v-if="!simulationResult && !isSimulating">
        <div class="flex flex-col items-center justify-center h-64">
          <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
            <BarChart3 class="w-8 h-8 text-slate-400" />
          </div>
          <p class="text-sm text-slate-500">点击"运行计算"开始模拟</p>
        </div>
      </template>

      <template v-else-if="isSimulating">
        <div class="flex flex-col items-center justify-center h-64">
          <Loader2 class="w-10 h-10 text-blue-500 animate-spin mb-3" />
          <p class="text-sm text-slate-500">正在计算中...</p>
        </div>
      </template>

      <template v-else-if="simulationResult">
        <template v-if="activeTab === 'result'">
          <div class="p-4 space-y-4">
            <div
              v-if="simulationResult.errors.length > 0"
              class="p-3 bg-red-50 border border-red-200 rounded-lg"
            >
              <div class="flex items-center gap-2 mb-2">
                <XCircle class="w-4 h-4 text-red-500" />
                <span class="text-sm font-medium text-red-700">计算异常</span>
              </div>
              <div class="space-y-1">
                <div
                  v-for="(error, index) in simulationResult.errors"
                  :key="index"
                  class="text-xs text-red-600"
                >
                  • {{ error.message }}
                  <div
                    v-if="error.details"
                    class="ml-4 mt-1 text-xs text-red-500"
                  >
                    <div
                      v-for="(detail, dIdx) in error.details"
                      :key="dIdx"
                    >
                      - {{ detail.name }}: 需{{ detail.requested }}件，库存{{ detail.available }}件
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div
              v-if="simulationResult.warnings.length > 0"
              class="p-3 bg-orange-50 border border-orange-200 rounded-lg"
            >
              <div class="flex items-center gap-2 mb-2">
                <AlertTriangle class="w-4 h-4 text-orange-500" />
                <span class="text-sm font-medium text-orange-700">警告信息</span>
              </div>
              <div class="space-y-1">
                <div
                  v-for="(warning, index) in simulationResult.warnings"
                  :key="index"
                  class="text-xs text-orange-600"
                >
                  • {{ warning.message }}
                </div>
              </div>
            </div>

            <div class="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200">
              <div class="text-xs font-medium text-blue-700 mb-3">计算结果概览</div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <div class="text-xs text-blue-600 mb-1">原始金额</div>
                  <div class="text-lg font-semibold text-blue-800 line-through opacity-60">
                    {{ formatCurrency(simulationResult.originalTotal) }}
                  </div>
                </div>
                <div>
                  <div class="text-xs text-green-600 mb-1">优惠金额</div>
                  <div class="text-lg font-semibold text-green-600">
                    - {{ formatCurrency(simulationResult.finalDiscount) }}
                  </div>
                </div>
              </div>
              <div class="mt-4 pt-4 border-t border-blue-200">
                <div class="flex items-center justify-between">
                  <span class="text-sm font-medium text-blue-700">实付金额</span>
                  <span class="text-2xl font-bold text-blue-700">
                    {{ formatCurrency(simulationResult.finalTotal) }}
                  </span>
                </div>
              </div>
            </div>

            <div class="space-y-2">
              <div class="text-xs font-medium text-slate-600">优惠明细</div>
              <div class="p-3 bg-slate-50 rounded-lg space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs text-slate-500">商品小计</span>
                  <span class="text-sm text-slate-700">
                    {{ formatCurrency(simulationResult.originalSubtotal) }}
                  </span>
                </div>
                <div class="flex items-center justify-between text-green-600">
                  <span class="text-xs">优惠金额</span>
                  <span class="text-sm font-medium">
                    - {{ formatCurrency(simulationResult.finalDiscount) }}
                  </span>
                </div>
                <div class="h-px bg-slate-200"></div>
                <div class="flex items-center justify-between">
                  <span class="text-xs text-slate-500">优惠后小计</span>
                  <span class="text-sm text-slate-700">
                    {{ formatCurrency(simulationResult.finalSubtotal) }}
                  </span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-xs text-slate-500">运费</span>
                  <span class="text-sm text-slate-700">
                    {{ formatCurrency(simulationResult.finalShipping) }}
                  </span>
                </div>
                <div class="h-px bg-slate-200"></div>
                <div class="flex items-center justify-between">
                  <span class="text-sm font-medium text-slate-800">实付金额</span>
                  <span class="text-base font-bold text-blue-600">
                    {{ formatCurrency(simulationResult.finalTotal) }}
                  </span>
                </div>
              </div>
            </div>

            <div class="space-y-2">
              <div class="text-xs font-medium text-slate-600">命中规则</div>
              <div
                v-if="simulationResult.hitRules.length === 0"
                class="p-4 bg-slate-50 rounded-lg text-center"
              >
                <div class="text-slate-400 text-xs">未命中任何规则</div>
              </div>
              <div v-else class="space-y-2">
                <div
                  v-for="(hit, index) in simulationResult.hitRules"
                  :key="hit.rule.id"
                  class="p-3 bg-green-50 border border-green-200 rounded-lg"
                >
                  <div class="flex items-center justify-between mb-1">
                    <div class="flex items-center gap-2">
                      <CheckCircle class="w-4 h-4 text-green-500" />
                      <span class="text-sm font-medium text-slate-800">
                        {{ hit.rule.name }}
                      </span>
                    </div>
                    <span class="text-xs font-medium text-green-600">
                      优惠 {{ formatCurrency(hit.discount) }}
                    </span>
                  </div>
                  <div class="text-xs text-slate-500 flex items-center gap-2">
                    <span class="px-1.5 py-0.5 bg-slate-100 rounded text-slate-600">
                      优先级 {{ hit.rule.priority }}
                    </span>
                    <span>{{ hit.rule.stackable ? '可叠加' : '不可叠加' }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>

        <template v-else-if="activeTab === 'rules'">
          <div class="p-4 space-y-4">
            <div class="space-y-3">
              <div class="text-xs font-medium text-slate-600">命中的规则 ({{ simulationResult.hitRules.length }})</div>
              <div
                v-for="(hit, index) in simulationResult.hitRules"
                :key="hit.rule.id"
                class="p-3 border border-green-200 bg-green-50 rounded-lg"
              >
                <div class="flex items-center gap-2 mb-2">
                  <span class="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {{ index + 1 }}
                  </span>
                  <span class="text-sm font-medium text-slate-800">{{ hit.rule.name }}</span>
                  <span class="ml-auto text-xs font-medium text-green-600">
                    {{ formatCurrency(hit.discount) }}
                  </span>
                </div>
                <div class="text-xs text-slate-500 space-y-1">
                  <div>类型: {{ hit.rule.type === 'full_discount' ? '满减' : hit.rule.type === 'discount' ? '折扣' : '其他' }}</div>
                  <div>优先级: {{ hit.rule.priority }}</div>
                  <div>叠加: {{ hit.rule.stackable ? '允许' : '不允许' }}</div>
                  <div v-if="hit.rule.exclusionRules.length > 0">
                    互斥规则: {{ hit.rule.exclusionRules.join(', ') }}
                  </div>
                </div>
              </div>
              <div
                v-if="simulationResult.hitRules.length === 0"
                class="p-4 bg-slate-50 rounded-lg text-center"
              >
                <div class="text-slate-400 text-xs">未命中任何规则</div>
              </div>
            </div>

            <div class="space-y-3">
              <div class="text-xs font-medium text-slate-600">未命中的规则 ({{ simulationResult.skippedRules.length }})</div>
              <div
                v-for="(skipped, index) in simulationResult.skippedRules"
                :key="skipped.rule.id"
                class="p-3 border border-slate-200 bg-slate-50 rounded-lg opacity-70"
              >
                <div class="flex items-center gap-2 mb-1">
                  <XCircle class="w-4 h-4 text-slate-400" />
                  <span class="text-sm text-slate-700">{{ skipped.rule.name }}</span>
                </div>
                <div class="text-xs text-slate-400">
                  原因: {{ skipped.reason }}
                </div>
              </div>
              <div
                v-if="simulationResult.skippedRules.length === 0"
                class="p-4 bg-slate-50 rounded-lg text-center"
              >
                <div class="text-slate-400 text-xs">所有规则都已命中</div>
              </div>
            </div>
          </div>
        </template>

        <template v-else-if="activeTab === 'stock'">
          <div class="p-4 space-y-4">
            <div class="p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <div class="flex items-center gap-2">
                <AlertTriangle class="w-4 h-4 text-orange-500" />
                <span class="text-xs font-medium text-orange-700">以下为模拟扣减，不会影响实际库存</span>
              </div>
            </div>

            <div class="space-y-3">
              <div
                v-for="(change, index) in simulationResult.stockChanges"
                :key="change.productId"
                class="p-3 border border-slate-200 rounded-lg"
              >
                <div class="flex items-center justify-between mb-2">
                  <span class="text-sm font-medium text-slate-800">{{ change.name }}</span>
                  <span class="text-xs text-slate-500">{{ change.sku }}</span>
                </div>
                <div class="grid grid-cols-3 gap-2 text-center">
                  <div class="p-2 bg-slate-50 rounded">
                    <div class="text-xs text-slate-500">扣减前</div>
                    <div class="text-sm font-medium text-slate-700">{{ change.beforeStock }}</div>
                  </div>
                  <div class="p-2 bg-red-50 rounded">
                    <div class="text-xs text-red-500">扣减数</div>
                    <div class="text-sm font-medium text-red-600">- {{ change.deduction }}</div>
                  </div>
                  <div class="p-2 bg-green-50 rounded">
                    <div class="text-xs text-green-500">扣减后</div>
                    <div class="text-sm font-medium text-green-600">{{ change.afterStock }}</div>
                  </div>
                </div>
                <div class="mt-2 pt-2 border-t border-slate-100">
                  <div class="text-xs text-slate-500 flex items-center justify-between">
                    <span>预留库存: {{ change.beforeReserved }} → {{ change.afterReserved }}</span>
                    <span
                      :class="[
                        'px-1.5 py-0.5 rounded text-xs font-medium',
                        change.afterStock < 10
                          ? 'bg-red-100 text-red-600'
                          : 'bg-green-100 text-green-600'
                      ]"
                    >
                      {{ change.afterStock < 10 ? '库存紧张' : '库存充足' }}
                    </span>
                  </div>
                </div>
              </div>

              <div
                v-if="simulationResult.stockChanges.length === 0"
                class="p-4 bg-slate-50 rounded-lg text-center"
              >
                <div class="text-slate-400 text-xs">无库存变化</div>
              </div>
            </div>
          </div>
        </template>

        <template v-else-if="activeTab === 'log'">
          <div class="p-4">
            <div class="p-3 bg-slate-900 rounded-lg font-mono text-xs leading-relaxed">
              <div
                v-for="(log, index) in simulationResult.logs"
                :key="index"
                :class="[
                  'py-0.5',
                  log.includes('✅') ? 'text-green-400' :
                  log.includes('❌') ? 'text-red-400' :
                  log.includes('🔒') ? 'text-yellow-400' :
                  log.includes('💰') ? 'text-blue-400' :
                  log.includes('===') ? 'text-slate-400 font-bold' :
                  'text-slate-300'
                ]"
              >
                <span class="text-slate-500 mr-2">[{{ String(index + 1).padStart(2, '0') }}]</span>
                {{ log }}
              </div>
              <div
                v-if="simulationResult.logs.length === 0"
                class="text-slate-500 text-center py-4"
              >
                无执行日志
              </div>
            </div>
          </div>
        </template>
      </template>
    </div>
  </div>
</template>
