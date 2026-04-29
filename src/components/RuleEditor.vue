<script setup>import { ref, computed, watch } from 'vue';
import { Plus, Trash2, Save, Play, ChevronDown, Tag, Percent, List, Package, X } from 'lucide-vue-next';
import {
 ruleTypes,
 discountTypes,
 logicOperators,
 conditionTypes,
 operators,
 memberLevels,
 categories,
 brands
} from '@/data/index.js';
const props = defineProps({
 rules: {
 type: Array,
 required: true
 },
 products: {
 type: Array,
 default: () => []
 }
});
const emit = defineEmits(['update:rules', 'runSimulation']);
const selectedRuleId = ref(props.rules.length > 0 ? props.rules[0].id : null);
const editingRule = ref(null);
const isCreating = ref(false);
const selectedRule = computed(() => {
 return props.rules.find(r => r.id === selectedRuleId.value) || null;
});
watch(() => props.rules, () => {
 if (selectedRuleId.value && !props.rules.find(r => r.id === selectedRuleId.value)) {
 selectedRuleId.value = props.rules.length > 0 ? props.rules[0].id : null;
 }
}, { deep: true });
watch(selectedRuleId, (newId) => {
 if (newId) {
 const rule = props.rules.find(r => r.id === newId);
 if (rule) {
 editingRule.value = JSON.parse(JSON.stringify(rule));
 isCreating.value = false;
 }
 }
 else if (!isCreating.value) {
 editingRule.value = null;
 }
}, { immediate: true });
function selectRule(rule) {
 selectedRuleId.value = rule.id;
}
function toggleRule(rule) {
 rule.enabled = !rule.enabled;
 emit('update:rules', [...props.rules]);
}
function createNewRule() {
 isCreating.value = true;
 selectedRuleId.value = null;
 editingRule.value = {
 id: `RULE-${Date.now()}`,
 name: '',
 type: 'full_discount',
 description: '',
 priority: props.rules.length + 1,
 enabled: true,
 validFrom: '2024-01-01 00:00:00',
 validTo: '2024-12-31 23:59:59',
 stackable: true,
 exclusionRules: [],
 conditions: {
 logic: 'AND',
 groups: [
 {
 id: `G-${Date.now()}`,
 logic: 'AND',
 conditions: []
 }
 ]
 },
 benefits: {
 discountType: 'fixed',
 discountValue: 0,
 tiers: [
 { threshold: 1000, discount: 100 },
 { threshold: 2000, discount: 200 }
 ],
 maxDiscount: null,
 applicableProducts: 'all'
 }
 };
}
function saveRule() {
 if (!editingRule.value)
 return;
 if (isCreating.value) {
 emit('update:rules', [...props.rules, editingRule.value]);
 selectedRuleId.value = editingRule.value.id;
 isCreating.value = false;
 }
 else {
 const index = props.rules.findIndex(r => r.id === editingRule.value.id);
 if (index !== -1) {
 const newRules = [...props.rules];
 newRules[index] = editingRule.value;
 emit('update:rules', newRules);
 }
 }
}
function deleteRule() {
 if (!selectedRule.value)
 return;
 const newRules = props.rules.filter(r => r.id !== selectedRule.value.id);
 emit('update:rules', newRules);
 selectedRuleId.value = newRules.length > 0 ? newRules[0].id : null;
 if (newRules.length === 0) {
 editingRule.value = null;
 isCreating.value = false;
 }
}
function addConditionGroup() {
 if (!editingRule.value)
 return;
 const newGroup = {
 id: `G-${Date.now()}`,
 logic: 'AND',
 conditions: []
 };
 editingRule.value.conditions.groups.push(newGroup);
}
function removeConditionGroup(groupId) {
 if (!editingRule.value)
 return;
 editingRule.value.conditions.groups = editingRule.value.conditions.groups.filter(g => g.id !== groupId);
}
function addCondition(groupId) {
 if (!editingRule.value)
 return;
 const group = editingRule.value.conditions.groups.find(g => g.id === groupId);
 if (!group)
 return;
 const newCondition = {
 id: `C-${Date.now()}`,
 type: 'order_subtotal',
 operator: 'gte',
 value: ''
 };
 group.conditions.push(newCondition);
}
function removeCondition(groupId, conditionId) {
 if (!editingRule.value)
 return;
 const group = editingRule.value.conditions.groups.find(g => g.id === groupId);
 if (!group)
 return;
 group.conditions = group.conditions.filter(c => c.id !== conditionId);
}
function getConditionOptions(type) {
 switch (type) {
 case 'customer_level':
 return memberLevels;
 case 'has_category':
 return categories;
 case 'has_brand':
 return brands;
 case 'has_product':
 return props.products.map(p => ({ value: p.id, label: p.name }));
 default:
 return [];
 }
}
function getRuleTypeLabel(type) {
 const rt = ruleTypes.find(r => r.value === type);
 return rt ? rt.label : type;
}
function getRuleTypeIcon(type) {
 switch (type) {
 case 'full_discount':
 return Tag;
 case 'discount':
 return Percent;
 case 'bundle_discount':
 return Package;
 default:
 return Tag;
 }
}
function formatDiscount(benefits) {
 if (!benefits)
 return '';
 switch (benefits.discountType) {
 case 'fixed':
 return `减 ¥${benefits.discountValue}`;
 case 'percentage':
 return `${(1 - benefits.discountValue) * 10} 折`;
 case 'tiered':
 return benefits.tiers ? `阶梯满减 (${benefits.tiers.length} 档)` : '阶梯满减';
 default:
 return '';
 }
}
</script>

