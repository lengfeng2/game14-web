<template>
  <view class="profile-page">
    <!-- 用户信息区域 -->
    <view class="user-section" v-if="userStore.isLoggedIn">
      <view class="user-info">
        <view class="avatar-wrapper">
          <view class="avatar" v-if="userStore.user?.avatar">
            <image :src="userStore.user.avatar" mode="aspectFill" />
          </view>
          <view class="avatar-placeholder" v-else>
            <text>{{ userStore.user?.nickname?.charAt(0) || '用' }}</text>
          </view>
        </view>
        <view class="info-content">
          <text class="nickname">{{ userStore.user?.nickname }}</text>
          <text class="phone">{{ formatPhone(userStore.user?.phone) }}</text>
          <view class="new-badge" v-if="userStore.user?.isNewUser">新人</view>
        </view>
        <nut-icon name="setting" size="36" color="#fff" @click="goToSettings" />
      </view>

      <!-- 积分卡片 -->
      <view class="points-card" @click="goToPoints">
        <view class="points-info">
          <text class="points-label">我的积分</text>
          <view class="points-value-row">
            <text class="points-value">{{ userStore.user?.points || 0 }}</text>
            <text class="points-unit">积分</text>
          </view>
        </view>
        <view class="points-rule">
          <text class="rule-text">消费1元=1积分，积分可抵现</text>
          <nut-icon name="arrow-right" size="24" color="rgba(255,255,255,0.7)" />
        </view>
      </view>
    </view>

    <!-- 未登录状态 -->
    <view class="user-section guest" v-else @click="goToLogin">
      <view class="user-info">
        <view class="avatar-wrapper">
          <view class="avatar-placeholder guest">
            <nut-icon name="user" size="48" color="#999" />
          </view>
        </view>
        <view class="info-content">
          <text class="nickname guest-text">点击登录</text>
          <text class="phone guest-text">登录后享受更多优惠</text>
        </view>
      </view>
    </view>

    <!-- 订单入口 -->
    <view class="section-card" v-if="userStore.isLoggedIn">
      <view class="section-header">
        <text class="section-title">我的订单</text>
        <view class="section-more" @click="goToOrders">
          <text>全部订单</text>
          <nut-icon name="arrow-right" size="24" color="#999" />
        </view>
      </view>

      <view class="order-actions">
        <view class="action-item" @click="goToOrdersWithStatus('pending')">
          <view class="action-icon">
            <nut-icon name="wallet" size="40" color="#ff6b35" />
            <view class="badge" v-if="pendingCount > 0">{{ pendingCount }}</view>
          </view>
          <text class="action-text">待付款</text>
        </view>

        <view class="action-item" @click="goToOrdersWithStatus('paid')">
          <view class="action-icon">
            <nut-icon name="service" size="40" color="#409eff" />
            <view class="badge" v-if="paidCount > 0">{{ paidCount }}</view>
          </view>
          <text class="action-text">制作中</text>
        </view>

        <view class="action-item" @click="goToOrdersWithStatus('ready')">
          <view class="action-icon">
            <nut-icon name="location" size="40" color="#52c41a" />
          </view>
          <text class="action-text">待取餐</text>
        </view>

        <view class="action-item" @click="goToOrdersWithStatus('completed')">
          <view class="action-icon">
            <nut-icon name="check" size="40" color="#999" />
          </view>
          <text class="action-text">已完成</text>
        </view>
      </view>
    </view>

    <!-- 功能菜单 -->
    <view class="section-card">
      <view class="menu-list">
        <view class="menu-item" @click="goToAddress">
          <view class="menu-left">
            <view class="menu-icon address">
              <nut-icon name="location" size="32" color="#fff" />
            </view>
            <text class="menu-title">地址管理</text>
          </view>
          <nut-icon name="arrow-right" size="24" color="#ccc" />
        </view>

        <view class="menu-item" @click="goToCoupon">
          <view class="menu-left">
            <view class="menu-icon coupon">
              <nut-icon name="coupon" size="32" color="#fff" />
            </view>
            <text class="menu-title">我的优惠券</text>
          </view>
          <view class="menu-right">
            <text class="menu-count" v-if="userStore.isLoggedIn && couponStore.availableCoupons.length > 0">
              {{ couponStore.availableCoupons.length }}张可用
            </text>
            <nut-icon name="arrow-right" size="24" color="#ccc" />
          </view>
        </view>

        <view class="menu-item" @click="goToFavorites">
          <view class="menu-left">
            <view class="menu-icon favorite">
              <nut-icon name="heart" size="32" color="#fff" />
            </view>
            <text class="menu-title">我的收藏</text>
          </view>
          <nut-icon name="arrow-right" size="24" color="#ccc" />
        </view>

        <view class="menu-item" @click="goToHelp">
          <view class="menu-left">
            <view class="menu-icon help">
              <nut-icon name="service" size="32" color="#fff" />
            </view>
            <text class="menu-title">帮助中心</text>
          </view>
          <nut-icon name="arrow-right" size="24" color="#ccc" />
        </view>

        <view class="menu-item" @click="goToFeedback">
          <view class="menu-left">
            <view class="menu-icon feedback">
              <nut-icon name="edit" size="32" color="#fff" />
            </view>
            <text class="menu-title">意见反馈</text>
          </view>
          <nut-icon name="arrow-right" size="24" color="#ccc" />
        </view>
      </view>
    </view>

    <!-- 退出登录 -->
    <view class="logout-section" v-if="userStore.isLoggedIn">
      <view class="logout-btn" @click="handleLogout">
        <text>退出登录</text>
      </view>
    </view>

    <!-- 版本信息 -->
    <view class="version-section">
      <text class="version-text">版本 1.0.0</text>
    </view>

    <!-- 退出确认弹窗 -->
    <nut-dialog
      v-model:visible="showLogoutDialog"
      title="确认退出"
      content="确定要退出登录吗？"
      @confirm="confirmLogout"
      @cancel="showLogoutDialog = false"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onShow, onMounted } from 'vue'
