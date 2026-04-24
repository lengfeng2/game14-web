<template>
  <view class="cart-page">
    <!-- 购物车为空 -->
    <view class="empty-container" v-if="cartStore.items.length === 0">
      <view class="empty-icon">
        <nut-icon name="shopping-cart" size="120" color="#ddd" />
      </view>
      <text class="empty-text">购物车空空如也</text>
      <text class="empty-tip">快去选购心仪的商品吧~</text>
      <nut-button type="primary" size="large" @click="goToMenu" class="go-shopping-btn">
        去逛逛
      </nut-button>
    </view>

    <!-- 购物车有商品 -->
    <view class="cart-content" v-else>
      <!-- 顶部编辑栏 -->
      <view class="edit-bar">
        <view class="edit-left" @click="toggleSelectAll">
          <nut-checkbox v-model="cartStore.allSelected" shape="round" />
          <text class="select-all-text">全选</text>
        </view>
        <view class="edit-right">
          <text class="edit-text" @click="isEditMode = !isEditMode">
            {{ isEditMode ? '完成' : '编辑' }}
          </text>
        </view>
      </view>

      <!-- 商品列表 -->
      <scroll-view scroll-y class="goods-list">
        <view
          class="goods-item"
          v-for="item in cartStore.items"
          :key="item.id"
        >
          <!-- 选择框 -->
          <view class="item-checkbox" @click="toggleSelect(item.id)">
            <nut-checkbox v-model="item.selected" shape="round" />
          </view>

          <!-- 商品图片 -->
          <image :src="item.image" class="goods-image" mode="aspectFill" @click="goToGoodsDetail(item.goodsId)" />

          <!-- 商品信息 -->
          <view class="goods-info" @click="goToGoodsDetail(item.goodsId)">
            <text class="goods-name">{{ item.name }}</text>
            <view class="goods-specs">
              <text class="spec-tag">{{ item.spec }}</text>
              <text class="spec-tag" v-if="item.sweetness">{{ item.sweetness }}</text>
            </view>
            <text class="goods-remark" v-if="item.remark">备注：{{ item.remark }}</text>
            
            <view class="goods-bottom">
              <view class="price-row">
                <text class="price">¥{{ item.price }}</text>
                <text class="original-price" v-if="item.originalPrice > item.price">¥{{ item.originalPrice }}</text>
              </view>

              <!-- 数量选择器 -->
              <view class="quantity-wrapper">
                <nut-stepper
                  v-model="item.count"
                  :min="1"
                  :max="99"
                  @change="handleQuantityChange(item, $event)"
                />
              </view>
            </view>
          </view>

          <!-- 删除按钮 -->
          <view class="delete-btn" v-if="isEditMode" @click="handleDelete(item.id)">
            <nut-icon name="trash" size="36" color="#fff" />
          </view>
        </view>
      </scroll-view>

      <!-- 底部结算栏 -->
      <view class="bottom-bar safe-area-bottom">
        <view class="bar-left" @click="toggleSelectAll">
          <nut-checkbox v-model="cartStore.allSelected" shape="round" />
          <text class="select-text">全选</text>
        </view>

        <view class="bar-center">
          <view class="price-info">
            <text class="total-text">合计：</text>
            <text class="total-price">¥{{ cartStore.totalPrice.toFixed(2) }}</text>
          </view>
          <text class="discount-tip" v-if="cartStore.selectedItems.length > 0">
            已选{{ cartStore.selectedItems.length }}件商品
          </text>
        </view>

        <view class="bar-right">
          <!-- 编辑模式下的删除按钮 -->
          <view
            class="delete-all-btn"
            v-if="isEditMode && cartStore.selectedItems.length > 0"
            @click="handleDeleteSelected"
          >
            <text>删除</text>
          </view>

          <!-- 结算按钮 -->
          <view
            class="settle-btn"
            :class="{ disabled: cartStore.selectedItems.length === 0 }"
            v-else
            @click="handleSettle"
          >
            <text>去结算({{ cartStore.selectedItems.length }})</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 删除确认弹窗 -->
    <nut-dialog
      v-model:visible="showDeleteDialog"
      title="确认删除"
      content="确定要删除选中的商品吗？"
      @confirm="confirmDelete"
      @cancel="showDeleteDialog = false"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, onShow } from 'vue'
import Taro from '@tarojs/taro'
import { useCartStore } from '@/store/cart'
import { useUserStore } from '@/store/user'

const cartStore = useCartStore()
const userStore = useUserStore()

const isEditMode = ref(false)
const showDeleteDialog = ref(false)
const deleteTargetId = ref<number | null>(null)
const isDeleteAll = ref(false)

// 页面显示时初始化
onShow(() => {
  cartStore.init()
  userStore.init()
  isEditMode.value = false
})

// 切换全选
const toggleSelectAll = () => {
  cartStore.toggleSelectAll()
}

// 切换单个选中
const toggleSelect = (id: number) => {
  cartStore.toggleSelect(id)
}

// 数量变化
const handleQuantityChange = (item, value) => {
  cartStore.updateCount(item.id, value)
}

