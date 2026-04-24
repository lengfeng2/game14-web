<template>
  <view class="payment-page">
    <!-- 支付金额 -->
    <view class="amount-section">
      <text class="amount-label">支付金额</text>
      <view class="amount-value">
        <text class="currency">¥</text>
        <text class="price">{{ order?.discountPrice?.toFixed(2) }}</text>
      </view>
      <text class="order-no">订单号：{{ order?.orderNo }}</text>
    </view>

    <!-- 支付方式 -->
    <view class="section-card">
      <view class="section-header">
        <text class="section-title">支付方式</text>
      </view>

      <view class="payment-methods">
        <view
          class="method-item"
          :class="{ active: selectedMethod === 'wechat' }"
          @click="selectedMethod = 'wechat'"
        >
          <view class="method-icon wechat">
            <nut-icon name="wechat" size="40" color="#07c160" />
          </view>
          <view class="method-info">
            <text class="method-name">微信支付</text>
            <text class="method-desc">推荐使用</text>
          </view>
          <nut-radio v-model:checked="selectedMethod === 'wechat'" value="wechat" />
        </view>

        <view
          class="method-item"
          :class="{ active: selectedMethod === 'alipay' }"
          @click="selectedMethod = 'alipay'"
        >
          <view class="method-icon alipay">
            <nut-icon name="pay-circle" size="40" color="#1677ff" />
          </view>
          <view class="method-info">
            <text class="method-name">支付宝</text>
            <text class="method-desc">快捷支付</text>
          </view>
          <nut-radio v-model:checked="selectedMethod === 'alipay'" value="alipay" />
        </view>

        <view
          class="method-item"
          :class="{ active: selectedMethod === 'balance' }"
          @click="selectedMethod = 'balance'"
        >
          <view class="method-icon balance">
            <nut-icon name="wallet" size="40" color="#ff6b35" />
          </view>
          <view class="method-info">
            <text class="method-name">积分抵扣</text>
            <text class="method-desc">当前积分：{{ userStore.user?.points || 0 }}</text>
          </view>
          <nut-radio v-model:checked="selectedMethod === 'balance'" value="balance" />
        </view>
      </view>
    </view>

    <!-- 订单详情 -->
    <view class="section-card">
      <view class="section-header">
        <text class="section-title">订单详情</text>
      </view>

      <view class="order-info">
        <view class="info-row">
          <text class="info-label">商品金额</text>
          <text class="info-value">¥{{ order?.totalPrice?.toFixed(2) }}</text>
        </view>

        <view class="info-row" v-if="order?.couponDiscount > 0">
          <text class="info-label">优惠券</text>
          <text class="info-value discount">-¥{{ order?.couponDiscount?.toFixed(2) }}</text>
        </view>

        <view class="info-row" v-if="order?.pointsDiscount > 0">
          <text class="info-label">积分抵扣</text>
          <text class="info-value discount">-¥{{ order?.pointsDiscount?.toFixed(2) }}</text>
        </view>

        <view class="info-row total">
          <text class="info-label">实付金额</text>
          <text class="info-value total-price">¥{{ order?.discountPrice?.toFixed(2) }}</text>
        </view>
      </view>
    </view>

    <!-- 商品列表 -->
    <view class="section-card">
      <view class="section-header">
        <text class="section-title">商品清单</text>
      </view>

      <view class="goods-list">
        <view class="goods-item" v-for="item in order?.items" :key="item.goodsId">
          <image :src="item.image" class="goods-image" mode="aspectFill" />
          <view class="goods-info">
            <text class="goods-name">{{ item.name }}</text>
            <view class="goods-specs">
              <text class="spec-tag">{{ item.spec }}</text>
              <text class="spec-tag" v-if="item.sweetness">{{ item.sweetness }}</text>
            </view>
            <view class="goods-bottom">
              <text class="price">¥{{ item.price }}</text>
              <text class="count">x{{ item.count }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部支付按钮 -->
    <view class="bottom-bar safe-area-bottom">
      <view class="bar-left">
        <text class="total-text">实付：</text>
        <text class="total-price">¥{{ order?.discountPrice?.toFixed(2) }}</text>
      </view>
      <view class="bar-right">
        <view
          class="pay-btn"
          :class="{ loading: isPaying }"
          @click="handlePay"
        >
          <text v-if="!isPaying">立即支付</text>
          <text v-else>支付中...</text>
        </view>
      </view>
    </view>

    <!-- 支付结果弹窗 -->
    <nut-popup
      v-model:visible="showResultPopup"
      round
      :style="{ width: '80%', padding: '0' }"
    >
      <view class="result-popup">
        <view class="result-icon" :class="{ success: paySuccess }">
          <nut-icon :name="paySuccess ? 'check' : 'close'" size="48" color="#fff" />
        </view>
        <text class="result-title">{{ paySuccess ? '支付成功' : '支付失败' }}</text>
        <text class="result-desc" v-if="paySuccess">
          您已获得{{ pointsEarned }}积分，订单状态会实时更新
        </text>
        <text class="result-desc" v-else>
          支付失败，请重试或选择其他支付方式
        </text>

        <view class="result-actions">
          <view class="action-btn secondary" @click="goToOrder" v-if="paySuccess">
            <text>查看订单</text>
          </view>
          <view class="action-btn primary" @click="paySuccess ? goToHome : retryPay">
            <text>{{ paySuccess ? '返回首页' : '重试支付' }}</text>
          </view>
        </view>
      </view>
    </nut-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Taro from '@tarojs/taro'
import { useOrderStore } from '@/store/order'
import { useUserStore } from '@/store/user'
import { useCouponStore } from '@/store/coupon'

const orderStore = useOrderStore()
const userStore = useUserStore()
const couponStore = useCouponStore()

const orderId = ref(0)
const order = ref(null)
const selectedMethod = ref('wechat')
const isPaying = ref(false)

// 支付结果
const showResultPopup = ref(false)
const paySuccess = ref(false)
const pointsEarned = ref(0)

onMounted(() => {
  const pages = Taro.getCurrentPages()
  const currentPage = pages[pages.length - 1]
  orderId.value = parseInt(currentPage.options?.orderId || '0')
  
  order.value = orderStore.getOrderById(orderId.value)
  userStore.init()
})

// 处理支付
const handlePay = async () => {
  if (isPaying.value) return
  
  // 检查积分是否足够（如果选择积分抵扣）
  if (selectedMethod.value === 'balance') {
    const requiredPoints = order.value.discountPrice * 100
    if ((userStore.user?.points || 0) < requiredPoints) {
      Taro.showToast({
        title: '积分不足',
        icon: 'none'
      })
      return
    }
  }

  isPaying.value = true

  try {
    // 模拟支付过程
    await Taro.showLoading({
      title: '支付中...',
      mask: true
    })

    // 调用订单支付
    const success = await orderStore.payOrder(orderId.value)

    // 如果使用了优惠券，标记为已使用
    if (order.value.couponId) {
      couponStore.useCoupon(order.value.couponId)
    }

    // 计算获得的积分
    pointsEarned.value = Math.floor(order.value.discountPrice)

    Taro.hideLoading()
    isPaying.value = false
    paySuccess.value = success
    showResultPopup.value = true

    // 模拟订单状态更新
    if (success) {
      orderStore.simulateOrderStatusUpdate(orderId.value)
    }
  } catch (error) {
    Taro.hideLoading()
    isPaying.value = false
    paySuccess.value = false
    showResultPopup.value = true
  }
}

// 重试支付
const retryPay = () => {
  showResultPopup.value = false
  handlePay()
}

// 跳转订单
const goToOrder = () => {
  showResultPopup.value = false
  Taro.redirectTo({
    url: '/pages/profile/profile?tab=orders'
  })
}

// 跳转首页
const goToHome = () => {
  showResultPopup.value = false
  Taro.switchTab({
    url: '/pages/index/index'
  })
}
</script>

<style lang="scss" scoped>
.payment-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 20rpx;
  padding-bottom: 140rpx;
}