import Taro from '@tarojs/taro'
import { useUserStore } from '@/store/user'
import { useCouponStore } from '@/store/coupon'
import { useOrderStore } from '@/store/order'

const userStore = useUserStore()
const couponStore = useCouponStore()
const orderStore = useOrderStore()

const showLogoutDialog = ref(false)

// 计算属性
const pendingCount = computed(() => orderStore.pendingOrders.length)
const paidCount = computed(() => orderStore.paidOrders.length)

onMounted(() => {
  userStore.init()
  couponStore.init()
  orderStore.init()
})

onShow(() => {
  userStore.init()
  couponStore.init()
  couponStore.checkExpired()
  orderStore.init()
})

// 格式化手机号
const formatPhone = (phone: string) => {
  if (!phone) return ''
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

// 跳转登录
const goToLogin = () => {
  Taro.navigateTo({
    url: '/pages/login/login'
  })
}

// 跳转设置
const goToSettings = () => {
  Taro.showToast({
    title: '功能开发中',
    icon: 'none'
  })
}

// 跳转积分
const goToPoints = () => {
  Taro.showToast({
    title: '功能开发中',
    icon: 'none'
  })
}

// 跳转订单
const goToOrders = () => {
  Taro.showToast({
    title: '功能开发中',
    icon: 'none'
  })
}

// 跳转订单（带状态）
const goToOrdersWithStatus = (status: string) => {
  Taro.showToast({
    title: '功能开发中',
    icon: 'none'
  })
}

// 跳转地址管理
const goToAddress = () => {
  if (!userStore.isLoggedIn) {
    goToLogin()
    return
  }
  Taro.navigateTo({
    url: '/pages/address/address'
  })
}

// 跳转优惠券
const goToCoupon = () => {
  Taro.navigateTo({
    url: '/pages/coupon/coupon'
  })
}

// 跳转收藏
const goToFavorites = () => {
  Taro.showToast({
    title: '功能开发中',
    icon: 'none'
  })
}

// 跳转帮助中心
const goToHelp = () => {
  Taro.showToast({
    title: '功能开发中',
    icon: 'none'
  })
}

// 跳转反馈
const goToFeedback = () => {
  Taro.showToast({
    title: '功能开发中',
    icon: 'none'
  })
}

// 退出登录
const handleLogout = () => {
  showLogoutDialog.value = true
}

// 确认退出
const confirmLogout = () => {
  userStore.logout()
  Taro.showToast({
    title: '已退出登录',
    icon: 'success'
  })
  showLogoutDialog.value = false
}
</script>

<style lang="scss" scoped>
.profile-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 40rpx;
}