// 删除单个商品
const handleDelete = (id: number) => {
  deleteTargetId.value = id
  isDeleteAll.value = false
  showDeleteDialog.value = true
}

// 删除选中的商品
const handleDeleteSelected = () => {
  deleteTargetId.value = null
  isDeleteAll.value = true
  showDeleteDialog.value = true
}

// 确认删除
const confirmDelete = () => {
  if (isDeleteAll.value) {
    // 删除所有选中的
    cartStore.selectedItems.forEach(item => {
      cartStore.removeItem(item.id)
    })
  } else if (deleteTargetId.value !== null) {
    cartStore.removeItem(deleteTargetId.value)
  }
  
  showDeleteDialog.value = false
  deleteTargetId.value = null
}

// 结算
const handleSettle = () => {
  if (cartStore.selectedItems.length === 0) {
    Taro.showToast({
      title: '请选择要结算的商品',
      icon: 'none'
    })
    return
  }

  // 检查是否登录
  if (!userStore.isLoggedIn) {
    Taro.showModal({
      title: '温馨提示',
      content: '您还未登录，是否前往登录？',
      success: (res) => {
        if (res.confirm) {
          Taro.navigateTo({
            url: '/pages/login/login'
          })
        }
      }
    })
    return
  }

  // 跳转到结算页
  Taro.navigateTo({
    url: '/pages/order/order'
  })
}

// 跳转商品详情
const goToGoodsDetail = (id: number) => {
  Taro.navigateTo({
    url: `/pages/goods-detail/goods-detail?id=${id}`
  })
}

// 跳转菜单
const goToMenu = () => {
  Taro.switchTab({
    url: '/pages/menu/menu'
  })
}
</script>

<style lang="scss" scoped>
.cart-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 100rpx;
}

.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 200rpx 0;
}

.empty-icon {
  margin-bottom: 40rpx;
}

.empty-text {
  font-size: 32rpx;
  color: #666;
  margin-bottom: 16rpx;
}

.empty-tip {
  font-size: 26rpx;
  color: #999;
  margin-bottom: 40rpx;
}

.go-shopping-btn {
  width: 300rpx;
  height: 80rpx;
  border-radius: 40rpx;
}

.cart-content {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 20rpx);
}

.edit-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 30rpx;
  background-color: #fff;
}

.edit-left {
  display: flex;
  align-items: center;
}

.select-all-text {
  font-size: 28rpx;
  color: #333;
  margin-left: 12rpx;
}

.edit-text {
  font-size: 28rpx;
  color: #ff6b35;
}

.goods-list {
  flex: 1;
  padding: 20rpx;
  overflow-y: auto;
}

.goods-item {
  display: flex;
  align-items: center;
  background-color: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.item-checkbox {
  margin-right: 20rpx;
}

.goods-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  margin-right: 20rpx;
}

.goods-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.goods-name {
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.goods-specs {
  display: flex;
  gap: 12rpx;
  margin-top: 12rpx;
}

.spec-tag {
  font-size: 22rpx;
  color: #666;
  background-color: #f5f5f5;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
}

.goods-remark {
  font-size: 22rpx;
  color: #999;
  margin-top: 8rpx;
}

.goods-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16rpx;
}

.price-row {
  display: flex;
  align-items: baseline;
}

.price {
  font-size: 32rpx;
  font-weight: 600;
  color: #ff6b35;
}

.original-price {
  font-size: 24rpx;
  color: #999;
  text-decoration: line-through;
  margin-left: 12rpx;
}

.quantity-wrapper {
  margin-left: 20rpx;
}

.delete-btn {
  width: 60rpx;
  height: 60rpx;
  background-color: #ff4d4f;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-left: 20rpx;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #fff;
  padding: 16rpx 30rpx;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.05);
  z-index: 100;
}

.bar-left {
  display: flex;
  align-items: center;
}

.select-text {
  font-size: 28rpx;
  color: #333;
  margin-left: 12rpx;
}

.bar-center {
  flex: 1;
  text-align: right;
  margin-right: 20rpx;
}

.price-info {
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
}

.total-text {
  font-size: 26rpx;
  color: #333;
}

.total-price {
  font-size: 36rpx;
  font-weight: 600;
  color: #ff6b35;
  margin-left: 8rpx;
}

.discount-tip {
  font-size: 22rpx;
  color: #999;
  margin-top: 4rpx;
}

.bar-right {
  display: flex;
  align-items: center;
}

.delete-all-btn {
  height: 72rpx;
  background-color: #ff4d4f;
  border-radius: 36rpx;
  padding: 0 40rpx;
  display: flex;
  justify-content: center;
  align-items: center;

  text {
    font-size: 28rpx;
    color: #fff;
  }
}

.settle-btn {
  height: 72rpx;
  background-color: #ff6b35;
  border-radius: 36rpx;
  padding: 0 40rpx;
  display: flex;
  justify-content: center;
  align-items: center;

  &.disabled {
    background-color: #ccc;
  }

  text {
    font-size: 28rpx;
    color: #fff;
  }
}
</style>
