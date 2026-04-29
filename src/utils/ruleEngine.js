export function calculatePromotion(order, rules, products) {
  const result = {
    orderId: order.id,
    orderNo: order.orderNo,
    originalSubtotal: order.subtotal,
    originalShipping: order.shipping,
    originalTotal: order.total,
    finalDiscount: 0,
    finalSubtotal: order.subtotal,
    finalShipping: order.shipping,
    finalTotal: order.total,
    hitRules: [],
    skippedRules: [],
    stockChanges: [],
    errors: [],
    warnings: [],
    logs: []
  }

  result.logs.push('开始执行促销规则计算...')
  result.logs.push(`订单金额: ¥${order.subtotal}`)

  const stockValidation = validateStock(order, products, result)
  if (!stockValidation.valid) {
    result.errors.push({
      type: 'stock_insufficient',
      message: '库存不足',
      details: stockValidation.details
    })
    result.logs.push('库存验证失败，终止计算')
    return result
  }

  const enabledRules = rules.filter(r => r.enabled)
  result.logs.push(`找到 ${enabledRules.length} 条启用的规则`)

  const hitRules = []
  const skippedRules = []

  for (const rule of enabledRules) {
    const matchResult = checkRuleMatch(rule, order, products)
    
    if (matchResult.matched) {
      hitRules.push({
        rule,
        matchDetails: matchResult.details,
        discount: 0,
        applied: false
      })
      result.logs.push(`✅ 命中规则: ${rule.name}`)
    } else {
      skippedRules.push({
        rule,
        reason: matchResult.reason
      })
      result.logs.push(`❌ 未命中规则: ${rule.name} - ${matchResult.reason}`)
    }
  }

  hitRules.sort((a, b) => a.rule.priority - b.rule.priority)
  result.logs.push(`按优先级排序后的规则: ${hitRules.map(r => r.rule.name).join(' -> ')}`)

  const appliedRules = []
  const excludedRuleIds = new Set()
  let runningTotal = order.subtotal
  let totalDiscount = 0

  for (const hitRule of hitRules) {
    const rule = hitRule.rule

    if (excludedRuleIds.has(rule.id)) {
      skippedRules.push({
        rule,
        reason: '被其他规则互斥'
      })
      result.logs.push(`🔒 规则 ${rule.name} 被互斥，跳过`)
      continue
    }

    const discountAmount = calculateDiscount(rule, runningTotal, order, products)
    hitRule.discount = discountAmount

    if (discountAmount > 0) {
      hitRule.applied = true
      appliedRules.push(hitRule)
      totalDiscount += discountAmount
      runningTotal -= discountAmount

      result.logs.push(`💰 规则 ${rule.name} 优惠金额: ¥${discountAmount}`)

      if (!rule.stackable) {
        for (const excludeId of rule.exclusionRules) {
          excludedRuleIds.add(excludeId)
        }
        result.logs.push(`🔒 规则 ${rule.name} 不可叠加，已排除互斥规则`)
      }
    }
  }

  result.hitRules = appliedRules
  result.skippedRules = skippedRules
  result.finalDiscount = totalDiscount
  result.finalSubtotal = order.subtotal - totalDiscount
  result.finalTotal = result.finalSubtotal + order.shipping

  result.stockChanges = simulateStockDeduction(order, products)

  result.logs.push('')
  result.logs.push('=== 计算结果 ===')
  result.logs.push(`原始金额: ¥${order.subtotal}`)
  result.logs.push(`优惠金额: ¥${totalDiscount}`)
  result.logs.push(`优惠后金额: ¥${result.finalSubtotal}`)
  result.logs.push(`运费: ¥${order.shipping}`)
  result.logs.push(`实付金额: ¥${result.finalTotal}`)

  return result
}

