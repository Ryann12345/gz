<script setup>
import { ref, reactive, computed, watch } from 'vue'
import SideNav from './components/SideNav.vue'
import Header from './components/Header.vue'
import RuleEditor from './components/RuleEditor.vue'
import PreviewPanel from './components/PreviewPanel.vue'
import { productsData, ordersData, defaultRules } from './data/index.js'
import { calculatePromotion } from './utils/ruleEngine.js'

const activeNav = ref('promotion')
const products = reactive(productsData)
const orders = reactive(ordersData)
const rules = reactive([...defaultRules])
const selectedOrder = ref(orders[0])
const simulationResult = ref(null)
const isSimulating = ref(false)

const stats = computed(() => ({
  totalRules: rules.length,
  activeRules: rules.filter(r => r.enabled).length,
  totalOrders: orders.length,
  totalProducts: products.length
}))

function runSimulation() {
  isSimulating.value = true
  
  setTimeout(() => {
    const result = calculatePromotion(selectedOrder.value, rules, products)
    simulationResult.value = result
    isSimulating.value = false
  }, 300)
}

function updateRules(newRules) {
  rules.splice(0, rules.length, ...newRules)
}

watch(selectedOrder, () => {
  simulationResult.value = null
}, { deep: true })
</script>

<template>
  <div class="flex h-screen bg-neutral-50">
    <SideNav :active-nav="activeNav" @update:active-nav="activeNav = $event" />
    
    <div class="flex-1 flex flex-col overflow-hidden">
      <Header :stats="stats" />
      
      <main class="flex-1 flex overflow-hidden">
        <div class="flex-1 flex flex-col overflow-hidden border-r border-neutral-200">
          <RuleEditor 
            :rules="rules" 
            :products="products"
            @update:rules="updateRules"
            @run-simulation="runSimulation"
          />
        </div>
        
        <div class="w-[480px] flex flex-col overflow-hidden bg-white">
          <PreviewPanel 
            :order="selectedOrder"
            :orders="orders"
            :products="products"
            :simulation-result="simulationResult"
            :is-simulating="isSimulating"
            @update:order="selectedOrder = $event"
            @run-simulation="runSimulation"
          />
        </div>
      </main>
    </div>
  </div>
</template>
