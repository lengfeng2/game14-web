<template>
  <view class="coupon-page">
    <!-- 顶部标签切换 -->
    <view class="tabs">
      <view
        class="tab-item"
        :class="{ active: activeTab === 'available' }"
        @click="activeTab = 'available'"
      >
        <text>可使用</text>
        <view class="tab-badge" v-if="couponStore.availableCoupons.length > 0">
          {{ couponStore.availableCoupons.length }}
        </view>
      </view>
      <view
        class="tab-item"
        :class="{ active: activeTab === 'used' }"
        @click="activeTab = 'used'"
      >
        <text>已使用</text>
      </view>
      <view
        class="tab-item"
        :class="{ active: activeTab === 'expired' }"
        @click="activeTab = 'expired'"
      >
        <text>已过期</text>
      </view>
    </view>

    <!-- 优惠券列表 -->
    <scroll-view scroll-y class="coupon-list">
      <!-- 可使用 -->
      <template v-if="activeTab === 'available'">
        <view
          class="coupon-item available"
          v-for="coupon in couponStore.availableCoupons"
          :key="coupon.id"
          @click="useCoupon(coupon)"
        >
          <view class="coupon-left">
            <view class="coupon-value">
              <text class="currency">¥</text>
              <text class="amount">{{ getCouponDisplayValue(coupon) }}</text>
            </view>
            <text class="coupon-type">
              {{ coupon.type === 'discount' ? '折扣券' : '满减券' }}
            </text>
          </view>

          <view class="coupon-middle">
            <view class="coupon-info">
              <text class="coupon-name">{{ coupon.name }}</text>
              <text class="coupon-condition" v-if="coupon.minAmount > 0">
                满{{ coupon.minAmount }}元可用
              </text>
              <text class="coupon-time">
                有效期至 {{ formatDate(coupon.endTime) }}
              </text>
            </view>
          </view>

          <view class="coupon-right">
            <text class="use-btn-text">立即使用</text>
          </view>

          <!-- 锯齿装饰 -->
          <view class="sawtooth left"></view>
          <view class="sawtooth right"></view>
        </view>

        <!-- 空状态 -->
        <view class="empty-state" v-if="couponStore.availableCoupons.length === 0">
          <view class="empty-icon">
            <nut-icon name="coupon" size="80" color="#ddd" />
          </view>
          <text class="empty-text">暂无可用优惠券</text>
          <text class="empty-tip">多多关注优惠活动哦~</text>
          <view class="go-shopping-btn" @click="goToMenu">
            <text>去逛逛</text>
          </view>
        </view>
      </template>

      <!-- 已使用 -->
      <template v-else-if="activeTab === 'used'">
        <view
          class="coupon-item used"
          v-for="coupon in couponStore.usedCoupons"
          :key="coupon.id"
        >
          <view class="coupon-left">
            <view class="coupon-value">
              <text class="currency">¥</text>
              <text class="amount">{{ getCouponDisplayValue(coupon) }}</text>
            </view>
            <text class="coupon-type">
              {{ coupon.type === 'discount' ? '折扣券' : '满减券' }}
            </text>
          </view>

          <view class="coupon-middle">
            <view class="coupon-info">
              <text class="coupon-name">{{ coupon.name }}</text>
              <text class="coupon-condition" v-if="coupon.minAmount > 0">
                满{{ coupon.minAmount }}元可用
              </text>
              <text class="coupon-time">
                使用时间 {{ formatDate(coupon.useTime) }}
              </text>
            </view>
          </view>

          <view class="coupon-right">
            <text class="used-mark">已使用</text>
          </view>

          <view class="used-overlay">
            <text class="used-text">已使用</text>
          </view>
        </view>

        <view class="empty-state" v-if="couponStore.usedCoupons.length === 0">
          <view class="empty-icon">
            <nut-icon name="check" size="80" color="#ddd" />
          </view>
          <text class="empty-text">暂无已使用的优惠券</text>
        </view>
      </template>

      <!-- 已过期 -->
      <template v-else>
        <view
          class="coupon-item expired"
          v-for="coupon in couponStore.expiredCoupons"
          :key="coupon.id"
        >
          <view class="coupon-left">
            <view class="coupon-value">
              <text class="currency">¥</text>
              <text class="amount">{{ getCouponDisplayValue(coupon) }}</text>
            </view>
            <text class="coupon-type">
              {{ coupon.type === 'discount' ? '折扣券' : '满减券' }}
            </text>
          </view>

          <view class="coupon-middle">
            <view class="coupon-info">
              <text class="coupon-name">{{ coupon.name }}</text>
              <text class="coupon-condition" v-if="coupon.minAmount > 0">
                满{{ coupon.minAmount }}元可用
              </text>
              <text class="coupon-time">
                有效期至 {{ formatDate(coupon.endTime) }}
              </text>
            </view>
          </view>

          <view class="coupon-right">
            <text class="expired-mark">已过期</text>
          </view>

          <view class="expired-overlay">
            <text class="expired-text">已过期</text>
          </view>
        </view>

        <view class="empty-state" v-if="couponStore.expiredCoupons.length === 0">
          <view class="empty-icon">
            <nut-icon name="clock-circle" size="80" color="#ddd" />
          </view>
          <text class="empty-text">暂无已过期的优惠券</text>
        </view>
      </template>
    </scroll-view>

    <!-- 优惠券规则说明 -->
    <view class="rules-section" v-if="activeTab === 'available'">
      <view class="rules-header">
        <text class="rules-title">优惠券使用规则</text>
      </view>
      <view class="rules-content">
        <text class="rule-item">1. 优惠券不可与其他优惠同时使用</text>
        <text class="rule-item">2. 每张优惠券仅限使用一次</text>
        <text class="rule-item">3. 请在有效期内使用，过期作废</text>
        <text class="rule-item">4. 本活动最终解释权归咖啡小店所有</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, onShow } from 'vue'