function validateStock(order, products, result) {
  const details = []
  let valid = true

  for (const item of order.items) {
    const product = products.find(p => p.id === item.productId)
    
    if (!product) {
      details.push({
        productId: item.productId,
        sku: item.sku,
        name: item.name,
        error: '商品不存在'
      })
      valid = false
      continue
    }

    if (product.availableStock < item.quantity) {
      details.push({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        requested: item.quantity,
        available: product.availableStock,
        error: '库存不足'
      })
      valid = false
    } else if (product.status === 'out_of_stock') {
      details.push({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        requested: item.quantity,
        available: 0,
        error: '商品已下架'
      })
      valid = false
    }
  }

  return { valid, details }
}

function checkRuleMatch(rule, order, products) {
  const details = []

  if (!rule.conditions || !rule.conditions.groups || rule.conditions.groups.length === 0) {
    return { matched: true, details: ['无条件限制'] }
  }

  const mainLogic = rule.conditions.logic || 'AND'
  const groupResults = []

  for (const group of rule.conditions.groups) {
    const groupLogic = group.logic || 'AND'
    const conditionResults = []

    for (const condition of group.conditions) {
      const result = evaluateCondition(condition, order, products)
      conditionResults.push({
        condition,
        result: result.passed,
        reason: result.reason
      })
    }

    let groupPassed
    if (groupLogic === 'AND') {
      groupPassed = conditionResults.every(r => r.result)
    } else {
      groupPassed = conditionResults.some(r => r.result)
    }

    groupResults.push({
      group,
      passed: groupPassed,
      conditions: conditionResults
    })
  }

  let allPassed
  if (mainLogic === 'AND') {
    allPassed = groupResults.every(g => g.passed)
  } else {
    allPassed = groupResults.some(g => g.passed)
  }

  if (!allPassed) {
    const failedGroups = groupResults.filter(g => !g.passed)
    const failedConditions = failedGroups.flatMap(g => 
      g.conditions.filter(c => !c.result)
    )
    const reasons = failedConditions.map(c => c.reason)
    
    return {
      matched: false,
      reason: reasons.length > 0 ? reasons[0] : '条件不满足'
    }
  }

  return { matched: true, details: groupResults }
}

function evaluateCondition(condition, order, products) {
  const { type, operator, value } = condition
  let actualValue
  let passed = false
  let reason = ''

  switch (type) {
    case 'order_subtotal':
      actualValue = order.subtotal
      passed = compareValues(actualValue, operator, value)
      reason = `订单金额 ${actualValue} ${getOperatorText(operator)} ${value} ${passed ? '满足' : '不满足'}`
      break

    case 'item_count':
      actualValue = order.items.reduce((sum, item) => sum + item.quantity, 0)
      passed = compareValues(actualValue, operator, value)
      reason = `商品数量 ${actualValue} ${getOperatorText(operator)} ${value} ${passed ? '满足' : '不满足'}`
      break

    case 'customer_level':
      actualValue = order.customer?.level
      passed = compareValues(actualValue, operator, value)
      reason = `会员等级 ${actualValue} ${getOperatorText(operator)} ${value} ${passed ? '满足' : '不满足'}`
      break

    case 'customer_is_member':
      actualValue = order.customer?.isMember || false
      passed = compareValues(actualValue, operator, value)
      reason = `是否会员 ${actualValue} ${getOperatorText(operator)} ${value} ${passed ? '满足' : '不满足'}`
      break

    case 'customer_order_count':
      actualValue = 0
      passed = compareValues(actualValue, operator, value)
      reason = `历史订单数 ${actualValue} ${getOperatorText(operator)} ${value} ${passed ? '满足' : '不满足'}`
      break

    case 'customer_points':
      actualValue = order.customer?.points || 0
      passed = compareValues(actualValue, operator, value)
      reason = `会员积分 ${actualValue} ${getOperatorText(operator)} ${value} ${passed ? '满足' : '不满足'}`
      break

    case 'has_category':
      actualValue = order.items.some(item => {
        const product = products.find(p => p.id === item.productId)
        return product && product.category === value
      })
      passed = compareValues(actualValue, operator, true)
      reason = `包含品类 ${value}: ${actualValue} ${passed ? '满足' : '不满足'}`
      break

    case 'has_brand':
      actualValue = order.items.some(item => {
        const product = products.find(p => p.id === item.productId)
        return product && product.brand === value
      })
      passed = compareValues(actualValue, operator, true)
      reason = `包含品牌 ${value}: ${actualValue} ${passed ? '满足' : '不满足'}`
      break

    case 'has_product':
      actualValue = order.items.some(item => item.productId === value)
      passed = compareValues(actualValue, operator, true)
      reason = `包含商品 ${value}: ${actualValue} ${passed ? '满足' : '不满足'}`
      break

    default:
      passed = false
      reason = `未知条件类型: ${type}`
  }

  return { passed, reason }
}

