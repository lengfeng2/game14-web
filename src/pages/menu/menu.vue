<template>
  <view class="menu-page">
    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input">
        <nut-icon name="search" size="28" color="#999" />
        <text class="search-text">搜索商品</text>
      </view>
    </view>

    <view class="menu-container">
      <!-- 左侧分类 -->
      <scroll-view scroll-y class="category-sidebar">
        <view
          class="category-item"
          :class="{ active: goodsStore.currentCategoryId === category.id }"
          v-for="category in goodsStore.categories"
          :key="category.id"
          @click="selectCategory(category.id)"
        >
          <text class="category-icon">{{ category.icon }}</text>
          <text class="category-name">{{ category.name }}</text>
          <view class="active-bar" v-if="goodsStore.currentCategoryId === category.id"></view>
        </view>
      </scroll-view>

      <!-- 右侧商品列表 -->
      <scroll-view scroll-y class="goods-container">
        <view class="category-title">{{ goodsStore.currentCategory.name }}</view>

        <view class="goods-list">
          <view
            class="goods-item"
            v-for="goods in goodsStore.currentGoodsList"
            :key="goods.id"
            @click="goToGoodsDetail(goods.id)"
          >
            <view class="goods-image-wrapper">
              <image :src="goods.image" class="goods-image" mode="aspectFill" />
              <view class="goods-tags">
                <text class="tag tag-hot" v-if="goods.isHot">热</text>
                <text class="tag tag-new" v-if="goods.isNew">新</text>
              </view>
            </view>

            <view class="goods-info">
              <view class="goods-name-row">
                <text class="goods-name">{{ goods.name }}</text>
              </view>
              <text class="goods-desc">{{ goods.description }}</text>
              <text class="goods-sales">月售{{ goods.sales }}份</text>
              
              <view class="goods-bottom">
                <view class="price-row">
                  <text class="price">¥{{ goods.price }}</text>
                  <text class="original-price" v-if="goods.originalPrice > goods.price">¥{{ goods.originalPrice }}</text>
                </view>
                <view class="add-btn" @click.stop="quickAddToCart(goods)">
                  <nut-icon name="plus" size="32" color="#fff" />
                </view>
              </view>
            </view>
          </view>

          <view class="empty-state" v-if="goodsStore.currentGoodsList.length === 0">
            <text class="empty-text">该分类暂无商品</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 购物车底部栏 -->
    <view class="cart-bar" v-if="cartStore.totalCount > 0">
      <view class="cart-icon-wrapper" @click="goToCart">
        <view class="cart-icon">
          <nut-icon name="shopping-cart" size="44" color="#fff" />
          <view class="cart-badge">{{ cartStore.totalCount }}</view>
        </view>
        <text class="cart-text">购物车</text>
      </view>

      <view class="price-info">
        <text class="total-label">合计：</text>
        <text class="total-price">¥{{ cartStore.totalPrice.toFixed(2) }}</text>
      </view>

      <view class="go-pay-btn" @click="goToCart">
        <text>去结算</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onMounted, onShow } from 'vue'
import Taro from '@tarojs/taro'
import { useGoodsStore } from '@/store/goods'
import { useCartStore } from '@/store/cart'

const goodsStore = useGoodsStore()
const cartStore = useCartStore()

// 选择分类
const selectCategory = (id: number) => {
  goodsStore.setCurrentCategory(id)
}

// 快速加入购物车
const quickAddToCart = (goods) => {
  const defaultSpec = goods.specs[0]
  const defaultSweetness = goods.sweetnessOptions[0]
  
  cartStore.addItem({
    goodsId: goods.id,
    name: goods.name,
    image: goods.image,
    price: defaultSpec.price,
    originalPrice: defaultSpec.originalPrice,
    count: 1,
    spec: defaultSpec.name,
    sweetness: defaultSweetness,
    remark: ''
  })
  
  Taro.showToast({
    title: '已加入购物车',
    icon: 'success'
  })
}