import Taro from '@tarojs/taro'
import { useCouponStore } from '@/store/coupon'

const couponStore = useCouponStore()

const activeTab = ref<'available' | 'used' | 'expired'>('available')

onMounted(() => {
  couponStore.init()
})

onShow(() => {
  couponStore.init()
  couponStore.checkExpired()
})

// 获取优惠券显示值
const getCouponDisplayValue = (coupon) => {
  if (coupon.type === 'discount') {
    return `${coupon.value * 10}折`
  }
  return coupon.value
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// 使用优惠券
const useCoupon = (coupon) => {
  Taro.showModal({
    title: '使用优惠券',
    content: `确定使用"${coupon.name}"吗？`,
    success: (res) => {
      if (res.confirm) {
        Taro.switchTab({
          url: '/pages/menu/menu'
        })
      }
    }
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
.coupon-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
}

// 顶部标签
.tabs {
  display: flex;
  background-color: #fff;
  padding: 0 30rpx;
}

.tab-item {
  flex: 1;
  height: 80rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;

  text {
    font-size: 28rpx;
    color: #666;
  }

  &.active {
    text {
      color: #ff6b35;
      font-weight: 500;
    }

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 48rpx;
      height: 6rpx;
      background-color: #ff6b35;
      border-radius: 3rpx;
    }
  }
}

.tab-badge {
  position: absolute;
  top: 16rpx;
  right: 30%;
  min-width: 32rpx;
  height: 32rpx;
  background-color: #ff4d4f;
  border-radius: 16rpx;
  display: flex;
  justify-content: center;
  align-items: center;

  text {
    font-size: 20rpx;
    color: #fff;
  }
}

// 优惠券列表
.coupon-list {
  flex: 1;
  padding: 20rpx;
  padding-bottom: 240rpx;
}

.coupon-item {
  position: relative;
  display: flex;
  margin-bottom: 24rpx;
  border-radius: 12rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

.coupon-item.available {
  background: linear-gradient(135deg, #ff6b35, #ff9500);
}

.coupon-item.used,
.coupon-item.expired {
  background-color: #f5f5f5;
}

// 锯齿装饰
.sawtooth {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 12rpx;
  background-image: radial-gradient(#f5f5f5 6rpx, transparent 6rpx);
  background-size: 12rpx 24rpx;
  background-repeat: repeat-y;
}

.sawtooth.left {
  left: 180rpx;
}

.sawtooth.right {
  right: 120rpx;
}

// 优惠券左侧金额
.coupon-left {
  width: 192rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 30rpx 0;
}

.coupon-value {
  display: flex;
  align-items: baseline;
}

.currency {
  font-size: 28rpx;
  color: #fff;
  font-weight: 500;
}

.amount {
  font-size: 56rpx;
  font-weight: 600;
  color: #fff;
}

.coupon-type {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.8);
  margin-top: 8rpx;
}

// 优惠券中间信息
.coupon-middle {
  flex: 1;
  padding: 30rpx 24rpx;
  background-color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.coupon-info {
  display: flex;
  flex-direction: column;
}

.coupon-name {
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
  margin-bottom: 12rpx;
}

.coupon-condition {
  font-size: 24rpx;
  color: #666;
  margin-bottom: 8rpx;
}

.coupon-time {
  font-size: 22rpx;
  color: #999;
}

// 优惠券右侧
.coupon-right {
  width: 132rpx;
  background-color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.use-btn-text {
  font-size: 26rpx;
  color: #ff6b35;
  padding: 8rpx 20rpx;
  border: 1rpx solid #ff6b35;
  border-radius: 24rpx;
}

.used-mark,
.expired-mark {
  font-size: 24rpx;
  color: #999;
}

// 已使用/已过期遮罩
.used-overlay,
.expired-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  pointer-events: none;
}

.used-text,
.expired-text {
  font-size: 40rpx;
  color: #999;
  font-weight: 500;
}

// 空状态
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 0;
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
  margin-bottom: 40rpx;
}

.go-shopping-btn {
  padding: 16rpx 48rpx;
  background-color: #ff6b35;
  border-radius: 36rpx;

  text {
    font-size: 28rpx;
    color: #fff;
  }
}

// 使用规则
.rules-section {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #fff;
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.rules-header {
  margin-bottom: 16rpx;
}

.rules-title {
  font-size: 26rpx;
  font-weight: 500;
  color: #333;
}

.rules-content {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.rule-item {
  font-size: 22rpx;
  color: #999;
}
</style>
