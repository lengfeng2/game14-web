<template>
  <view class="address-page">
    <!-- 配送方式切换（仅在选择模式下显示） -->
    <view class="delivery-tabs" v-if="isSelectMode">
      <view
        class="tab-item"
        :class="{ active: deliveryType === 'pickup' }"
        @click="deliveryType = 'pickup'"
      >
        <text>到店自提</text>
      </view>
      <view
        class="tab-item"
        :class="{ active: deliveryType === 'home' }"
        @click="deliveryType = 'home'"
      >
        <text>配送到家</text>
      </view>
    </view>

    <!-- 自提门店列表 -->
    <view class="store-list" v-if="deliveryType === 'pickup'">
      <view class="section-title">选择自提门店</view>
      
      <view
        class="store-item"
        :class="{ active: selectedStoreId === store.id }"
        v-for="store in pickupAddresses"
        :key="store.id"
        @click="selectStore(store)"
      >
        <view class="store-info">
          <view class="store-header">
            <text class="store-name">{{ store.name }}</text>
            <view class="store-tag" v-if="store.isDefault">推荐</view>
          </view>
          <text class="store-address">{{ store.address }}</text>
          <text class="store-phone">电话：{{ store.phone }}</text>
        </view>
        <nut-radio v-model:checked="selectedStoreId === store.id" :value="store.id" />
      </view>

      <!-- 确认选择按钮 -->
      <view class="confirm-bar" v-if="isSelectMode && selectedStoreId">
        <view class="confirm-btn" @click="confirmSelectStore">
          <text>确认选择</text>
        </view>
      </view>
    </view>

    <!-- 收货地址列表 -->
    <view class="address-list" v-else>
      <view class="section-title">我的收货地址</view>

      <!-- 空状态 -->
      <view class="empty-state" v-if="userStore.addresses.length === 0">
        <view class="empty-icon">
          <nut-icon name="location" size="80" color="#ddd" />
        </view>
        <text class="empty-text">暂无收货地址</text>
        <text class="empty-tip">点击下方按钮添加新地址</text>
      </view>

      <!-- 地址列表 -->
      <view
        class="address-item"
        :class="{ active: isSelectMode && selectedAddressId === address.id }"
        v-for="address in userStore.addresses"
        :key="address.id"
        @click="handleAddressClick(address)"
      >
        <view class="address-info">
          <view class="address-header">
            <text class="address-name">{{ address.name }}</text>
            <text class="address-phone">{{ address.phone }}</text>
            <view class="address-tag" v-if="address.isDefault">默认</view>
          </view>
          <text class="address-detail">{{ address.address }}</text>
        </view>

        <view class="address-actions" v-if="!isSelectMode">
          <view class="action-item" @click.stop="setDefault(address)">
            <text class="action-text" :class="{ active: address.isDefault }">
              {{ address.isDefault ? '默认' : '设为默认' }}
            </text>
          </view>
          <view class="action-item" @click.stop="editAddress(address)">
            <nut-icon name="edit" size="28" color="#999" />
            <text class="action-text">编辑</text>
          </view>
          <view class="action-item" @click.stop="deleteAddress(address.id)">
            <nut-icon name="trash" size="28" color="#999" />
            <text class="action-text">删除</text>
          </view>
        </view>

        <!-- 选择模式下的radio -->
        <nut-radio
          v-if="isSelectMode"
          v-model:checked="selectedAddressId === address.id"
          :value="address.id"
        />
      </view>
    </view>

    <!-- 添加地址按钮 -->
    <view class="add-btn-wrapper" v-if="deliveryType === 'home' && !isSelectMode">
      <view class="add-btn" @click="addAddress">
        <nut-icon name="plus" size="32" color="#fff" />
        <text class="btn-text">添加新地址</text>
      </view>
    </view>

    <!-- 选择模式下的确认按钮 -->
    <view class="confirm-bar" v-if="isSelectMode && deliveryType === 'home' && selectedAddressId">
      <view class="add-new-btn" @click="addAddress">
        <nut-icon name="plus" size="28" color="#ff6b35" />
        <text>新增地址</text>
      </view>
      <view class="confirm-btn" @click="confirmSelectAddress">
        <text>确认选择</text>
      </view>
    </view>

    <!-- 删除确认弹窗 -->
    <nut-dialog
      v-model:visible="showDeleteDialog"
      title="确认删除"
      content="确定要删除该地址吗？"
      @confirm="confirmDelete"
      @cancel="showDeleteDialog = false"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onShow } from 'vue'
import Taro from '@tarojs/taro'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

// 页面参数
const isSelectMode = ref(false)
const deliveryType = ref<'home' | 'pickup'>('home')

// 选中的地址/门店
const selectedAddressId = ref<number | null>(null)
const selectedStoreId = ref<number | null>(null)
const deleteTargetId = ref<number | null>(null)
const showDeleteDialog = ref(false)

// 自提门店
const pickupAddresses = computed(() => {
  return userStore.getPickupAddresses()
})

onMounted(() => {
  const pages = Taro.getCurrentPages()
  const currentPage = pages[pages.length - 1]
  
  // 判断是否为选择模式
  if (currentPage.options?.select === '1') {
    isSelectMode.value = true
  }
})

onShow(() => {
  userStore.init()
  
  // 默认选中第一个地址
  if (userStore.addresses.length > 0 && !selectedAddressId.value) {
    const defaultAddr = userStore.getDefaultAddress()
    if (defaultAddr) {
      selectedAddressId.value = defaultAddr.id
    }
  }
  
  // 默认选中第一个门店
  if (pickupAddresses.value.length > 0 && !selectedStoreId.value) {
    selectedStoreId.value = pickupAddresses.value[0].id
  }
})

