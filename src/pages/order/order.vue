<template>
  <view class="order-page">
    <!-- 配送方式 -->
    <view class="section-card">
      <view class="section-header">
        <text class="section-title">配送方式</text>
      </view>
      <view class="delivery-options">
        <view
          class="delivery-item"
          :class="{ active: deliveryType === 'pickup' }"
          @click="deliveryType = 'pickup'"
        >
          <view class="delivery-icon">
            <nut-icon name="location" size="40" color="#ff6b35" />
          </view>
          <view class="delivery-info">
            <text class="delivery-name">到店自提</text>
            <text class="delivery-desc">选择门店，到店自取</text>
          </view>
          <nut-radio v-model:checked="deliveryType === 'pickup'" value="pickup" />
        </view>

        <view
          class="delivery-item"
          :class="{ active: deliveryType === 'home' }"
          @click="deliveryType = 'home'"
        >
          <view class="delivery-icon">
            <nut-icon name="service" size="40" color="#ff6b35" />
          </view>
          <view class="delivery-info">
            <text class="delivery-name">配送到家</text>
            <text class="delivery-desc">外卖配送，送到您手中</text>
          </view>
          <nut-radio v-model:checked="deliveryType === 'home'" value="home" />
        </view>
      </view>
    </view>

    <!-- 地址/门店选择 -->
    <view class="section-card" @click="handleAddressClick">
      <view class="section-header">
        <text class="section-title">{{ deliveryType === 'home' ? '收货地址' : '自提门店' }}</text>
      </view>
      
      <view class="address-content" v-if="selectedAddress">
        <view class="address-header">
          <text class="address-name">{{ selectedAddress.name }}</text>
          <text class="address-phone">{{ selectedAddress.phone }}</text>
          <view class="address-tag" v-if="selectedAddress.isDefault">默认</view>
        </view>
        <text class="address-detail">{{ selectedAddress.address }}</text>
      </view>

      <view class="address-empty" v-else>
        <nut-icon name="plus" size="32" color="#999" />
        <text class="empty-text">{{ deliveryType === 'home' ? '请添加收货地址' : '请选择自提门店' }}</text>
      </view>

      <view class="address-arrow">
        <nut-icon name="arrow-right" size="28" color="#999" />
      </view>
    </view>

    <!-- 商品列表 -->
    <view class="section-card">
      <view class="section-header">
        <text class="section-title">商品信息</text>
      </view>
      
      <view class="goods-list">
        <view class="goods-item" v-for="item in cartStore.selectedItems" :key="item.id">
          <image :src="item.image" class="goods-image" mode="aspectFill" />
          <view class="goods-info">
            <text class="goods-name">{{ item.name }}</text>
            <view class="goods-specs">
              <text class="spec-tag">{{ item.spec }}</text>
              <text class="spec-tag" v-if="item.sweetness">{{ item.sweetness }}</text>
            </view>
            <view class="goods-price-row">
              <text class="price">¥{{ item.price }}</text>
              <text class="count">x{{ item.count }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 优惠券 -->
    <view class="section-card" @click="showCouponPopup = true">
      <view class="section-header">
        <text class="section-title">优惠券</text>
      </view>
      
      <view class="coupon-content">
        <view class="coupon-info" v-if="selectedCoupon">
          <text class="coupon-value">-¥{{ couponDiscount.toFixed(2) }}</text>
          <text class="coupon-name">{{ selectedCoupon.name }}</text>
        </view>
        <view class="coupon-empty" v-else>
          <text class="empty-text" v-if="applicableCoupons.length > 0">
            {{ applicableCoupons.length }}张可用
          </text>
          <text class="empty-text" v-else>暂无可用</text>
        </view>
        <nut-icon name="arrow-right" size="28" color="#999" />
      </view>
    </view>

    <!-- 积分抵扣 -->
    <view class="section-card" v-if="userStore.user?.points > 0">
      <view class="section-header">
        <text class="section-title">积分抵扣</text>
        <view class="points-info">
          <text class="points-text">可用积分：{{ userStore.user?.points }}（100积分=1元）</text>
        </view>
      </view>
      
      <view class="points-deduct">
        <view class="switch-row">
          <text class="switch-label">使用积分抵扣</text>
          <nut-switch v-model="usePoints" @change="handlePointsChange" />
        </view>
        <view class="points-slider" v-if="usePoints">
          <nut-slider
            v-model="pointsToUse"
            :min="0"
            :max="maxPoints"
            :step="10"
            :active-color="'#ff6b35'"
          />
          <view class="slider-labels">
            <text class="slider-label">0</text>
            <text class="slider-label">使用{{ pointsToUse }}积分（抵扣¥{{ (pointsToUse / 100).toFixed(2) }}）</text>
            <text class="slider-label">{{ maxPoints }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 订单备注 -->
    <view class="section-card">
      <view class="section-header">
        <text class="section-title">订单备注</text>
      </view>
      <nut-textarea
        v-model="orderRemark"
        placeholder="请输入订单备注信息（选填）"
        :max-length="100"
        :show-count="true"
        class="remark-textarea"
      />
    </view>

    <!-- 价格明细 -->
    <view class="section-card">
      <view class="price-detail">
        <view class="price-row">
          <text class="price-label">商品金额</text>
          <text class="price-value">¥{{ cartStore.totalPrice.toFixed(2) }}</text>
        </view>
        <view class="price-row" v-if="couponDiscount > 0">
          <text class="price-label">优惠券</text>
          <text class="price-value discount">-¥{{ couponDiscount.toFixed(2) }}</text>
        </view>
        <view class="price-row" v-if="pointsDiscount > 0">
          <text class="price-label">积分抵扣</text>
          <text class="price-value discount">-¥{{ pointsDiscount.toFixed(2) }}</text>
        </view>
        <view class="price-row total">
          <text class="price-label">实付金额</text>
          <text class="price-value total-price">¥{{ finalPrice.toFixed(2) }}</text>
        </view>
      </view>
    </view>

    <!-- 底部结算栏 -->
    <view class="bottom-bar safe-area-bottom">
      <view class="bar-left">
        <text class="total-text">合计：</text>
        <text class="total-price">¥{{ finalPrice.toFixed(2) }}</text>
      </view>
      <view class="bar-right">
        <view class="submit-btn" :class="{ disabled: !canSubmit }" @click="handleSubmit">
          <text>提交订单</text>
        </view>
      </view>
    </view>

    <!-- 优惠券选择弹窗 -->
    <nut-popup
      v-model:visible="showCouponPopup"
      position="bottom"
      round
      :style="{ height: '80%' }"
    >
      <view class="coupon-popup">
        <view class="popup-header">
          <text class="popup-title">选择优惠券</text>
          <nut-icon name="close" size="32" color="#999" @click="showCouponPopup = false" />
        </view>

        <scroll-view scroll-y class="popup-content">
          <!-- 不使用优惠券 -->
          <view class="coupon-item no-coupon" @click="selectCoupon(null)">
            <view class="coupon-left">
              <text class="no-coupon-text">不使用优惠券</text>
            </view>
            <nut-radio v-model:checked="!selectedCoupon" :value="null" />
          </view>

          <!-- 可用优惠券 -->
          <view
            class="coupon-item"
            :class="{ disabled: !isCouponApplicable(coupon) }"
            v-for="coupon in couponStore.availableCoupons"
            :key="coupon.id"
            @click="isCouponApplicable(coupon) && selectCoupon(coupon)"
          >
            <view class="coupon-left">
              <view class="coupon-value">
                <text class="currency">¥</text>
                <text class="amount">{{ getCouponDisplayValue(coupon) }}</text>
              </view>
              <view class="coupon-info">
                <text class="coupon-name">{{ coupon.name }}</text>
                <text class="coupon-condition" v-if="coupon.minAmount > 0">满{{ coupon.minAmount }}可用</text>
                <text class="coupon-time">有效期至{{ formatDate(coupon.endTime) }}</text>
              </view>
            </view>
            <nut-radio
              v-model:checked="selectedCoupon?.id === coupon.id"
              :value="coupon.id"
              :disabled="!isCouponApplicable(coupon)"
            />
          </view>

          <!-- 暂无优惠券 -->
          <view class="empty-state" v-if="couponStore.availableCoupons.length === 0">
            <text class="empty-text">暂无可用优惠券</text>
          </view>
        </scroll-view>

        <view class="popup-footer">
          <nut-button
            type="primary"
            block
            @click="confirmCoupon"
            class="confirm-btn"
          >
            确定
          </nut-button>
        </view>
      </view>
    </nut-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Taro from '@tarojs/taro'
import { useCartStore } from '@/store/cart'
import { useUserStore } from '@/store/user'
import { useCouponStore } from '@/store/coupon'
import { useOrderStore } from '@/store/order'

const cartStore = useCartStore()
const userStore = useUserStore()
const couponStore = useCouponStore()
const orderStore = useOrderStore()

// 配送方式
const deliveryType = ref<'home' | 'pickup'>('pickup')

// 选中的地址/门店
const selectedAddress = ref(null)

// 优惠券
const showCouponPopup = ref(false)
const selectedCoupon = ref(null)
const tempSelectedCoupon = ref(null)

// 积分抵扣
const usePoints = ref(false)
const pointsToUse = ref(0)
const maxPoints = ref(0)

// 订单备注
const orderRemark = ref('')

// 计算属性
const totalAmount = computed(() => cartStore.totalPrice)

const couponDiscount = computed(() => {
  if (!selectedCoupon.value) return 0
  return couponStore.calculateDiscount(selectedCoupon.value, totalAmount.value)
})

const pointsDiscount = computed(() => {
  if (!usePoints.value || pointsToUse.value <= 0) return 0
  return pointsToUse.value / 100 // 100积分=1元
})

const finalPrice = computed(() => {
  return Math.max(0, totalAmount.value - couponDiscount.value - pointsDiscount.value)
})

const applicableCoupons = computed(() => {
  return couponStore.getApplicableCoupons(totalAmount.value)
})

const canSubmit = computed(() => {
  return selectedAddress.value && finalPrice.value >= 0 && cartStore.selectedItems.length > 0
})

// 方法
onMounted(() => {
  cartStore.init()
  userStore.init()
  couponStore.init()
  couponStore.checkExpired()
  orderStore.init()

  // 默认选择最优优惠券
  const bestCoupon = couponStore.getBestCoupon(totalAmount.value)
  if (bestCoupon) {
    selectedCoupon.value = bestCoupon
  }

  // 设置积分最大值
  if (userStore.user) {
    maxPoints.value = Math.min(userStore.user.points, Math.floor(totalAmount.value * 100))
  }

  // 默认选择第一个自提门店
  const pickupAddresses = userStore.getPickupAddresses()
  if (pickupAddresses.length > 0) {
    selectedAddress.value = pickupAddresses[0]
  }
})

// 地址/门店点击
const handleAddressClick = () => {
  if (deliveryType.value === 'home') {
    Taro.navigateTo({
      url: '/pages/address/address?select=1'
    })
  } else {
    // 显示门店选择
    const pickupAddresses = userStore.getPickupAddresses()
    const items = pickupAddresses.map(a => `${a.name} - ${a.address}`)
    
    Taro.showActionSheet({
      itemList: items,
      success: (res) => {
        selectedAddress.value = pickupAddresses[res.tapIndex]
      }
    })
  }
}

// 积分变化
const handlePointsChange = (val) => {
  if (val && userStore.user) {
    maxPoints.value = Math.min(userStore.user.points, Math.floor(totalAmount.value * 100))
    pointsToUse.value = maxPoints.value
  } else {
    pointsToUse.value = 0
  }
}

// 检查优惠券是否可用
const isCouponApplicable = (coupon) => {
  return totalAmount.value >= coupon.minAmount
}

// 获取优惠券显示值
const getCouponDisplayValue = (coupon) => {
  if (coupon.type === 'discount') {
    return `${coupon.value * 10}折`
  }
  return coupon.value
}

// 格式化日期
const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

// 选择优惠券（临时）
const selectCoupon = (coupon) => {
  tempSelectedCoupon.value = coupon
}

// 确认优惠券选择
const confirmCoupon = () => {
  selectedCoupon.value = tempSelectedCoupon.value
  showCouponPopup.value = false
}

// 提交订单
const handleSubmit = async () => {
  if (!canSubmit.value) {
    if (!selectedAddress.value) {
      Taro.showToast({
        title: '请选择收货地址',
        icon: 'none'
      })
    }
    return
  }

  // 创建订单
  const order = orderStore.createOrder({
    deliveryType: deliveryType.value,
    deliveryAddress: selectedAddress.value.address,
    contactName: selectedAddress.value.name,
    contactPhone: selectedAddress.value.phone,
    couponId: selectedCoupon.value?.id || null,
    couponDiscount: couponDiscount.value,
    pointsUsed: pointsToUse.value,
    pointsDiscount: pointsDiscount.value,
    remark: orderRemark.value
  })

  // 跳转到支付页面
  Taro.navigateTo({
    url: `/pages/payment/payment?orderId=${order.id}`
  })
}
</script>

<style lang="scss" scoped>
.order-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 20rpx;
  padding-bottom: 140rpx;
}

.section-card {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  position: relative;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
}

.points-info {
  font-size: 24rpx;
  color: #999;
}

// 配送方式
.delivery-options {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.delivery-item {
  display: flex;
  align-items: center;
  padding: 20rpx;
  border: 2rpx solid #f5f5f5;
  border-radius: 12rpx;

  &.active {
    border-color: #ff6b35;
    background-color: #fff0f0;
  }
}

.delivery-icon {
  width: 72rpx;
  height: 72rpx;
  background-color: #f5f5f5;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 20rpx;
}

.delivery-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.delivery-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
}

.delivery-desc {
  font-size: 24rpx;
  color: #999;
  margin-top: 6rpx;
}

// 地址
.address-content {
  display: flex;
  flex-direction: column;
}

.address-header {
  display: flex;
  align-items: center;
  margin-bottom: 12rpx;
}

.address-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
}

