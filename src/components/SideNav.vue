<script setup>
import { ref } from 'vue'

const props = defineProps({
  activeNav: {
    type: String,
    default: 'promotion'
  }
})

const emit = defineEmits(['update:activeNav'])

const navItems = ref([
  {
    id: 'dashboard',
    name: '数据概览',
    icon: '📊',
    active: false
  },
  {
    id: 'promotion',
    name: '促销规则',
    icon: '🎁',
    active: true
  },
  {
    id: 'coupon',
    name: '优惠券',
    icon: '🎫',
    active: false
  },
  {
    id: 'member',
    name: '会员权益',
    icon: '👑',
    active: false
  },
  {
    id: 'order',
    name: '订单管理',
    icon: '📋',
    active: false
  },
  {
    id: 'product',
    name: '商品管理',
    icon: '📦',
    active: false
  },
  {
    id: 'report',
    name: '数据报表',
    icon: '📈',
    active: false
  }
])

function handleNavClick(item) {
  emit('update:activeNav', item.id)
}
</script>

<template>
  <aside class="w-56 bg-neutral-800 flex flex-col flex-shrink-0">
    <div class="h-16 flex items-center px-5 border-b border-neutral-700">
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
          PR
        </div>
        <div>
          <div class="text-white font-semibold text-sm">促销规则调试台</div>
          <div class="text-neutral-400 text-xs">Promotion Debugger</div>
        </div>
      </div>
    </div>

    <nav class="flex-1 py-4 overflow-y-auto">
      <div class="px-4 mb-2">
        <div class="text-neutral-500 text-xs font-medium uppercase tracking-wider mb-3">
          功能模块
        </div>
      </div>
      
      <div class="space-y-1 px-3">
        <button
          v-for="item in navItems"
          :key="item.id"
          @click="handleNavClick(item)"
          :class="[
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200',
            activeNav === item.id
              ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-700'
          ]"
        >
          <span class="text-lg">{{ item.icon }}</span>
          <span class="font-medium">{{ item.name }}</span>
          <span
            v-if="activeNav === item.id"
            class="ml-auto w-1.5 h-1.5 rounded-full bg-white"
          ></span>
        </button>
      </div>

      <div class="px-4 mt-8 mb-2">
        <div class="text-neutral-500 text-xs font-medium uppercase tracking-wider mb-3">
          系统设置
        </div>
      </div>

      <div class="space-y-1 px-3">
        <button class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-neutral-400 hover:text-white hover:bg-neutral-700 transition-all duration-200">
          <span class="text-lg">⚙️</span>
          <span class="font-medium">规则模板</span>
        </button>
        <button class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-neutral-400 hover:text-white hover:bg-neutral-700 transition-all duration-200">
          <span class="text-lg">📖</span>
          <span class="font-medium">使用文档</span>
        </button>
      </div>
    </nav>

    <div class="p-4 border-t border-neutral-700">
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
          OP
        </div>
        <div class="flex-1 min-w-0">
          <div class="text-white text-sm font-medium truncate">运营人员</div>
          <div class="text-neutral-400 text-xs truncate">运营组</div>
        </div>
        <button class="text-neutral-400 hover:text-white transition-colors">
          <span class="text-lg">🔔</span>
        </button>
      </div>
    </div>
  </aside>
</template>
