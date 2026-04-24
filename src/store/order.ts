import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import Taro from '@tarojs/taro'
import { useUserStore } from './user'
import { useCartStore } from './cart'

// 订单商品项
interface OrderItem {
  goodsId: number
  name: string
  image: string
  price: number
  count: number
  spec: string
  sweetness: string
  remark: string
}

// 订单
interface Order {
  id: number
  orderNo: string
  items: OrderItem[]
  totalPrice: number
  discountPrice: number
  couponId: number | null
  couponDiscount: number
  pointsUsed: number
  pointsDiscount: number
  deliveryType: 'home' | 'pickup'
  deliveryAddress: string
  contactName: string
  contactPhone: string
  status: 'pending' | 'paid' | 'preparing' | 'ready' | 'completed' | 'cancelled'
  createTime: string
  payTime: string | null
  remark: string
}

export const useOrderStore = defineStore('order', () => {
  // 状态
  const orders = ref<Order[]>([])
  const currentOrder = ref<Order | null>(null)

  // 计算属性
  const pendingOrders = computed(() => {
    return orders.value.filter(o => o.status === 'pending')
  })

  const paidOrders = computed(() => {
    return orders.value.filter(o => ['paid', 'preparing', 'ready'].includes(o.status))
  })

  const completedOrders = computed(() => {
    return orders.value.filter(o => o.status === 'completed')
  })

  // 初始化
  const init = () => {
    const savedOrders = Taro.getStorageSync('orders')
    if (savedOrders) {
      orders.value = savedOrders
    }
  }

  // 保存到本地存储
  const saveToStorage = () => {
    Taro.setStorageSync('orders', orders.value)
  }

  // 创建订单
  const createOrder = (orderData: {
    deliveryType: 'home' | 'pickup'
    deliveryAddress: string
    contactName: string
    contactPhone: string
    couponId: number | null
    couponDiscount: number
    pointsUsed: number
    pointsDiscount: number
    remark: string
  }) => {
    const cartStore = useCartStore()
    const items: OrderItem[] = cartStore.selectedItems.map(item => ({
      goodsId: item.goodsId,
      name: item.name,
      image: item.image,
      price: item.price,
      count: item.count,
      spec: item.spec,
      sweetness: item.sweetness,
      remark: item.remark
    }))

    const totalPrice = cartStore.totalPrice
    const discountPrice = totalPrice - orderData.couponDiscount - orderData.pointsDiscount

    const order: Order = {
      id: Date.now(),
      orderNo: `ORD${Date.now()}`,
      items,
      totalPrice,
      discountPrice: Math.max(0, discountPrice),
      couponId: orderData.couponId,
      couponDiscount: orderData.couponDiscount,
      pointsUsed: orderData.pointsUsed,
      pointsDiscount: orderData.pointsDiscount,
      deliveryType: orderData.deliveryType,
      deliveryAddress: orderData.deliveryAddress,
      contactName: orderData.contactName,
      contactPhone: orderData.contactPhone,
      status: 'pending',
      createTime: new Date().toISOString(),
      payTime: null,
      remark: orderData.remark
    }

    orders.value.unshift(order)
    currentOrder.value = order
    saveToStorage()

    return order
  }

  // 支付订单
  const payOrder = async (orderId: number) => {
    const index = orders.value.findIndex(o => o.id === orderId)
    if (index === -1) return false

    // 模拟支付
    await new Promise(resolve => setTimeout(resolve, 1500))

    const order = orders.value[index]
    order.status = 'paid'
    order.payTime = new Date().toISOString()

    // 更新用户积分：1元=1积分
    const userStore = useUserStore()
    const pointsEarned = Math.floor(order.discountPrice)
    userStore.updatePoints(pointsEarned)

    // 扣除使用的积分
    if (order.pointsUsed > 0) {
      userStore.updatePoints(-order.pointsUsed)
    }

    saveToStorage()

    // 清空购物车中已下单的商品
    const cartStore = useCartStore()
    cartStore.clearSelected()

    return true
  }

  // 取消订单
  const cancelOrder = (orderId: number) => {
    const index = orders.value.findIndex(o => o.id === orderId)
    if (index !== -1) {
      orders.value[index].status = 'cancelled'
      saveToStorage()
    }
  }

  // 确认收货/完成订单
  const completeOrder = (orderId: number) => {
    const index = orders.value.findIndex(o => o.id === orderId)
    if (index !== -1) {
      orders.value[index].status = 'completed'
      saveToStorage()
    }
  }

  // 获取订单详情
  const getOrderById = (orderId: number) => {
    return orders.value.find(o => o.id === orderId)
  }

  // 模拟订单状态更新（用于演示）
  const simulateOrderStatusUpdate = (orderId: number) => {
    const index = orders.value.findIndex(o => o.id === orderId)
    if (index === -1) return

    const order = orders.value[index]
    if (order.status === 'paid') {
      setTimeout(() => {
        order.status = 'preparing'
        saveToStorage()
      }, 2000)

      setTimeout(() => {
        order.status = 'ready'
        saveToStorage()
      }, 5000)

      setTimeout(() => {
        order.status = 'completed'
        saveToStorage()
      }, 10000)
    }
  }

  return {
    orders,
    currentOrder,
    pendingOrders,
    paidOrders,
    completedOrders,
    init,
    createOrder,
    payOrder,
    cancelOrder,
    completeOrder,
    getOrderById,
    simulateOrderStatusUpdate
  }
})