.address-phone {
  font-size: 26rpx;
  color: #666;
  margin-left: 20rpx;
}

.address-tag {
  font-size: 20rpx;
  color: #ff6b35;
  background-color: #fff0f0;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
  margin-left: 16rpx;
}

.address-detail {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
}

.address-empty {
  display: flex;
  align-items: center;
  color: #999;
}

.empty-text {
  font-size: 26rpx;
  color: #999;
  margin-left: 12rpx;
}

.address-arrow {
  position: absolute;
  right: 24rpx;
  top: 50%;
  transform: translateY(-50%);
}

// 商品列表
.goods-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.goods-item {
  display: flex;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }
}

.goods-image {
  width: 120rpx;
  height: 120rpx;
  border-radius: 10rpx;
  margin-right: 16rpx;
}

.goods-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.goods-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.goods-specs {
  display: flex;
  gap: 10rpx;
  margin-top: 8rpx;
}

.spec-tag {
  font-size: 22rpx;
  color: #666;
  background-color: #f5f5f5;
  padding: 2rpx 10rpx;
  border-radius: 4rpx;
}

.goods-price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12rpx;
}

.price {
  font-size: 30rpx;
  font-weight: 600;
  color: #ff6b35;
}

.count {
  font-size: 26rpx;
  color: #666;
}

