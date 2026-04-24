import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import Taro from '@tarojs/taro'

// 优惠券
interface Coupon {
  id: number
  name: string
  type: 'discount' | 'full_reduction' | 'free'
  value: number // 折扣值：折扣券为0-1，满减券为金额，免单券为0
  minAmount: number // 最低消费金额
  maxDiscount: number // 最大优惠金额（仅折扣券）
  description: string
  startTime: string
  endTime: string
  status: 'available' | 'used' | 'expired'
  useTime: string | null
}

export const useCouponStore = defineStore('coupon', () => {
  // 状态
  const coupons = ref<Coupon[]>([])

  // 计算属性
  const availableCoupons = computed(() => {
    return coupons.value.filter(c => c.status === 'available')
  })

  const usedCoupons = computed(() => {
    return coupons.value.filter(c => c.status === 'used')
  })

  const expiredCoupons = computed(() => {
    return coupons.value.filter(c => c.status === 'expired')
  })

  // 初始化
  const init = () => {
    const savedCoupons = Taro.getStorageSync('coupons')
    if (savedCoupons) {
      coupons.value = savedCoupons
    }
  }

  // 保存到本地存储
  const saveToStorage = () => {
    Taro.setStorageSync('coupons', coupons.value)
  }

  // 发放新人优惠券
  const issueNewUserCoupons = () => {
    // 检查是否已经发放过
    const hasIssued = Taro.getStorageSync('new_user_coupons_issued')
    if (hasIssued) return

    const today = new Date()
    const validUntil = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000) // 7天有效

    const newCoupons: Coupon[] = [
      // 满20减5
      {
        id: Date.now(),
        name: '新人专享券',
        type: 'full_reduction',
        value: 5,
        minAmount: 20,
        maxDiscount: 5,
        description: '新人专享，满20减5',
        startTime: today.toISOString(),
        endTime: validUntil.toISOString(),
        status: 'available',
        useTime: null
      },
      // 8折券
      {
        id: Date.now() + 1,
        name: '新人8折券',
        type: 'discount',
        value: 0.8,
        minAmount: 0,
        maxDiscount: 20, // 最大优惠20元
        description: '新人专享，全场8折，最高优惠20元',
        startTime: today.toISOString(),
        endTime: validUntil.toISOString(),
        status: 'available',
        useTime: null
      },
      // 满50减15
      {
        id: Date.now() + 2,
        name: '新人满减券',
        type: 'full_reduction',
        value: 15,
        minAmount: 50,
        maxDiscount: 15,
        description: '新人专享，满50减15',
        startTime: today.toISOString(),
        endTime: validUntil.toISOString(),
        status: 'available',
        useTime: null
      }
    ]

    coupons.value = [...newCoupons, ...coupons.value]
    saveToStorage()

    // 标记已发放
    Taro.setStorageSync('new_user_coupons_issued', true)
  }

  // 使用优惠券
  const useCoupon = (id: number) => {
    const index = coupons.value.findIndex(c => c.id === id)
    if (index !== -1 && coupons.value[index].status === 'available') {
      coupons.value[index].status = 'used'
      coupons.value[index].useTime = new Date().toISOString()
      saveToStorage()
    }
  }

  // 计算优惠金额
  const calculateDiscount = (coupon: Coupon, totalAmount: number): number => {
    if (totalAmount < coupon.minAmount) return 0

    switch (coupon.type) {
      case 'discount':
        const discountAmount = totalAmount * (1 - coupon.value)
        return Math.min(discountAmount, coupon.maxDiscount)
      case 'full_reduction':
        return Math.min(coupon.value, coupon.maxDiscount)
      case 'free':
        return totalAmount
      default:
        return 0
    }
  }

  // 获取可用的优惠券（根据金额筛选）
  const getApplicableCoupons = (totalAmount: number) => {
    return availableCoupons.value.filter(c => totalAmount >= c.minAmount)
  }

  // 获取最优优惠券
  const getBestCoupon = (totalAmount: number): Coupon | null => {
    const applicable = getApplicableCoupons(totalAmount)
    if (applicable.length === 0) return null

    let bestCoupon = applicable[0]
    let bestDiscount = calculateDiscount(bestCoupon, totalAmount)

    for (const coupon of applicable) {
      const discount = calculateDiscount(coupon, totalAmount)
      if (discount > bestDiscount) {
        bestCoupon = coupon
        bestDiscount = discount
      }
    }

    return bestCoupon
  }

  // 检查优惠券是否过期
  const checkExpired = () => {
    const now = new Date()
    coupons.value.forEach(coupon => {
      if (coupon.status === 'available' && new Date(coupon.endTime) < now) {
        coupon.status = 'expired'
      }
    })
    saveToStorage()
  }

  return {
    coupons,
    availableCoupons,
    usedCoupons,
    expiredCoupons,
    init,
    issueNewUserCoupons,
    useCoupon,
    calculateDiscount,
    getApplicableCoupons,
    getBestCoupon,
    checkExpired
  }
})
