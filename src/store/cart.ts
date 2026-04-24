import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import Taro from '@tarojs/taro'

// 购物车商品项
interface CartItem {
  id: number
  goodsId: number
  name: string
  image: string
  price: number
  originalPrice: number
  count: number
  spec: string // 规格：中杯/大杯等
  sweetness: string // 甜度：无糖/少糖/半糖等
  remark: string // 备注
  selected: boolean
}

export const useCartStore = defineStore('cart', () => {
  // 状态
  const items = ref<CartItem[]>([])

  // 计算属性
  const totalCount = computed(() => {
    return items.value.reduce((total, item) => total + item.count, 0)
  })

  const totalPrice = computed(() => {
    return items.value
      .filter(item => item.selected)
      .reduce((total, item) => total + item.price * item.count, 0)
  })

  const selectedItems = computed(() => {
    return items.value.filter(item => item.selected)
  })

  const allSelected = computed(() => {
    return items.value.length > 0 && items.value.every(item => item.selected)
  })

  // 初始化
  const init = () => {
    const savedItems = Taro.getStorageSync('cart')
    if (savedItems) {
      items.value = savedItems
    }
  }

  // 保存到本地存储
  const saveToStorage = () => {
    Taro.setStorageSync('cart', items.value)
  }

  // 添加商品到购物车
  const addItem = (item: Omit<CartItem, 'id' | 'selected'>) => {
    // 检查是否已存在相同规格的商品
    const existingIndex = items.value.findIndex(
      i => i.goodsId === item.goodsId && 
           i.spec === item.spec && 
           i.sweetness === item.sweetness &&
           i.remark === item.remark
    )

    if (existingIndex !== -1) {
      // 已存在，增加数量
      items.value[existingIndex].count += item.count
    } else {
      // 不存在，添加新项
      const newItem: CartItem = {
        ...item,
        id: Date.now(),
        selected: true
      }
      items.value.push(newItem)
    }

    saveToStorage()
  }

  // 更新购物车项
  const updateItem = (id: number, updates: Partial<CartItem>) => {
    const index = items.value.findIndex(item => item.id === id)
    if (index !== -1) {
      items.value[index] = {
        ...items.value[index],
        ...updates
      }
      saveToStorage()
    }
  }

  // 删除购物车项
  const removeItem = (id: number) => {
    items.value = items.value.filter(item => item.id !== id)
    saveToStorage()
  }

  // 切换选中状态
  const toggleSelect = (id: number) => {
    const index = items.value.findIndex(item => item.id === id)
    if (index !== -1) {
      items.value[index].selected = !items.value[index].selected
      saveToStorage()
    }
  }

  // 全选/取消全选
  const toggleSelectAll = () => {
    const newSelected = !allSelected.value
    items.value.forEach(item => {
      item.selected = newSelected
    })
    saveToStorage()
  }

  // 清空购物车
  const clearCart = () => {
    items.value = []
    saveToStorage()
  }

  // 清空已选中的商品（下单后调用）
  const clearSelected = () => {
    items.value = items.value.filter(item => !item.selected)
    saveToStorage()
  }

  // 更新商品数量
  const updateCount = (id: number, count: number) => {
    const index = items.value.findIndex(item => item.id === id)
    if (index !== -1) {
      if (count <= 0) {
        removeItem(id)
      } else {
        items.value[index].count = count
        saveToStorage()
      }
    }
  }

  return {
    items,
    totalCount,
    totalPrice,
    selectedItems,
    allSelected,
    init,
    addItem,
    updateItem,
    removeItem,
    toggleSelect,
    toggleSelectAll,
    clearCart,
    clearSelected,
    updateCount
  }
})