// 优惠券
.coupon-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.coupon-info {
  display: flex;
  align-items: center;
}

.coupon-value {
  font-size: 30rpx;
  font-weight: 600;
  color: #ff4d4f;
}

.coupon-name {
  font-size: 26rpx;
  color: #666;
  margin-left: 12rpx;
}

// 积分抵扣
.points-deduct {
  margin-top: 20rpx;
}

.switch-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.switch-label {
  font-size: 28rpx;
  color: #333;
}

.points-slider {
  padding: 0 10rpx;
}

.slider-labels {
  display: flex;
  justify-content: space-between;
  margin-top: 10rpx;
}

.slider-label {
  font-size: 22rpx;
  color: #999;
}

// 备注
.remark-textarea {
  width: 100%;
}

// 价格明细
.price-detail {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price-label {
  font-size: 26rpx;
  color: #666;
}

.price-value {
  font-size: 26rpx;
  color: #333;

  &.discount {
    color: #ff4d4f;
  }
}

.price-row.total {
  padding-top: 16rpx;
  border-top: 1rpx solid #f5f5f5;
}

.total-price {
  font-size: 34rpx;
  font-weight: 600;
  color: #ff6b35;
}

// 底部栏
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
  padding-bottom: calc(16rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.05);
  z-index: 100;
}

