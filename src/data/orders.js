export const ordersData = [
  {
    id: 'ORDER-2024001',
    orderNo: '202401150001',
    customer: {
      id: 'C001',
      name: '张三',
      level: 'VIP2',
      isMember: true,
      points: 12500
    },
    items: [
      {
        productId: 'P001',
        sku: 'SKU-IP15PRO',
        name: 'Apple iPhone 15 Pro',
        quantity: 1,
        unitPrice: 7999,
        subtotal: 7999
      },
      {
        productId: 'P003',
        sku: 'SKU-APP2',
        name: 'AirPods Pro 2',
        quantity: 2,
        unitPrice: 1699,
        subtotal: 3398
      }
    ],
    subtotal: 11397,
    shipping: 0,
    discount: 0,
    total: 11397,
    status: 'pending',
    createTime: '2024-01-15 10:30:00'
  },
  {
    id: 'ORDER-2024002',
    orderNo: '202401150002',
    customer: {
      id: 'C002',
      name: '李四',
      level: '普通',
      isMember: false,
      points: 0
    },
    items: [
      {
        productId: 'P002',
        sku: 'SKU-MBA2',
        name: 'MacBook Air M2',
        quantity: 1,
        unitPrice: 8999,
        subtotal: 8999
      }
    ],
    subtotal: 8999,
    shipping: 20,
    discount: 0,
    total: 9019,
    status: 'pending',
    createTime: '2024-01-15 11:15:00'
  },
  {
    id: 'ORDER-2024003',
    orderNo: '202401150003',
    customer: {
      id: 'C003',
      name: '王五',
      level: 'VIP1',
      isMember: true,
      points: 5800
    },
    items: [
      {
        productId: 'P004',
        sku: 'SKU-MI14U',
        name: '小米 14 Ultra',
        quantity: 1,
        unitPrice: 5999,
        subtotal: 5999
      },
      {
        productId: 'P006',
        sku: 'SKU-SNWH',
        name: '索尼 WH-1000XM5',
        quantity: 1,
        unitPrice: 2299,
        subtotal: 2299
      }
    ],
    subtotal: 8298,
    shipping: 0,
    discount: 0,
    total: 8298,
    status: 'pending',
    createTime: '2024-01-15 14:00:00'
  },
  {
    id: 'ORDER-2024004',
    orderNo: '202401150004',
    customer: {
      id: 'C004',
      name: '赵六',
      level: 'VIP3',
      isMember: true,
      points: 25000
    },
    items: [
      {
        productId: 'P005',
        sku: 'SKU-HWMP',
        name: '华为 MatePad Pro',
        quantity: 2,
        unitPrice: 4499,
        subtotal: 8998
      }
    ],
    subtotal: 8998,
    shipping: 0,
    discount: 0,
    total: 8998,
    status: 'pending',
    createTime: '2024-01-15 15:30:00'
  },
  {
    id: 'ORDER-2024005',
    orderNo: '202401150005',
    customer: {
      id: 'C005',
      name: '孙七',
      level: 'VIP2',
      isMember: true,
      points: 18000
    },
    items: [
      {
        productId: 'P001',
        sku: 'SKU-IP15PRO',
        name: 'Apple iPhone 15 Pro',
        quantity: 2,
        unitPrice: 7999,
        subtotal: 15998
      },
      {
        productId: 'P002',
        sku: 'SKU-MBA2',
        name: 'MacBook Air M2',
        quantity: 1,
        unitPrice: 8999,
        subtotal: 8999
      },
      {
        productId: 'P003',
        sku: 'SKU-APP2',
        name: 'AirPods Pro 2',
        quantity: 3,
        unitPrice: 1699,
        subtotal: 5097
      }
    ],
    subtotal: 30094,
    shipping: 0,
    discount: 0,
    total: 30094,
    status: 'pending',
    createTime: '2024-01-15 16:45:00'
  }
]
