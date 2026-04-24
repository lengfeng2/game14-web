<template>
  <view class="home-page">
    <!-- 顶部搜索栏 -->
    <view class="search-bar">
      <view class="search-input" @click="goToMenu">
        <nut-icon name="search" size="28" color="#999" />
        <text class="search-text">搜索您想要的咖啡</text>
      </view>
    </view>

    <!-- 轮播图 -->
    <swiper
      class="banner-swiper"
      indicator-dots
      autoplay
      circular
    >
      <swiper-item v-for="item in banners" :key="item.id">
        <image :src="item.image" class="banner-image" mode="widthFix" />
      </swiper-item>
    </swiper>

    <!-- 快捷入口 -->
    <view class="quick-actions">
      <view class="action-item" @click="goToMenu">
        <view class="action-icon hot">🔥</view>
        <text class="action-text">热门推荐</text>
      </view>
      <view class="action-item" @click="goToCategory(2)">
        <view class="action-icon coffee">☕</view>
        <text class="action-text">香浓咖啡</text>
      </view>
      <view class="action-item" @click="goToCategory(6)">
        <view class="action-icon dessert">🍰</view>
        <text class="action-text">精致甜点</text>
      </view>
      <view class="action-item" @click="goToCoupon">
        <view class="action-icon coupon">🎫</view>
        <text class="action-text">优惠券</text>
      </view>
    </view>

    <!-- 热门商品 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">🔥 热门推荐</text>
        <text class="section-more" @click="goToMenu">查看更多 ></text>
      </view>
      <view class="goods-list">
        <view
          class="goods-card"
          v-for="goods in hotGoods"
          :key="goods.id"
          @click="goToGoodsDetail(goods.id)"
        >
          <image :src="goods.image" class="goods-image" mode="aspectFill" />
          <view class="goods-info">
            <text class="goods-name">{{ goods.name }}</text>
            <text class="goods-desc">{{ goods.description }}</text>
            <view class="goods-price-row">
              <text class="goods-price">¥{{ goods.price }}</text>
              <text class="goods-original-price" v-if="goods.originalPrice > goods.price">¥{{ goods.originalPrice }}</text>
            </view>
          </view>
          <view class="add-btn" @click.stop="quickAddToCart(goods)">
            <nut-icon name="plus" size="32" color="#fff" />
          </view>
        </view>
      </view>
    </view>

    <!-- 新品上市 -->
    <view class="section" v-if="newGoods.length > 0">
      <view class="section-header">
        <text class="section-title">✨ 新品上市</text>
        <text class="section-more" @click="goToMenu">查看更多 ></text>
      </view>
      <view class="new-goods-scroll">
        <scroll-view scroll-x class="new-goods-container">
          <view
            class="new-goods-item"
            v-for="goods in newGoods"
            :key="goods.id"
            @click="goToGoodsDetail(goods.id)"
          >
            <image :src="goods.image" class="new-goods-image" mode="aspectFill" />
            <view class="new-badge">新品</view>
            <text class="new-goods-name">{{ goods.name }}</text>
            <text class="new-goods-price">¥{{ goods.price }}</text>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- 积分提示 -->
    <view class="points-tip" v-if="userStore.user">
      <view class="points-info">
        <text class="points-label">我的积分</text>
        <text class="points-value">{{ userStore.user.points }}</text>
      </view>
      <view class="points-rule">
        <text class="rule-text">消费1元=1积分，积分可抵现</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Taro from '@tarojs/taro'
import { useUserStore } from '@/store/user'
import { useGoodsStore } from '@/store/goods'
import { useCartStore } from '@/store/cart'

const userStore = useUserStore()
const goodsStore = useGoodsStore()
const cartStore = useCartStore()

// 轮播图数据
const banners = ref([
  {
    id: 1,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=coffee%20shop%20banner%20warm%20cozy%20atmosphere%20coffee%20beans%20cup%20art&image_size=landscape_16_9'
  },
  {
    id: 2,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=special%20coffee%20drinks%20promotion%20banner%20colorful%20appetizing&image_size=landscape_16_9'
  },
  {
    id: 3,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=desserts%20and%20pastries%20coffee%20shop%20banner%20delicious%20treats&image_size=landscape_16_9'
  }
])