.bar-left {
  display: flex;
  align-items: baseline;
}

.total-text {
  font-size: 28rpx;
  color: #333;
}

.bar-right {
  display: flex;
  align-items: center;
}

.submit-btn {
  height: 72rpx;
  background-color: #ff6b35;
  border-radius: 36rpx;
  padding: 0 50rpx;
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

// 优惠券弹窗
.coupon-popup {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.popup-title {
  font-size: 32rpx;
  font-weight: 500;
  color: #333;
}

.popup-content {
  flex: 1;
  padding: 20rpx;
  overflow-y: auto;
}

.coupon-item {
  display: flex;
  align-items: center;
  background-color: #fffaf5;
  border-radius: 12rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
  position: relative;

  &.no-coupon {
    background-color: #f5f5f5;
  }

  &.disabled {
    opacity: 0.6;
  }
}

.coupon-left {
  flex: 1;
  display: flex;
  align-items: center;
}

.no-coupon-text {
  font-size: 28rpx;
  color: #333;
}

.coupon-value {
  display: flex;
  align-items: baseline;
  padding: 0 20rpx;
  border-right: 2rpx dashed #ffd5bf;
  margin-right: 20rpx;
}

.currency {
  font-size: 24rpx;
  color: #ff6b35;
  font-weight: 500;
}

.amount {
  font-size: 40rpx;
  font-weight: 600;
  color: #ff6b35;
}

.coupon-info {
  display: flex;
  flex-direction: column;
}

.coupon-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
}

.coupon-condition {
  font-size: 24rpx;
  color: #666;
  margin-top: 6rpx;
}

.coupon-time {
  font-size: 22rpx;
  color: #999;
  margin-top: 6rpx;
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

.empty-state {
  padding: 80rpx 0;
  text-align: center;
}
</style>