<template>
  <div class="flex h-full">
    <div class="w-80 border-r border-slate-200 bg-white flex flex-col">
      <div class="p-4 border-b border-slate-200">
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-base font-semibold text-slate-800">规则列表</h2>
          <button
            @click="createNewRule"
            class="flex items-center gap-1.5 px-3 py-1.5 text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus class="w-4 h-4" />
            <span>新建</span>
          </button>
        </div>
        <div class="text-xs text-slate-500">
          共 {{ rules.length }} 条规则，{{ rules.filter(r => r.enabled).length }} 条启用
        </div>
      </div>

      <div class="flex-1 overflow-y-auto p-3 space-y-2">
        <div
          v-for="rule in rules"
          :key="rule.id"
          @click="selectRule(rule)"
          :class="[
            'p-3 rounded-lg border cursor-pointer transition-all duration-200',
            selectedRuleId === rule.id
              ? 'border-blue-500 bg-blue-50 shadow-sm'
              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
          ]"
        >
          <div class="flex items-start justify-between mb-2">
            <div class="flex items-center gap-2 min-w-0">
              <div :class="[
                'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                rule.enabled ? 'bg-blue-100' : 'bg-slate-100'
              ]">
                <component 
                  :is="getRuleTypeIcon(rule.type)" 
                  :class="[
                    'w-4 h-4',
                    rule.enabled ? 'text-blue-600' : 'text-slate-400'
                  ]"
                />
              </div>
              <div class="min-w-0">
                <span class="text-sm font-medium text-slate-800 block truncate">
                  {{ rule.name }}
                </span>
                <span class="text-xs text-slate-500">
                  {{ getRuleTypeLabel(rule.type) }}
                </span>
              </div>
            </div>
            <button
              @click.stop="toggleRule(rule)"
              :class="[
                'w-9 h-5 rounded-full transition-colors relative flex-shrink-0',
                rule.enabled ? 'bg-blue-500' : 'bg-slate-300'
              ]"
            >
              <span
                :class="[
                  'absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200',
                  rule.enabled ? 'left-4' : 'left-0.5'
                ]"
              ></span>
            </button>
          </div>
          
          <div class="flex items-center gap-2 text-xs text-slate-500">
            <span>{{ formatDiscount(rule.benefits) }}</span>
          </div>
          
          <div class="flex items-center gap-3 mt-2 text-xs text-slate-400">
            <span>优先级: {{ rule.priority }}</span>
            <span>{{ rule.stackable ? '可叠加' : '不可叠加' }}</span>
          </div>
        </div>

        <div
          v-if="isCreating && !selectedRuleId"
          class="p-3 rounded-lg border-2 border-dashed border-blue-400 bg-blue-50"
        >
          <div class="text-sm font-medium text-blue-600 flex items-center gap-2">
            <Plus class="w-4 h-4" />
            <span>新建规则</span>
          </div>
        </div>

        <div
          v-if="rules.length === 0 && !isCreating"
          class="p-6 text-center"
        >
          <Package class="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p class="text-sm text-slate-500">暂无规则</p>
          <button
            @click="createNewRule"
            class="mt-3 text-sm text-blue-600 hover:text-blue-700"
          >
            点击创建新规则
          </button>
        </div>
      </div>
    </div>

    <div class="flex-1 flex flex-col bg-slate-50 overflow-hidden">
      <template v-if="editingRule">
        <div class="p-4 border-b border-slate-200 bg-white flex items-center justify-between">
          <div>
            <h2 class="text-base font-semibold text-slate-800">
              {{ isCreating ? '新建规则' : '编辑规则' }}
            </h2>
            <p class="text-xs text-slate-500 mt-0.5">
              {{ isCreating ? '配置新的促销规则' : `规则 ID: ${editingRule.id}` }}
            </p>
          </div>
          <div class="flex items-center gap-2">
            <button
              v-if="!isCreating"
              @click="deleteRule"
              class="flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
            >
              <Trash2 class="w-4 h-4" />
              <span>删除</span>
            </button>
            <button
              @click="saveRule"
              class="flex items-center gap-1.5 px-4 py-1.5 text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors shadow-sm"
            >
              <Save class="w-4 h-4" />
              <span>保存</span>
            </button>
            <button
              @click="emit('runSimulation')"
              class="flex items-center gap-1.5 px-4 py-1.5 text-sm text-white bg-green-500 rounded-lg hover:bg-green-600 transition-colors shadow-sm"
            >
              <Play class="w-4 h-4" />
              <span>运行测试</span>
            </button>
          </div>
        </div>

        <div class="flex-1 overflow-y-auto p-6 space-y-6">
          <div class="bg-white rounded-xl border border-slate-200 p-5">
            <h3 class="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <span class="w-6 h-6 bg-blue-100 rounded flex items-center justify-center text-blue-600 text-xs font-bold">1</span>
              基本信息
            </h3>
            
            <div class="grid grid-cols-2 gap-4">
              <div class="col-span-2">
                <label class="block text-xs font-medium text-slate-600 mb-1.5">
                  规则名称 <span class="text-red-500">*</span>
                </label>
                <input
                  v-model="editingRule.name"
                  type="text"
                  class="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="输入规则名称，如：新人首单立减"
                />
              </div>
              
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">
                  规则类型
                </label>
                <select
                  v-model="editingRule.type"
                  class="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="full_discount">满减</option>
                  <option value="discount">折扣</option>
                  <option value="bundle_discount">套装优惠</option>
                </select>
              </div>
              
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">
                  优先级 <span class="text-slate-400">(数字越小优先级越高)</span>
                </label>
                <input
                  v-model.number="editingRule.priority"
                  type="number"
                  min="1"
                  class="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div class="col-span-2">
                <label class="block text-xs font-medium text-slate-600 mb-1.5">
                  规则描述
                </label>
                <textarea
                  v-model="editingRule.description"
                  rows="2"
                  class="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  placeholder="输入规则描述，帮助其他运营人员理解..."
                ></textarea>
              </div>
              
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">
                  生效时间
                </label>
                <input
                  v-model="editingRule.validFrom"
                  type="text"
                  class="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">
                  失效时间
                </label>
                <input
                  v-model="editingRule.validTo"
                  type="text"
                  class="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div class="col-span-2 flex items-center gap-6">
                <label class="flex items-center gap-2 cursor-pointer">
                  <input
                    v-model="editingRule.enabled"
                    type="checkbox"
                    class="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                  />
                  <span class="text-sm text-slate-700">启用规则</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                  <input
                    v-model="editingRule.stackable"
                    type="checkbox"
                    class="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                  />
                  <span class="text-sm text-slate-700">可与其他规则叠加</span>
                </label>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-slate-200 p-5">
            <h3 class="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <span class="w-6 h-6 bg-blue-100 rounded flex items-center justify-center text-blue-600 text-xs font-bold">2</span>
              触发条件
            </h3>

            <div class="mb-4">
              <label class="block text-xs font-medium text-slate-600 mb-2">
                条件组逻辑
              </label>
              <div class="flex items-center gap-3">
                <span class="text-xs text-slate-500">满足</span>
                <select
                  v-model="editingRule.conditions.logic"
                  class="px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="AND">全部条件组 (AND)</option>
                  <option value="OR">任一条件组 (OR)</option>
                </select>
                <span class="text-xs text-slate-500">以下所有条件组</span>
              </div>
            </div>

            <div class="space-y-4">
              <div
                v-for="(group, groupIndex) in editingRule.conditions.groups"
                :key="group.id"
                class="p-4 bg-slate-50 rounded-lg border border-slate-200"
              >
                <div class="flex items-center justify-between mb-3">
                  <div class="flex items-center gap-2">
                    <span class="text-xs font-medium text-slate-600">
                      条件组 {{ groupIndex + 1 }}
                    </span>
                    <select
                      v-model="group.logic"
                      class="px-2 py-1 text-xs border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="AND">全部满足 (AND)</option>
                      <option value="OR">任一满足 (OR)</option>
                    </select>
                  </div>
                  <button
                    v-if="editingRule.conditions.groups.length > 1"
                    @click="removeConditionGroup(group.id)"
                    class="text-xs text-red-500 hover:text-red-600 flex items-center gap-1"
                  >
                    <X class="w-3 h-3" />
                    删除组
                  </button>
                </div>

                <div class="space-y-2">
                  <div
                    v-for="(condition, condIndex) in group.conditions"
                    :key="condition.id"
                    class="flex items-center gap-2"
                  >
                    <span v-if="condIndex > 0" class="text-xs text-slate-400 font-medium">
                      {{ group.logic === 'AND' ? '且' : '或' }}
                    </span>
                    <span v-else class="w-6"></span>
                    <select
                      v-model="condition.type"
                      class="px-2 py-1.5 text-xs border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 w-32"
                    >
                      <option v-for="ct in conditionTypes" :key="ct.value" :value="ct.value">
                        {{ ct.label }}
                      </option>
                    </select>
                    <select
                      v-model="condition.operator"
                      class="px-2 py-1.5 text-xs border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 w-24"
                    >
                      <option v-for="op in operators" :key="op.value" :value="op.value">
                        {{ op.label }}
                      </option>
                    </select>
                    
                    <template v-if="getConditionOptions(condition.type).length > 0">
                      <select
                        v-model="condition.value"
                        class="px-2 py-1.5 text-xs border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1"
                      >
                        <option value="">请选择</option>
                        <option
                          v-for="opt in getConditionOptions(condition.type)"
                          :key="opt.value"
                          :value="opt.value"
                        >
                          {{ opt.label }}
                        </option>
                      </select>
                    </template>
                    
                    <template v-else-if="condition.type === 'customer_is_member'">
                      <select
                        v-model="condition.value"
                        class="px-2 py-1.5 text-xs border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 w-24"
                      >
                        <option :value="true">是</option>
                        <option :value="false">否</option>
                      </select>
                    </template>
                    
                    <template v-else>
                      <input
                        v-model="condition.value"
                        type="number"
                        class="px-2 py-1.5 text-xs border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 w-28"
                        placeholder="值"
                      />
                    </template>
                    
                    <button
                      @click="removeCondition(group.id, condition.id)"
                      class="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                    >
                      <X class="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div
                    v-if="group.conditions.length === 0"
                    class="text-center py-3 text-xs text-slate-400"
                  >
                    暂无条件，点击下方按钮添加
                  </div>
                </div>

                <button
                  @click="addCondition(group.id)"
                  class="mt-3 text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <Plus class="w-3 h-3" />
                  <span>添加条件</span>
                </button>
              </div>

              <button
                @click="addConditionGroup"
                class="w-full py-2.5 border-2 border-dashed border-slate-300 rounded-lg text-xs text-slate-500 hover:border-blue-400 hover:text-blue-600 transition-colors flex items-center justify-center gap-1.5"
              >
                <Plus class="w-4 h-4" />
                <span>添加条件组</span>
              </button>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-slate-200 p-5">
            <h3 class="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <span class="w-6 h-6 bg-blue-100 rounded flex items-center justify-center text-blue-600 text-xs font-bold">3</span>
              优惠配置
            </h3>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">
                  优惠类型
                </label>
                <select
                  v-model="editingRule.benefits.discountType"
                  class="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="fixed">固定金额</option>
                  <option value="percentage">百分比折扣</option>
                  <option value="tiered">阶梯满减</option>
                </select>
              </div>

              <template v-if="editingRule.benefits.discountType === 'fixed'">
                <div>
                  <label class="block text-xs font-medium text-slate-600 mb-1.5">
                    优惠金额 (元)
                  </label>
                  <input
                    v-model.number="editingRule.benefits.discountValue"
                    type="number"
                    min="0"
                    class="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </template>

              <template v-else-if="editingRule.benefits.discountType === 'percentage'">
                <div>
                  <label class="block text-xs font-medium text-slate-600 mb-1.5">
                    折扣比例 <span class="text-slate-400">(如 0.1 表示 9 折)</span>
                  </label>
                  <input
                    v-model.number="editingRule.benefits.discountValue"
                    type="number"
                    min="0"
                    max="1"
                    step="0.01"
                    class="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </template>

              <template v-else-if="editingRule.benefits.discountType === 'tiered'">
                <div class="col-span-2">
                  <label class="block text-xs font-medium text-slate-600 mb-1.5">
                    阶梯配置
                  </label>
                  <div class="space-y-2">
                    <div
                      v-for="(tier, index) in editingRule.benefits.tiers"
                      :key="index"
                      class="flex items-center gap-3 bg-slate-50 p-2 rounded-lg"
                    >
                      <span class="text-xs text-slate-500 font-medium w-8">阶梯 {{ index + 1 }}</span>
                      <span class="text-xs text-slate-600">满</span>
                      <input
                        v-model.number="tier.threshold"
                        type="number"
                        min="0"
                        class="w-24 px-2 py-1.5 text-sm border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="金额"
                      />
                      <span class="text-xs text-slate-600">减</span>
                      <input
                        v-model.number="tier.discount"
                        type="number"
                        min="0"
                        class="w-24 px-2 py-1.5 text-sm border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="优惠"
                      />
                      <button
                        v-if="editingRule.benefits.tiers.length > 1"
                        @click="editingRule.benefits.tiers.splice(index, 1)"
                        class="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <X class="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      @click="editingRule.benefits.tiers.push({ threshold: 0, discount: 0 })"
                      class="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                    >
                      <Plus class="w-3 h-3" />
                      <span>添加阶梯</span>
                    </button>
                  </div>
                </div>
              </template>

              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">
                  最大优惠金额 <span class="text-slate-400">(不限制留空)</span>
                </label>
                <input
                  v-model.number="editingRule.benefits.maxDiscount"
                  type="number"
                  min="0"
                  class="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="不限制"
                />
              </div>

              <div class="col-span-2">
                <label class="block text-xs font-medium text-slate-600 mb-1.5">
                  适用商品
                </label>
                <div class="flex items-center gap-4">
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input
                      v-model="editingRule.benefits.applicableProducts"
                      type="radio"
                      value="all"
                      class="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500"
                    />
                    <span class="text-sm text-slate-700">全部商品</span>
                  </label>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input
                      v-model="editingRule.benefits.applicableProducts"
                      type="radio"
                      value="specific"
                      class="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500"
                    />
                    <span class="text-sm text-slate-700">指定范围</span>
                  </label>
                </div>

                <div
                  v-if="editingRule.benefits.applicableProducts === 'specific'"
                  class="mt-3 p-3 bg-slate-50 rounded-lg"
                >
                  <div class="grid grid-cols-2 gap-4">
                    <div>
                      <label class="block text-xs font-medium text-slate-600 mb-1.5">
                        条件类型
                      </label>
                      <select
                        v-model="editingRule.benefits.productCondition.type"
                        class="w-full px-2 py-1.5 text-sm border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="brand">品牌</option>
                        <option value="category">品类</option>
                        <option value="product">商品</option>
                      </select>
                    </div>
                    <div>
                      <label class="block text-xs font-medium text-slate-600 mb-1.5">
                        条件值
                      </label>
                      <select
                        v-model="editingRule.benefits.productCondition.value"
                        class="w-full px-2 py-1.5 text-sm border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">请选择</option>
                        <option
                          v-for="opt in getConditionOptions(
                            editingRule.benefits.productCondition.type === 'brand' ? 'has_brand' :
                            editingRule.benefits.productCondition.type === 'category' ? 'has_category' : 'has_product'
                          )"
                          :key="opt.value"
                          :value="opt.value"
                        >
                          {{ opt.label }}
                        </option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-slate-200 p-5">
            <h3 class="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <span class="w-6 h-6 bg-blue-100 rounded flex items-center justify-center text-blue-600 text-xs font-bold">4</span>
              互斥设置
            </h3>
            <p class="text-xs text-slate-500 mb-3">
              如果当前规则 <span class="font-medium text-slate-700">不可叠加</span>，以下被选中的规则将被排除
              <br />
              (同时命中的规则中只有优先级最高的会生效)
            </p>
            <div class="flex flex-wrap gap-2">
              <label
                v-for="rule in rules.filter(r => r.id !== editingRule.id)"
                :key="rule.id"
                class="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors"
              >
                <input
                  :value="rule.id"
                  v-model="editingRule.exclusionRules"
                  type="checkbox"
                  class="w-3.5 h-3.5 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                />
                <span class="text-xs text-slate-700">{{ rule.name }}</span>
                <span class="text-xs text-slate-400">(优先级: {{ rule.priority }})</span>
              </label>
            </div>
            <p v-if="rules.filter(r => r.id !== editingRule.id).length === 0" class="text-xs text-slate-400 py-2">
              暂无其他规则可设置互斥
            </p>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="flex-1 flex items-center justify-center">
          <div class="text-center">
            <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package class="w-8 h-8 text-slate-400" />
            </div>
            <h3 class="text-lg font-medium text-slate-700 mb-2">选择或创建规则</h3>
            <p class="text-sm text-slate-500 mb-6">
              从左侧列表选择规则进行编辑，或点击"新建"创建新规则
            </p>
            <button
              @click="createNewRule"
              class="flex items-center gap-2 px-4 py-2 text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors shadow-sm mx-auto"
            >
              <Plus class="w-4 h-4" />
              <span>新建规则</span>
            </button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
