export { productsData } from './products.js'
export { ordersData } from './orders.js'
export { defaultRules } from './rules.js'

export const conditionTypes = [
  { value: 'order_subtotal', label: '订单金额', type: 'number' },
  { value: 'item_count', label: '商品数量', type: 'number' },
  { value: 'customer_level', label: '会员等级', type: 'select' },
  { value: 'customer_is_member', label: '是否会员', type: 'boolean' },
  { value: 'customer_order_count', label: '历史订单数', type: 'number' },
  { value: 'customer_points', label: '会员积分', type: 'number' },
  { value: 'has_category', label: '包含品类', type: 'select' },
  { value: 'has_brand', label: '包含品牌', type: 'select' },
  { value: 'has_product', label: '包含商品', type: 'select' },
  { value: 'order_time', label: '下单时间', type: 'datetime' }
]

export const operators = [
  { value: 'eq', label: '等于' },
  { value: 'ne', label: '不等于' },
  { value: 'gt', label: '大于' },
  { value: 'gte', label: '大于等于' },
  { value: 'lt', label: '小于' },
  { value: 'lte', label: '小于等于' },
  { value: 'in', label: '包含' },
  { value: 'contains', label: '包含文字' }
]

export const memberLevels = [
  { value: '普通', label: '普通用户' },
  { value: 'VIP1', label: 'VIP1' },
  { value: 'VIP2', label: 'VIP2' },
  { value: 'VIP3', label: 'VIP3' }
]

export const categories = [
  { value: '手机', label: '手机' },
  { value: '笔记本', label: '笔记本' },
  { value: '平板', label: '平板' },
  { value: '耳机', label: '耳机' }
]

export const brands = [
  { value: 'Apple', label: 'Apple' },
  { value: '小米', label: '小米' },
  { value: '华为', label: '华为' },
  { value: '索尼', label: '索尼' }
]

export const ruleTypes = [
  { value: 'full_discount', label: '满减', icon: '🎁' },
  { value: 'discount', label: '折扣', icon: '💰' },
  { value: 'bundle_discount', label: '套装优惠', icon: '📦' },
  { value: 'gift', label: '赠品', icon: '🎀' }
]

export const discountTypes = [
  { value: 'fixed', label: '固定金额' },
  { value: 'percentage', label: '百分比折扣' },
  { value: 'tiered', label: '阶梯满减' }
]

export const logicOperators = [
  { value: 'AND', label: '且（全部满足）' },
  { value: 'OR', label: '或（满足任一）' }
]
