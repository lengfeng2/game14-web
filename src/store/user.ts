import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import Taro from '@tarojs/taro'

// 模拟用户数据
interface User {
  id: number
  phone: string
  nickname: string
  avatar: string
  points: number
  isNewUser: boolean
}

interface Address {
  id: number
  name: string
  phone: string
  address: string
  isDefault: boolean
  type: 'home' | 'store' | 'pickup'
}

export const useUserStore = defineStore('user', () => {
  // 状态
  const user = ref<User | null>(null)
  const token = ref<string>('')
  const addresses = ref<Address[]>([])
  const isLoggedIn = computed(() => !!token.value && !!user.value)

  // 初始化
  const init = () => {
    const savedToken = Taro.getStorageSync('token')
    const savedUser = Taro.getStorageSync('user')
    const savedAddresses = Taro.getStorageSync('addresses')
    
    if (savedToken) token.value = savedToken
    if (savedUser) user.value = savedUser
    if (savedAddresses) addresses.value = savedAddresses
  }

  // 登录
  const login = async (phone: string, password: string) => {
    // 模拟登录接口
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 检查是否是新用户
    const isNewUser = !Taro.getStorageSync(`registered_${phone}`)
    
    const newUser: User = {
      id: Date.now(),
      phone,
      nickname: `用户${phone.slice(-4)}`,
      avatar: '',
      points: 0,
      isNewUser
    }
    
    const newToken = `token_${Date.now()}`
    
    user.value = newUser
    token.value = newToken
    
    Taro.setStorageSync('token', newToken)
    Taro.setStorageSync('user', newUser)
    
    return { success: true, isNewUser }
  }

  // 注册
  const register = async (phone: string, password: string, nickname?: string) => {
    // 模拟注册接口
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 标记为已注册
    Taro.setStorageSync(`registered_${phone}`, true)
    
    const newUser: User = {
      id: Date.now(),
      phone,
      nickname: nickname || `用户${phone.slice(-4)}`,
      avatar: '',
      points: 100, // 新用户送100积分
      isNewUser: false
    }
    
    const newToken = `token_${Date.now()}`
    
    user.value = newUser
    token.value = newToken
    
    Taro.setStorageSync('token', newToken)
    Taro.setStorageSync('user', newUser)
    
    return { success: true }
  }

  // 退出登录
  const logout = () => {
    user.value = null
    token.value = ''
    Taro.removeStorageSync('token')
    Taro.removeStorageSync('user')
  }

  // 更新积分
  const updatePoints = (points: number) => {
    if (user.value) {
      user.value.points += points
      Taro.setStorageSync('user', user.value)
    }
  }

  // 添加地址
  const addAddress = (address: Omit<Address, 'id'>) => {
    const newAddress: Address = {
      ...address,
      id: Date.now()
    }
    
    // 如果是默认地址，取消其他地址的默认状态
    if (newAddress.isDefault) {
      addresses.value.forEach(addr => {
        addr.isDefault = false
      })
    }
    
    addresses.value.push(newAddress)
    Taro.setStorageSync('addresses', addresses.value)
    
    return newAddress
  }

  // 更新地址
  const updateAddress = (id: number, address: Partial<Address>) => {
    const index = addresses.value.findIndex(addr => addr.id === id)
    if (index !== -1) {
      // 如果是默认地址，取消其他地址的默认状态
      if (address.isDefault) {
        addresses.value.forEach(addr => {
          addr.isDefault = false
        })
      }
      
      addresses.value[index] = {
        ...addresses.value[index],
        ...address
      }
      Taro.setStorageSync('addresses', addresses.value)
    }
  }

  // 删除地址
  const deleteAddress = (id: number) => {
    addresses.value = addresses.value.filter(addr => addr.id !== id)
    Taro.setStorageSync('addresses', addresses.value)
  }

  // 获取默认地址
  const getDefaultAddress = () => {
    return addresses.value.find(addr => addr.isDefault) || addresses.value[0] || null
  }

  // 获取自提地址
  const getPickupAddresses = () => {
    // 模拟门店地址
    return [
      { id: 101, name: '门店1', phone: '13800138001', address: '北京市朝阳区建国路88号', isDefault: true, type: 'store' as const },
      { id: 102, name: '门店2', phone: '13800138002', address: '北京市海淀区中关村大街1号', isDefault: false, type: 'store' as const },
      { id: 103, name: '门店3', phone: '13800138003', address: '北京市西城区西单北大街120号', isDefault: false, type: 'store' as const }
    ]
  }

  return {
    user,
    token,
    addresses,
    isLoggedIn,
    init,
    login,
    register,
    logout,
    updatePoints,
    addAddress,
    updateAddress,
    deleteAddress,
    getDefaultAddress,
    getPickupAddresses
  }
})
