<template>
  <view class="goods-detail-page">
    <!-- 商品图片 -->
    <view class="goods-image-container">
      <image :src="goods?.image" class="goods-image" mode="aspectFill" />
    </view>

    <!-- 商品信息 -->
    <view class="goods-info-card">
      <view class="price-row">
        <text class="current-price">¥{{ currentSpec?.price || goods?.price }}</text>
        <text class="original-price" v-if="currentSpec?.originalPrice > currentSpec?.price">¥{{ currentSpec?.originalPrice }}</text>
        <text class="sales-text">月售{{ goods?.sales }}份</text>
      </view>

      <view class="name-row">
        <text class="goods-name">{{ goods?.name }}</text>
        <view class="tags">
          <text class="tag tag-hot" v-if="goods?.isHot">热卖</text>
          <text class="tag tag-new" v-if="goods?.isNew">新品</text>
        </view>
      </view>

      <text class="goods-desc">{{ goods?.description }}</text>

      <!-- 已选规格 -->
      <view class="selected-spec" v-if="selectedSpecName || selectedSweetness" @click="showSpecPopup = true">
        <text class="spec-label">已选规格</text>
        <view class="spec-value">
          <text>{{ selectedSpecName }}</text>
          <text v-if="selectedSpecName && selectedSweetness"> · </text>
          <text>{{ selectedSweetness }}</text>
          <nut-icon name="arrow-right" size="24" color="#999" />
        </view>
      </view>
    </view>

    <!-- 商品详情 -->
    <view class="detail-section">
      <view class="section-title">商品详情</view>
      <view class="detail-content">
        <image :src="goods?.image" class="detail-image" mode="widthFix" />
        <text class="detail-text">{{ goods?.description }}</text>
        <view class="spec-list">
          <view class="spec-item" v-for="spec in goods?.specs" :key="spec.name">
            <text class="spec-name">{{ spec.name }}</text>
            <text class="spec-price">¥{{ spec.price }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar safe-area-bottom">
      <view class="action-left">
        <view class="action-item" @click="goToCart">
          <nut-icon name="shopping-cart" size="40" color="#666" />
          <text class="action-text">购物车</text>
          <view class="cart-badge" v-if="cartStore.totalCount > 0">{{ cartStore.totalCount }}</view>
        </view>
        <view class="action-item" @click="goToHome">
          <nut-icon name="home" size="40" color="#666" />
          <text class="action-text">首页</text>
        </view>
      </view>

      <view class="action-right">
        <view class="btn btn-add" @click="handleAddToCart">
          <text>加入购物车</text>
        </view>
        <view class="btn btn-buy" @click="handleBuyNow">
          <text>立即购买</text>
        </view>
      </view>
    </view>

    <!-- 规格选择弹窗 -->
    <nut-popup
      v-model:visible="showSpecPopup"
      position="bottom"
      round
      :style="{ height: '70%' }"
    >
      <view class="spec-popup">
        <!-- 弹窗头部 -->
        <view class="popup-header">
          <view class="header-left">
            <image :src="goods?.image" class="header-image" mode="aspectFill" />
            <view class="header-info">
              <text class="header-price">¥{{ currentSpec?.price || goods?.price }}</text>
              <text class="header-original-price" v-if="currentSpec?.originalPrice > currentSpec?.price">¥{{ currentSpec?.originalPrice }}</text>
              <text class="header-spec">已选：{{ selectedSpecName || '请选择规格' }} {{ selectedSweetness ? ' · ' + selectedSweetness : '' }}</text>
            </view>
          </view>
          <nut-icon name="close" size="32" color="#999" @click="showSpecPopup = false" />
        </view>

        <!-- 规格选择 -->
        <scroll-view scroll-y class="spec-content">
          <!-- 杯型/规格 -->
          <view class="spec-group">
            <view class="spec-group-title">杯型规格</view>
            <view class="spec-options">
              <view
                class="spec-option"
                :class="{ active: selectedSpecIndex === index }"
                v-for="(spec, index) in goods?.specs"
                :key="index"
                @click="selectSpec(index)"
              >
                <text class="option-name">{{ spec.name }}</text>
                <text class="option-price" v-if="spec.price !== goods?.specs[0]?.price">+¥{{ spec.price - goods?.specs[0].price }}</text>
              </view>
            </view>
          </view>

          <!-- 甜度 -->
          <view class="spec-group" v-if="goods?.sweetnessOptions?.length > 1">
            <view class="spec-group-title">甜度选择</view>
            <view class="spec-options">
              <view
                class="spec-option"
                :class="{ active: selectedSweetness === sweetness }"
                v-for="sweetness in goods?.sweetnessOptions"
                :key="sweetness"
                @click="selectSweetness(sweetness)"
              >
                <text class="option-name">{{ sweetness }}</text>
              </view>
            </view>
          </view>

          <!-- 备注 -->
          <view class="spec-group">
            <view class="spec-group-title">备注信息（选填）</view>
            <nut-textarea
              v-model="remark"
              placeholder="请输入备注信息，如：少冰、去糖等"
              :max-length="100"
              :show-count="true"
              class="remark-textarea"
            />
          </view>

          <!-- 数量选择 -->
          <view class="spec-group">
            <view class="spec-group-title">购买数量</view>
            <view class="quantity-selector">
              <nut-stepper
                v-model="quantity"
                :min="1"
                :max="99"
                button-size="36"
              />
            </view>
          </view>
        </scroll-view>

        <!-- 底部确认按钮 -->
        <view class="popup-footer">
          <nut-button
            type="primary"
            block
            :disabled="!selectedSpecName"
            @click="confirmSpec"
            class="confirm-btn"
          >
            {{ popupMode === 'cart' ? '加入购物车' : '立即购买' }}
          </nut-button>
        </view>
      </view>
    </nut-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Taro from '@tarojs/taro'
import { useGoodsStore } from '@/store/goods'
import { useCartStore } from '@/store/cart'

const goodsStore = useGoodsStore()
const cartStore = useCartStore()

const goodsId = ref(0)
const goods = ref(null)

// 规格选择
const showSpecPopup = ref(false)
const popupMode = ref<'cart' | 'buy'>('cart')
const selectedSpecIndex = ref(0)
const selectedSweetness = ref('')
const remark = ref('')
const quantity = ref(1)

// 当前选中的规格
const currentSpec = computed(() => {
  return goods.value?.specs?.[selectedSpecIndex.value]
})

const selectedSpecName = computed(() => {
  return currentSpec.value?.name || ''
})

// 页面加载
onMounted(() => {
  const pages = Taro.getCurrentPages()
  const currentPage = pages[pages.length - 1]
  goodsId.value = parseInt(currentPage.options?.id || '0')
  
  goods.value = goodsStore.getGoodsById(goodsId.value)
  
  // 默认选择第一个甜度
  if (goods.value?.sweetnessOptions?.length > 0) {
    selectedSweetness.value = goods.value.sweetnessOptions[0]
  }
  
  cartStore.init()
})

// 选择规格
const selectSpec = (index: number) => {
  selectedSpecIndex.value = index
}

// 选择甜度
const selectSweetness = (sweetness: string) => {
  selectedSweetness.value = sweetness
}

// 打开规格弹窗
const openSpecPopup = (mode: 'cart' | 'buy') => {
  popupMode.value = mode
  showSpecPopup.value = true
}

// 确认规格选择
const confirmSpec = () => {
  if (!selectedSpecName.value) {
    Taro.showToast({
      title: '请选择规格',
      icon: 'none'
    })
    return
  }

  if (popupMode.value === 'cart') {
    addToCart()
  } else {
    buyNow()
  }

  showSpecPopup.value = false
}

// 加入购物车
const addToCart = () => {
  cartStore.addItem({
    goodsId: goods.value.id,
    name: goods.value.name,
    image: goods.value.image,
    price: currentSpec.value.price,
    originalPrice: currentSpec.value.originalPrice,
    count: quantity.value,
    spec: selectedSpecName.value,
    sweetness: selectedSweetness.value,
    remark: remark.value
  })

  Taro.showToast({
    title: '已加入购物车',
    icon: 'success'
  })
}

// 立即购买
const buyNow = () => {
  // 先加入购物车
  cartStore.addItem({
    goodsId: goods.value.id,
    name: goods.value.name,
    image: goods.value.image,
    price: currentSpec.value.price,
    originalPrice: currentSpec.value.originalPrice,
    count: quantity.value,
    spec: selectedSpecName.value,
    sweetness: selectedSweetness.value,
    remark: remark.value
  })

  // 选中刚添加的商品
  const newItem = cartStore.items[cartStore.items.length - 1]
  if (newItem) {
    cartStore.toggleSelectAll() // 先取消全选
    newItem.selected = true
  }

  // 跳转到购物车
  Taro.switchTab({
    url: '/pages/cart/cart'
  })
}

// 点击加入购物车按钮
const handleAddToCart = () => {
  openSpecPopup('cart')
}

// 点击立即购买按钮
const handleBuyNow = () => {
  openSpecPopup('buy')
}

// 跳转购物车
const goToCart = () => {
  Taro.switchTab({
    url: '/pages/cart/cart'
  })
}

// 跳转首页
const goToHome = () => {
  Taro.switchTab({
    url: '/pages/index/index'
  })
}
</script>

<style lang="scss" scoped>
.goods-detail-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 120rpx;
}