// 支付金额区域
.amount-section {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 40rpx;
  text-align: center;
  margin-bottom: 20rpx;
}

.amount-label {
  font-size: 28rpx;
  color: #666;
}

.amount-value {
  display: flex;
  justify-content: center;
  align-items: baseline;
  margin-top: 20rpx;
}

.currency {
  font-size: 32rpx;
  color: #ff6b35;
  font-weight: 500;
}

.price {
  font-size: 56rpx;
  font-weight: 600;
  color: #ff6b35;
}

.order-no {
  font-size: 24rpx;
  color: #999;
  margin-top: 16rpx;
}

// 卡片样式
.section-card {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.section-header {
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
}

// 支付方式
.payment-methods {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.method-item {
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

.method-icon {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 20rpx;

  &.wechat {
    background-color: #e6f7e6;
  }

  &.alipay {
    background-color: #e6f2ff;
  }

  &.balance {
    background-color: #fff0e6;
  }
}

.method-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.method-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
}

.method-desc {
  font-size: 24rpx;
  color: #999;
  margin-top: 6rpx;
}

// 订单信息
.order-info {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-label {
  font-size: 26rpx;
  color: #666;
}

.info-value {
  font-size: 26rpx;
  color: #333;

  &.discount {
    color: #ff4d4f;
  }
}

.info-row.total {
  padding-top: 16rpx;
  border-top: 1rpx solid #f5f5f5;
}

.total-price {
  font-size: 32rpx;
  font-weight: 600;
  color: #ff6b35;
}

// 商品列表
.goods-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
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
  width: 100rpx;
  height: 100rpx;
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
  gap: 8rpx;
  margin-top: 6rpx;
}

.spec-tag {
  font-size: 22rpx;
  color: #666;
  background-color: #f5f5f5;
  padding: 2rpx 8rpx;
  border-radius: 4rpx;
}

.goods-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10rpx;
}

.price {
  font-size: 28rpx;
  font-weight: 600;
  color: #ff6b35;
}

.count {
  font-size: 26rpx;
  color: #666;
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

.pay-btn {
  height: 72rpx;
  background-color: #ff6b35;
  border-radius: 36rpx;
  padding: 0 60rpx;
  display: flex;
  justify-content: center;
  align-items: center;

  &.loading {
    opacity: 0.7;
  }

  text {
    font-size: 28rpx;
    color: #fff;
  }
}

// 结果弹窗
.result-popup {
  padding: 60rpx 40rpx;
  text-align: center;
}

.result-icon {
  width: 120rpx;
  height: 120rpx;
  background-color: #ccc;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto 30rpx;

  &.success {
    background-color: #52c41a;
  }
}

.result-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}

.result-desc {
  font-size: 26rpx;
  color: #666;
  margin-top: 16rpx;
  line-height: 1.6;
}

.result-actions {
  display: flex;
  gap: 30rpx;
  margin-top: 50rpx;
}

.action-btn {
  flex: 1;
  height: 72rpx;
  border-radius: 36rpx;
  display: flex;
  justify-content: center;
  align-items: center;

  text {
    font-size: 28rpx;
  }

  &.secondary {
    background-color: #f5f5f5;
    color: #666;
  }

  &.primary {
    background-color: #ff6b35;
    color: #fff;
  }
}
</style>
