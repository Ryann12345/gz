export const defaultRules = [
  {
    id: 'RULE-001',
    name: '新人首单立减 100 元',
    type: 'full_discount',
    description: '新用户首单满 500 减 100',
    priority: 1,
    enabled: true,
    validFrom: '2024-01-01 00:00:00',
    validTo: '2024-12-31 23:59:59',
    stackable: true,
    exclusionRules: [],
    conditions: {
      logic: 'AND',
      groups: [
        {
          id: 'G001',
          logic: 'AND',
          conditions: [
            {
              id: 'C001',
              type: 'customer_level',
              operator: 'eq',
              value: '普通'
            },
            {
              id: 'C002',
              type: 'order_subtotal',
              operator: 'gte',
              value: 500
            },
            {
              id: 'C003',
              type: 'customer_order_count',
              operator: 'eq',
              value: 0
            }
          ]
        }
      ]
    },
    benefits: {
      discountType: 'fixed',
      discountValue: 100,
      maxDiscount: null,
      applicableProducts: 'all'
    }
  },
  {
    id: 'RULE-002',
    name: '满 1000 减 100，满 2000 减 200',
    type: 'full_discount',
    description: '阶梯满减活动',
    priority: 2,
    enabled: true,
    validFrom: '2024-01-01 00:00:00',
    validTo: '2024-12-31 23:59:59',
    stackable: true,
    exclusionRules: [],
    conditions: {
      logic: 'AND',
      groups: [
        {
          id: 'G002',
          logic: 'AND',
          conditions: [
            {
              id: 'C004',
              type: 'order_subtotal',
              operator: 'gte',
              value: 1000
            }
          ]
        }
      ]
    },
    benefits: {
      discountType: 'tiered',
      tiers: [
        { threshold: 1000, discount: 100 },
        { threshold: 2000, discount: 200 },
        { threshold: 5000, discount: 600 },
        { threshold: 10000, discount: 1500 }
      ],
      maxDiscount: null,
      applicableProducts: 'all'
    }
  },
  {
    id: 'RULE-003',
    name: '会员专享 95 折',
    type: 'discount',
    description: 'VIP 会员专享折扣',
    priority: 3,
    enabled: true,
    validFrom: '2024-01-01 00:00:00',
    validTo: '2024-12-31 23:59:59',
    stackable: true,
    exclusionRules: [],
    conditions: {
      logic: 'AND',
      groups: [
        {
          id: 'G003',
          logic: 'AND',
          conditions: [
            {
              id: 'C005',
              type: 'customer_is_member',
              operator: 'eq',
              value: true
            }
          ]
        }
      ]
    },
    benefits: {
      discountType: 'percentage',
      discountValue: 0.05,
      maxDiscount: 500,
      applicableProducts: 'all'
    }
  },
  {
    id: 'RULE-004',
    name: 'VIP2 及以上额外 98 折',
    type: 'discount',
    description: '高等级会员额外折扣',
    priority: 4,
    enabled: true,
    validFrom: '2024-01-01 00:00:00',
    validTo: '2024-12-31 23:59:59',
    stackable: true,
    exclusionRules: [],
    conditions: {
      logic: 'AND',
      groups: [
        {
          id: 'G004',
          logic: 'OR',
          conditions: [
            {
              id: 'C006',
              type: 'customer_level',
              operator: 'eq',
              value: 'VIP2'
            },
            {
              id: 'C007',
              type: 'customer_level',
              operator: 'eq',
              value: 'VIP3'
            }
          ]
        }
      ]
    },
    benefits: {
      discountType: 'percentage',
      discountValue: 0.02,
      maxDiscount: 200,
      applicableProducts: 'all'
    }
  },
  {
    id: 'RULE-005',
    name: 'Apple 品牌专场 9 折',
    type: 'discount',
    description: 'Apple 全系列产品折扣',
    priority: 5,
    enabled: true,
    validFrom: '2024-01-15 00:00:00',
    validTo: '2024-01-20 23:59:59',
    stackable: true,
    exclusionRules: [],
    conditions: {
      logic: 'AND',
      groups: [
        {
          id: 'G005',
          logic: 'AND',
          conditions: [
            {
              id: 'C008',
              type: 'has_brand',
              operator: 'eq',
              value: 'Apple'
            }
          ]
        }
      ]
    },
    benefits: {
      discountType: 'percentage',
      discountValue: 0.10,
      maxDiscount: 1000,
      applicableProducts: 'specific',
      productCondition: {
        type: 'brand',
        value: 'Apple'
      }
    }
  },
  {
    id: 'RULE-006',
    name: '手机+耳机套装立减 300',
    type: 'bundle_discount',
    description: '购买手机和耳机组合优惠',
    priority: 10,
    enabled: false,
    validFrom: '2024-01-01 00:00:00',
    validTo: '2024-12-31 23:59:59',
    stackable: false,
    exclusionRules: ['RULE-002'],
    conditions: {
      logic: 'AND',
      groups: [
        {
          id: 'G006',
          logic: 'AND',
          conditions: [
            {
              id: 'C009',
              type: 'has_category',
              operator: 'eq',
              value: '手机'
            },
            {
              id: 'C010',
              type: 'has_category',
              operator: 'eq',
              value: '耳机'
            }
          ]
        }
      ]
    },
    benefits: {
      discountType: 'fixed',
      discountValue: 300,
      maxDiscount: null,
      applicableProducts: 'all'
    }
  }
]