function compareValues(actual, operator, expected) {
  switch (operator) {
    case 'eq':
      return actual === expected
    case 'ne':
      return actual !== expected
    case 'gt':
      return actual > expected
    case 'gte':
      return actual >= expected
    case 'lt':
      return actual < expected
    case 'lte':
      return actual <= expected
    case 'in':
      return Array.isArray(expected) ? expected.includes(actual) : false
    case 'contains':
      return typeof actual === 'string' && typeof expected === 'string' && 
             actual.toLowerCase().includes(expected.toLowerCase())
    default:
      return false
  }
}

function getOperatorText(operator) {
  const map = {
    eq: '等于',
    ne: '不等于',
    gt: '大于',
    gte: '大于等于',
    lt: '小于',
    lte: '小于等于',
    in: '包含于',
    contains: '包含'
  }
  return map[operator] || operator
}

function calculateDiscount(rule, currentAmount, order, products) {
  const benefits = rule.benefits
  if (!benefits) return 0

  let applicableAmount = currentAmount

  if (benefits.applicableProducts === 'specific' && benefits.productCondition) {
    applicableAmount = calculateApplicableAmount(order, products, benefits.productCondition)
  }

  switch (benefits.discountType) {
    case 'fixed':
      return Math.min(benefits.discountValue, applicableAmount)

    case 'percentage':
      let discount = applicableAmount * benefits.discountValue
      if (benefits.maxDiscount && discount > benefits.maxDiscount) {
        discount = benefits.maxDiscount
      }
      return Math.min(discount, applicableAmount)

    case 'tiered':
      if (!benefits.tiers || benefits.tiers.length === 0) return 0
      
      const sortedTiers = [...benefits.tiers].sort((a, b) => b.threshold - a.threshold)
      for (const tier of sortedTiers) {
        if (currentAmount >= tier.threshold) {
          return Math.min(tier.discount, applicableAmount)
        }
      }
      return 0

    default:
      return 0
  }
}

function calculateApplicableAmount(order, products, condition) {
  let amount = 0

  for (const item of order.items) {
    const product = products.find(p => p.id === item.productId)
    if (!product) continue

    let matched = false
    switch (condition.type) {
      case 'brand':
        matched = product.brand === condition.value
        break
      case 'category':
        matched = product.category === condition.value
        break
      case 'product':
        matched = product.id === condition.value
        break
      case 'products':
        matched = Array.isArray(condition.value) && condition.value.includes(product.id)
        break
    }

    if (matched) {
      amount += item.subtotal
    }
  }

  return amount
}

function simulateStockDeduction(order, products) {
  const changes = []

  for (const item of order.items) {
    const product = products.find(p => p.id === item.productId)
    if (!product) continue

    const afterStock = Math.max(0, product.availableStock - item.quantity)
    const afterReserved = product.reservedStock + item.quantity

    changes.push({
      productId: product.id,
      sku: product.sku,
      name: product.name,
      beforeStock: product.availableStock,
      beforeReserved: product.reservedStock,
      afterStock,
      afterReserved,
      deduction: item.quantity,
      stockAfterDeduction: afterStock
    })
  }

  return changes
}
