<script setup>
import { LayoutDashboard, Gift, Ticket, Crown, ListTodo, Package, BarChart3, Settings, BookOpen, Bell } from 'lucide-vue-next'

const props = defineProps({
  activeNav: {
    type: String,
    default: 'promotion'
  }
})

const emit = defineEmits(['update:activeNav'])

const navItems = [
  {
    id: 'dashboard',
    name: '数据概览',
    icon: LayoutDashboard
  },
  {
    id: 'promotion',
    name: '促销规则',
    icon: Gift
  },
  {
    id: 'coupon',
    name: '优惠券',
    icon: Ticket
  },
  {
    id: 'member',
    name: '会员权益',
    icon: Crown
  },
  {
    id: 'order',
    name: '订单管理',
    icon: ListTodo
  },
  {
    id: 'product',
    name: '商品管理',
    icon: Package
  },
  {
    id: 'report',
    name: '数据报表',
    icon: BarChart3
  }
]

const systemItems = [
  {
    id: 'templates',
    name: '规则模板',
    icon: Settings
  },
  {
    id: 'docs',
    name: '使用文档',
    icon: BookOpen
  }
]

function handleNavClick(item) {
  emit('update:activeNav', item.id)
}
</script>

<template>
  <aside class="w-56 bg-slate-800 flex flex-col flex-shrink-0">
    <div class="h-16 flex items-center px-5 border-b border-slate-700">
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <Gift class="w-4 h-4 text-white" />
        </div>
        <div>
          <div class="text-white font-semibold text-sm">促销规则调试台</div>
          <div class="text-slate-400 text-xs">Promotion Debugger</div>
        </div>
      </div>
    </div>

    <nav class="flex-1 py-4 overflow-y-auto">
      <div class="px-4 mb-2">
        <div class="text-slate-500 text-xs font-medium uppercase tracking-wider mb-3">
          功能模块
        </div>
      </div>
      
      <div class="space-y-0.5 px-3">
        <button
          v-for="item in navItems"
          :key="item.id"
          @click="handleNavClick(item)"
          :class="[
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all duration-150 group',
            activeNav === item.id
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
          ]"
        >
          <component 
            :is="item.icon" 
            :class="[
              'w-4 h-4 flex-shrink-0',
              activeNav === item.id ? 'text-white' : 'text-slate-400 group-hover:text-slate-300'
            ]"
          />
          <span class="font-medium">{{ item.name }}</span>
          <div
            v-if="activeNav === item.id"
            class="ml-auto w-1 h-1 rounded-full bg-white"
          ></div>
        </button>
      </div>

      <div class="px-4 mt-8 mb-2">
        <div class="text-slate-500 text-xs font-medium uppercase tracking-wider mb-3">
          系统设置
        </div>
      </div>

      <div class="space-y-0.5 px-3">
        <button
          v-for="item in systemItems"
          :key="item.id"
          class="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all duration-150 group"
        >
          <component :is="item.icon" class="w-4 h-4 flex-shrink-0 text-slate-400 group-hover:text-slate-300" />
          <span class="font-medium">{{ item.name }}</span>
        </button>
      </div>
    </nav>

    <div class="p-4 border-t border-slate-700">
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center text-white text-sm font-medium">
          运
        </div>
        <div class="flex-1 min-w-0">
          <div class="text-white text-sm font-medium truncate">运营人员</div>
          <div class="text-slate-400 text-xs truncate">运营组</div>
        </div>
        <button class="text-slate-400 hover:text-white transition-colors relative">
          <Bell class="w-4 h-4" />
          <span class="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
      </div>
    </div>
  </aside>
</template>