.goods-image-container {
  width: 100%;
  height: 600rpx;
  background-color: #fff;
}

.goods-image {
  width: 100%;
  height: 100%;
}

.goods-info-card {
  background-color: #fff;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.price-row {
  display: flex;
  align-items: baseline;
  margin-bottom: 20rpx;
}

.current-price {
  font-size: 40rpx;
  font-weight: 600;
  color: #ff6b35;
}

.original-price {
  font-size: 26rpx;
  color: #999;
  text-decoration: line-through;
  margin-left: 16rpx;
}

.sales-text {
  font-size: 24rpx;
  color: #999;
  margin-left: auto;
}

.name-row {
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;
}

.goods-name {
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
  flex: 1;
}

.tags {
  display: flex;
  gap: 12rpx;
  margin-left: 16rpx;
}

.tag {
  font-size: 22rpx;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;

  &.tag-hot {
    background-color: #fff0f0;
    color: #ff4d4f;
  }

  &.tag-new {
    background-color: #f0f7ff;
    color: #409eff;
  }
}

.goods-desc {
  font-size: 26rpx;
  color: #666;
  line-height: 1.6;
}

.selected-spec {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 24rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid #f5f5f5;
}

.spec-label {
  font-size: 28rpx;
  color: #333;
}

.spec-value {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  color: #666;
}