// 用户信息区域
.user-section {
  background: linear-gradient(135deg, #ff6b35, #ff9500);
  padding: 40rpx 30rpx;
  padding-bottom: 60rpx;
}

.user-section.guest {
  padding-bottom: 40rpx;
}

.user-info {
  display: flex;
  align-items: center;
}

.avatar-wrapper {
  margin-right: 24rpx;
}

.avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  overflow: hidden;
  border: 4rpx solid rgba(255, 255, 255, 0.5);

  image {
    width: 100%;
    height: 100%;
  }
}

.avatar-placeholder {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.3);
  display: flex;
  justify-content: center;
  align-items: center;
  border: 4rpx solid rgba(255, 255, 255, 0.5);

  text {
    font-size: 44rpx;
    color: #fff;
    font-weight: 500;
  }

  &.guest {
    background-color: #f5f5f5;
    border-color: #ddd;
  }
}

.info-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.nickname {
  font-size: 36rpx;
  font-weight: 500;
  color: #fff;

  &.guest-text {
    color: #666;
  }
}

.phone {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.8);
  margin-top: 8rpx;

  &.guest-text {
    color: #999;
  }
}

.new-badge {
  font-size: 20rpx;
  color: #ff6b35;
  background-color: #fff;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
  margin-top: 8rpx;
  align-self: flex-start;
}

// 积分卡片
.points-card {
  margin-top: 30rpx;
  background-color: rgba(255, 255, 255, 0.15);
  border-radius: 16rpx;
  padding: 24rpx;
  backdrop-filter: blur(10px);
}

.points-info {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.points-label {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.8);
}

.points-value-row {
  display: flex;
  align-items: baseline;
}

.points-value {
  font-size: 48rpx;
  font-weight: 600;
  color: #fff;
}

.points-unit {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.8);
  margin-left: 8rpx;
}

.points-rule {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid rgba(255, 255, 255, 0.2);
}

.rule-text {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.7);
}

// 卡片样式
.section-card {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 16rpx;
  padding: 24rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
}

.section-more {
  display: flex;
  align-items: center;

  text {
    font-size: 26rpx;
    color: #999;
    margin-right: 8rpx;
  }
}

// 订单入口
.order-actions {
  display: flex;
  justify-content: space-around;
  padding: 10rpx 0;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.action-icon {
  width: 80rpx;
  height: 80rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

.badge {
  position: absolute;
  top: 0;
  right: 0;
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

.action-text {
  font-size: 24rpx;
  color: #666;
  margin-top: 8rpx;
}

// 菜单列表
.menu-list {
  display: flex;
  flex-direction: column;
}

.menu-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 1rpx solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }
}

.menu-left {
  display: flex;
  align-items: center;
}

.menu-icon {
  width: 64rpx;
  height: 64rpx;
  border-radius: 12rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 20rpx;

  &.address {
    background-color: #ff6b35;
  }

  &.coupon {
    background-color: #ff9500;
  }

  &.favorite {
    background-color: #ff4d4f;
  }

  &.help {
    background-color: #409eff;
  }

  &.feedback {
    background-color: #52c41a;
  }
}

.menu-title {
  font-size: 28rpx;
  color: #333;
}

.menu-right {
  display: flex;
  align-items: center;
}

.menu-count {
  font-size: 24rpx;
  color: #ff6b35;
  margin-right: 12rpx;
}

// 退出登录
.logout-section {
  margin: 40rpx 20rpx;
}

.logout-btn {
  height: 80rpx;
  background-color: #fff;
  border-radius: 40rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  border: 1rpx solid #ddd;

  text {
    font-size: 28rpx;
    color: #666;
  }
}

// 版本信息
.version-section {
  text-align: center;
  margin-top: 40rpx;
  margin-bottom: 40rpx;
}

.version-text {
  font-size: 24rpx;
  color: #ccc;
}
</style>