// 选择门店
const selectStore = (store) => {
  selectedStoreId.value = store.id
}

// 确认选择门店
const confirmSelectStore = () => {
  const store = pickupAddresses.value.find(s => s.id === selectedStoreId.value)
  if (store) {
    // 返回订单页面
    const pages = Taro.getCurrentPages()
    const prevPage = pages[pages.length - 2]
    if (prevPage) {
      // @ts-ignore
      prevPage.selectedAddress = store
      // @ts-ignore
      prevPage.deliveryType = 'pickup'
    }
    Taro.navigateBack()
  }
}

// 地址点击
const handleAddressClick = (address) => {
  if (isSelectMode.value) {
    selectedAddressId.value = address.id
  }
}

// 确认选择地址
const confirmSelectAddress = () => {
  const address = userStore.addresses.find(a => a.id === selectedAddressId.value)
  if (address) {
    // 返回订单页面
    const pages = Taro.getCurrentPages()
    const prevPage = pages[pages.length - 2]
    if (prevPage) {
      // @ts-ignore
      prevPage.selectedAddress = address
      // @ts-ignore
      prevPage.deliveryType = 'home'
    }
    Taro.navigateBack()
  }
}

// 添加地址
const addAddress = () => {
  Taro.navigateTo({
    url: '/pages/address-edit/address-edit'
  })
}

// 编辑地址
const editAddress = (address) => {
  Taro.navigateTo({
    url: `/pages/address-edit/address-edit?id=${address.id}`
  })
}

// 设为默认
const setDefault = (address) => {
  if (address.isDefault) return
  
  userStore.updateAddress(address.id, { isDefault: true })
  
  Taro.showToast({
    title: '已设为默认地址',
    icon: 'success'
  })
}

// 删除地址
const deleteAddress = (id: number) => {
  deleteTargetId.value = id
  showDeleteDialog.value = true
}

// 确认删除
const confirmDelete = () => {
  if (deleteTargetId.value !== null) {
    userStore.deleteAddress(deleteTargetId.value)
    Taro.showToast({
      title: '删除成功',
      icon: 'success'
    })
  }
  showDeleteDialog.value = false
  deleteTargetId.value = null
}
</script>

<style lang="scss" scoped>
.address-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 160rpx;
}

// 配送方式切换
.delivery-tabs {
  display: flex;
  background-color: #fff;
  padding: 20rpx 30rpx;
  gap: 30rpx;
}

.tab-item {
  flex: 1;
  height: 72rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 36rpx;
  background-color: #f5f5f5;

  text {
    font-size: 28rpx;
    color: #666;
  }

  &.active {
    background-color: #ff6b35;

    text {
      color: #fff;
      font-weight: 500;
    }
  }
}

// 门店列表
.store-list {
  padding: 20rpx;
}

.section-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
  margin-bottom: 20rpx;
  padding: 0 10rpx;
}

.store-item {
  display: flex;
  align-items: flex-start;
  background-color: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  border: 2rpx solid transparent;

  &.active {
    border-color: #ff6b35;
  }
}

.store-info {
  flex: 1;
}

.store-header {
  display: flex;
  align-items: center;
  margin-bottom: 12rpx;
}

.store-name {
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
}

.store-tag {
  font-size: 20rpx;
  color: #ff6b35;
  background-color: #fff0f0;
  padding: 2rpx 12rpx;
  border-radius: 6rpx;
  margin-left: 16rpx;
}

.store-address {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
  margin-bottom: 8rpx;
}

.store-phone {
  font-size: 24rpx;
  color: #999;
}

// 地址列表
.address-list {
  padding: 20rpx;
}

.address-item {
  display: flex;
  align-items: flex-start;
  background-color: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  border: 2rpx solid transparent;

  &.active {
    border-color: #ff6b35;
  }
}

.address-info {
  flex: 1;
}

.address-header {
  display: flex;
  align-items: center;
  margin-bottom: 12rpx;
}

.address-name {
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
}

.address-phone {
  font-size: 28rpx;
  color: #666;
  margin-left: 20rpx;
}

.address-tag {
  font-size: 20rpx;
  color: #ff6b35;
  background-color: #fff0f0;
  padding: 2rpx 12rpx;
  border-radius: 6rpx;
  margin-left: 16rpx;
}

.address-detail {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
}

.address-actions {
  display: flex;
  align-items: center;
  gap: 30rpx;
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid #f5f5f5;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.action-text {
  font-size: 24rpx;
  color: #999;

  &.active {
    color: #ff6b35;
  }
}

// 空状态
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 0;
}

.empty-icon {
  margin-bottom: 30rpx;
}

.empty-text {
  font-size: 30rpx;
  color: #666;
  margin-bottom: 16rpx;
}

.empty-tip {
  font-size: 26rpx;
  color: #999;
}

// 添加按钮
.add-btn-wrapper {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background-color: #fff;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.add-btn {
  height: 80rpx;
  background-color: #ff6b35;
  border-radius: 40rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12rpx;
}

.btn-text {
  font-size: 30rpx;
  color: #fff;
  font-weight: 500;
}

// 确认底部栏
.confirm-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background-color: #fff;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.05);
  gap: 20rpx;
}

.add-new-btn {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 16rpx 24rpx;
  border: 1rpx solid #ff6b35;
  border-radius: 8rpx;

  text {
    font-size: 26rpx;
    color: #ff6b35;
  }
}

.confirm-btn {
  flex: 1;
  height: 72rpx;
  background-color: #ff6b35;
  border-radius: 36rpx;
  display: flex;
  justify-content: center;
  align-items: center;

  text {
    font-size: 28rpx;
    color: #fff;
    font-weight: 500;
  }
}
</style>