// 跳转商品详情
const goToGoodsDetail = (id: number) => {
  Taro.navigateTo({
    url: `/pages/goods-detail/goods-detail?id=${id}`
  })
}

// 跳转购物车
const goToCart = () => {
  Taro.switchTab({
    url: '/pages/cart/cart'
  })
}

onMounted(() => {
  cartStore.init()
})

onShow(() => {
  cartStore.init()
})
</script>

<style lang="scss" scoped>
.menu-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
  padding-bottom: 120rpx;
}

.search-bar {
  padding: 20rpx 30rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #eee;
}

.search-input {
  display: flex;
  align-items: center;
  background-color: #f5f5f5;
  padding: 16rpx 24rpx;
  border-radius: 40rpx;
}

.search-text {
  margin-left: 16rpx;
  font-size: 26rpx;
  color: #999;
}

.menu-container {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.category-sidebar {
  width: 180rpx;
  height: 100%;
  background-color: #fafafa;
}

.category-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30rpx 0;
  background-color: #fafafa;
  transition: all 0.3s;

  &.active {
    background-color: #fff;

    .category-name {
      color: #ff6b35;
      font-weight: 600;
    }

    .active-bar {
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 6rpx;
      height: 32rpx;
      background-color: #ff6b35;
      border-radius: 0 6rpx 6rpx 0;
    }
  }
}

.category-icon {
  font-size: 32rpx;
  margin-bottom: 8rpx;
}

.category-name {
  font-size: 24rpx;
  color: #333;
}

.goods-container {
  flex: 1;
  height: 100%;
  background-color: #fff;
  padding: 0 20rpx;
}

.category-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.goods-list {
  padding-bottom: 20rpx;
}

.goods-item {
  display: flex;
  padding: 24rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.goods-image-wrapper {
  position: relative;
  width: 180rpx;
  height: 180rpx;
  flex-shrink: 0;
}

.goods-image {
  width: 100%;
  height: 100%;
  border-radius: 12rpx;
}

.goods-tags {
  position: absolute;
  top: 8rpx;
  left: 8rpx;
  display: flex;
  gap: 8rpx;
}

.tag {
  font-size: 20rpx;
  padding: 2rpx 8rpx;
  border-radius: 4rpx;

  &.tag-hot {
    background-color: #ff4d4f;
    color: #fff;
  }

  &.tag-new {
    background-color: #52c41a;
    color: #fff;
  }
}

.goods-info {
  flex: 1;
  margin-left: 20rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.goods-name-row {
  display: flex;
  align-items: center;
}

.goods-name {
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.goods-desc {
  font-size: 24rpx;
  color: #999;
  margin-top: 8rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.goods-sales {
  font-size: 22rpx;
  color: #999;
  margin-top: 8rpx;
}

.goods-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12rpx;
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

.add-btn {
  width: 56rpx;
  height: 56rpx;
  background-color: #ff6b35;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.empty-state {
  padding: 80rpx 0;
  text-align: center;
}

.empty-text {
  font-size: 26rpx;
  color: #999;
}

.cart-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  background-color: #fff;
  padding: 16rpx 30rpx;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.05);
  z-index: 100;
}

.cart-icon-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-right: 30rpx;
}

.cart-icon {
  position: relative;
  width: 80rpx;
  height: 80rpx;
  background-color: #ff6b35;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.cart-badge {
  position: absolute;
  top: -8rpx;
  right: -8rpx;
  min-width: 36rpx;
  height: 36rpx;
  background-color: #ff4d4f;
  color: #fff;
  font-size: 20rpx;
  border-radius: 18rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0 8rpx;
}

.cart-text {
  font-size: 20rpx;
  color: #666;
  margin-top: 6rpx;
}

.price-info {
  flex: 1;
  display: flex;
  align-items: baseline;
}

.total-label {
  font-size: 26rpx;
  color: #666;
}

.total-price {
  font-size: 36rpx;
  font-weight: 600;
  color: #ff6b35;
  margin-left: 8rpx;
}

.go-pay-btn {
  height: 72rpx;
  background-color: #ff6b35;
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
</style>