.detail-section {
  background-color: #fff;
  padding: 30rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 24rpx;
}

.detail-content {
  display: flex;
  flex-direction: column;
}

.detail-image {
  width: 100%;
  border-radius: 12rpx;
  margin-bottom: 20rpx;
}

.detail-text {
  font-size: 26rpx;
  color: #666;
  line-height: 1.8;
}

.spec-list {
  margin-top: 30rpx;
  background-color: #fafafa;
  border-radius: 12rpx;
  padding: 20rpx;
}

.spec-item {
  display: flex;
  justify-content: space-between;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #eee;

  &:last-child {
    border-bottom: none;
  }
}

.spec-name {
  font-size: 26rpx;
  color: #333;
}

.spec-price {
  font-size: 26rpx;
  color: #ff6b35;
  font-weight: 500;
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

.action-left {
  display: flex;
  gap: 40rpx;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.action-text {
  font-size: 22rpx;
  color: #666;
  margin-top: 6rpx;
}

.cart-badge {
  position: absolute;
  top: -8rpx;
  right: -16rpx;
  min-width: 32rpx;
  height: 32rpx;
  background-color: #ff4d4f;
  color: #fff;
  font-size: 20rpx;
  border-radius: 16rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0 8rpx;
}

.action-right {
  display: flex;
  gap: 20rpx;
}

.btn {
  height: 72rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 36rpx;
  padding: 0 40rpx;

  text {
    font-size: 28rpx;
  }
}

.btn-add {
  background-color: #fff0f0;
  color: #ff6b35;
  border: 1rpx solid #ff6b35;
}

.btn-buy {
  background-color: #ff6b35;
  color: #fff;
}

// 规格弹窗样式
.spec-popup {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.header-left {
  display: flex;
  flex: 1;
}

.header-image {
  width: 140rpx;
  height: 140rpx;
  border-radius: 12rpx;
  margin-right: 20rpx;
}

.header-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.header-price {
  font-size: 36rpx;
  font-weight: 600;
  color: #ff6b35;
}

.header-original-price {
  font-size: 24rpx;
  color: #999;
  text-decoration: line-through;
  margin-left: 12rpx;
}

.header-spec {
  font-size: 24rpx;
  color: #666;
  margin-top: 12rpx;
}

.spec-content {
  flex: 1;
  padding: 30rpx;
  overflow-y: auto;
}

.spec-group {
  margin-bottom: 40rpx;
}

.spec-group-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
  margin-bottom: 20rpx;
}

.spec-options {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.spec-option {
  padding: 16rpx 32rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  gap: 8rpx;

  &.active {
    background-color: #fff0f0;
    border: 1rpx solid #ff6b35;
  }
}

.option-name {
  font-size: 26rpx;
  color: #333;
}

.option-price {
  font-size: 24rpx;
  color: #ff6b35;
}

.remark-textarea {
  width: 100%;
}

.quantity-selector {
  display: flex;
  justify-content: flex-start;
}

.popup-footer {
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid #f5f5f5;
}

.confirm-btn {
  height: 80rpx;
  border-radius: 40rpx;
  font-size: 30rpx;
}
</style>
