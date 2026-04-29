<script setup>
import { ref, reactive, computed, provide } from 'vue'
import SideNav from './components/SideNav.vue'
import Header from './components/Header.vue'
import DashboardPage from './pages/DashboardPage.vue'
import PromotionPage from './pages/PromotionPage.vue'
import OrderPage from './pages/OrderPage.vue'
import ProductPage from './pages/ProductPage.vue'
import { productsData, ordersData, defaultRules } from './data/index.js'

const activeNav = ref('promotion')
const products = reactive(productsData)
const orders = reactive(ordersData)
const rules = reactive([...defaultRules])

const stats = computed(() => ({
  totalRules: rules.length,
  activeRules: rules.filter(r => r.enabled).length,
  totalOrders: orders.length,
  totalProducts: products.length
}))

function getPageComponent() {
  switch (activeNav.value) {
    case 'dashboard':
      return DashboardPage
    case 'promotion':
      return PromotionPage
    case 'order':
      return OrderPage
    case 'product':
      return ProductPage
    default:
      return PromotionPage
  }
}

const currentPage = computed(getPageComponent)

provide('stats', stats)
provide('products', products)
provide('orders', orders)
provide('rules', rules)
</script>

<template>
  <div class="flex h-screen bg-slate-50">
    <SideNav :active-nav="activeNav" @update:active-nav="activeNav = $event" />
    
    <div class="flex-1 flex flex-col overflow-hidden">
      <Header :stats="stats" :active-nav="activeNav" />
      
      <main class="flex-1 overflow-hidden">
        <component 
          :is="currentPage" 
          :stats="stats"
          :products="products"
          :orders="orders"
          :rules="rules"
        />
      </main>
    </div>
  </div>
</template>