// 热门商品
const hotGoods = computed(() => {
  return goodsStore.getRecommendGoods()
})

// 新品
const newGoods = computed(() => {
  return goodsStore.getNewGoods()
})

// 页面加载
onMounted(() => {
  userStore.init()
  goodsStore.init()
  cartStore.init()
})

// 快速加入购物车（使用默认规格）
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

// 跳转方法
const goToMenu = () => {
  Taro.switchTab({
    url: '/pages/menu/menu'
  })
}

const goToCategory = (categoryId: number) => {
  goodsStore.setCurrentCategory(categoryId)
  Taro.switchTab({
    url: '/pages/menu/menu'
  })
}

const goToGoodsDetail = (id: number) => {
  Taro.navigateTo({
    url: `/pages/goods-detail/goods-detail?id=${id}`
  })
}

const goToCoupon = () => {
  Taro.navigateTo({
    url: '/pages/coupon/coupon'
  })
}
</script>

<style lang="scss" scoped>
.home-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 100rpx;
}

.search-bar {
  padding: 20rpx 30rpx;
  background-color: #fff;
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

.banner-swiper {
  width: 100%;
  height: 300rpx;
}

.banner-image {
  width: 100%;
  height: 100%;
}

.quick-actions {
  display: flex;
  justify-content: space-around;
  padding: 30rpx;
  background-color: #fff;
  margin-top: 20rpx;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.action-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 36rpx;
  margin-bottom: 12rpx;
}

.action-icon.hot {
  background-color: #fff0f0;
}

.action-icon.coffee {
  background-color: #fff7e6;
}

.action-icon.dessert {
  background-color: #f9f0ff;
}

.action-icon.coupon {
  background-color: #e6f7ff;
}

.action-text {
  font-size: 24rpx;
  color: #333;
}

.section {
  margin-top: 20rpx;
  padding: 0 20rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.section-more {
  font-size: 26rpx;
  color: #999;
}

.goods-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.goods-card {
  display: flex;
  background-color: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  position: relative;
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
  justify-content: space-between;
}

.goods-name {
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
}

.goods-desc {
  font-size: 24rpx;
  color: #999;
  margin-top: 8rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.goods-price-row {
  display: flex;
  align-items: baseline;
  margin-top: 12rpx;
}

.goods-price {
  font-size: 32rpx;
  font-weight: 600;
  color: #ff6b35;
}

.goods-original-price {
  font-size: 24rpx;
  color: #999;
  text-decoration: line-through;
  margin-left: 12rpx;
}

.add-btn {
  position: absolute;
  right: 20rpx;
  bottom: 20rpx;
  width: 56rpx;
  height: 56rpx;
  background-color: #ff6b35;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.new-goods-scroll {
  margin-top: 10rpx;
}

.new-goods-container {
  white-space: nowrap;
  display: flex;
  padding-bottom: 20rpx;
}

.new-goods-item {
  display: inline-block;
  width: 280rpx;
  margin-right: 20rpx;
  background-color: #fff;
  border-radius: 16rpx;
  padding: 16rpx;
  position: relative;
  vertical-align: top;
}

.new-goods-image {
  width: 100%;
  height: 200rpx;
  border-radius: 12rpx;
}

.new-badge {
  position: absolute;
  top: 16rpx;
  left: 16rpx;
  background-color: #ff6b35;
  color: #fff;
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
}

.new-goods-name {
  font-size: 26rpx;
  color: #333;
  margin-top: 12rpx;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.new-goods-price {
  font-size: 28rpx;
  font-weight: 600;
  color: #ff6b35;
  margin-top: 8rpx;
  display: block;
}

.points-tip {
  margin: 20rpx;
  background: linear-gradient(135deg, #ff6b35, #ff9500);
  border-radius: 16rpx;
  padding: 30rpx;
}

.points-info {
  display: flex;
  align-items: baseline;
}

.points-label {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.8);
}

.points-value {
  font-size: 48rpx;
  font-weight: 600;
  color: #fff;
  margin-left: 16rpx;
}

.points-rule {
  margin-top: 12rpx;
}

.rule-text {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.7);
}
</style>
