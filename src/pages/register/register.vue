<template>
  <view class="register-page">
    <!-- 标题区域 -->
    <view class="header-section">
      <text class="page-title">注册新账号</text>
      <text class="page-subtitle">加入咖啡小店，享受更多优惠</text>
    </view>

    <!-- 新人优惠提示 -->
    <view class="coupon-tip">
      <view class="tip-icon">🎁</view>
      <view class="tip-content">
        <text class="tip-title">新人专属福利</text>
        <text class="tip-desc">注册即送3张优惠券，最高立减15元</text>
      </view>
    </view>

    <!-- 注册表单 -->
    <view class="form-section">
      <view class="form-item">
        <nut-input
          v-model="form.phone"
          type="tel"
          placeholder="请输入手机号"
          maxlength="11"
        >
          <template #left>
            <nut-icon name="user" size="36" color="#999" />
          </template>
        </nut-input>
      </view>

      <view class="form-item code-item">
        <nut-input
          v-model="form.code"
          type="number"
          placeholder="请输入验证码"
          maxlength="6"
        >
          <template #left>
            <nut-icon name="shield" size="36" color="#999" />
          </template>
        </nut-input>
        <view class="code-btn" :class="{ disabled: countdown > 0 }" @click="getCode">
          <text>{{ countdown > 0 ? `${countdown}s` : '获取验证码' }}</text>
        </view>
      </view>

      <view class="form-item">
        <nut-input
          v-model="form.password"
          type="password"
          placeholder="请设置密码(6-16位)"
          :password-visible="passwordVisible"
        >
          <template #left>
            <nut-icon name="lock" size="36" color="#999" />
          </template>
          <template #right>
            <nut-icon
              :name="passwordVisible ? 'eye' : 'eye-close'"
              size="36"
              color="#999"
              @click="passwordVisible = !passwordVisible"
            />
          </template>
        </nut-input>
      </view>

      <view class="form-item">
        <nut-input
          v-model="form.nickname"
          placeholder="请输入昵称(选填)"
          maxlength="20"
        >
          <template #left>
            <nut-icon name="user-edit" size="36" color="#999" />
          </template>
        </nut-input>
      </view>

      <view class="form-tips" v-if="errorMsg">
        <text class="error-text">{{ errorMsg }}</text>
      </view>

      <!-- 协议 -->
      <view class="agreement">
        <nut-checkbox v-model="agreed" shape="round">
          <text class="agreement-text">我已阅读并同意</text>
          <text class="agreement-link">《用户协议》</text>
          <text class="agreement-text">和</text>
          <text class="agreement-link">《隐私政策》</text>
        </nut-checkbox>
      </view>

      <nut-button
        type="primary"
        block
        :loading="loading"
        :disabled="!agreed || loading"
        @click="handleRegister"
        class="register-btn"
      >
        注册并登录
      </nut-button>
    </view>

    <view class="login-link">
      <text class="link-text" @click="goToLogin">已有账号？立即登录</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import Taro from '@tarojs/taro'
import { useUserStore } from '@/store/user'
import { useCouponStore } from '@/store/coupon'

const userStore = useUserStore()
const couponStore = useCouponStore()

const form = reactive({
  phone: '',
  code: '',
  password: '',
  nickname: ''
})

const passwordVisible = ref(false)
const agreed = ref(false)
const loading = ref(false)
const errorMsg = ref('')
const countdown = ref(0)

// 获取验证码
const getCode = () => {
  if (countdown.value > 0) return
  
  if (!form.phone) {
    errorMsg.value = '请先输入手机号'
    return
  }
  if (!/^1[3-9]\d{9}$/.test(form.phone)) {
    errorMsg.value = '请输入正确的手机号'
    return
  }

  errorMsg.value = ''
  
  // 模拟发送验证码
  Taro.showToast({
    title: '验证码已发送',
    icon: 'success'
  })

  // 倒计时
  countdown.value = 60
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

// 注册
const handleRegister = async () => {
  if (!form.phone) {
    errorMsg.value = '请输入手机号'
    return
  }
  if (!/^1[3-9]\d{9}$/.test(form.phone)) {
    errorMsg.value = '请输入正确的手机号'
    return
  }
  if (!form.code) {
    errorMsg.value = '请输入验证码'
    return
  }
  if (!form.password) {
    errorMsg.value = '请设置密码'
    return
  }
  if (form.password.length < 6 || form.password.length > 16) {
    errorMsg.value = '密码长度为6-16位'
    return
  }
  if (!agreed.value) {
    errorMsg.value = '请先阅读并同意用户协议'
    return
  }

  errorMsg.value = ''
  loading.value = true

  try {
    await userStore.register(form.phone, form.password, form.nickname)
    
    // 发放新人优惠券
    couponStore.init()
    couponStore.issueNewUserCoupons()

    Taro.showModal({
      title: '注册成功',
      content: '恭喜您已成功注册！新人优惠券已发放至您的账户，快去选购吧！',
      showCancel: false,
      success: () => {
        Taro.switchTab({
          url: '/pages/index/index'
        })
      }
    })
  } catch (error) {
    errorMsg.value = '注册失败，请重试'
  } finally {
    loading.value = false
  }
}

// 跳转登录
const goToLogin = () => {
  Taro.redirectTo({
    url: '/pages/login/login'
  })
}
</script>

<style lang="scss" scoped>
.register-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 40rpx 30rpx;
}

.header-section {
  padding: 20rpx 0 40rpx;
}

.page-title {
  font-size: 40rpx;
  font-weight: 600;
  color: #333;
}

.page-subtitle {
  font-size: 26rpx;
  color: #999;
  margin-top: 12rpx;
}

.coupon-tip {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, #fff0f0, #fff7e6);
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 40rpx;
}

.tip-icon {
  font-size: 48rpx;
  margin-right: 20rpx;
}

.tip-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.tip-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
}

.tip-desc {
  font-size: 24rpx;
  color: #666;
  margin-top: 6rpx;
}

.form-section {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
}

.form-item {
  margin-bottom: 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.code-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.code-item :deep(.nut-input) {
  flex: 1;
}

.code-btn {
  padding: 12rpx 24rpx;
  background-color: #ff6b35;
  border-radius: 8rpx;
  margin-left: 20rpx;
  white-space: nowrap;

  text {
    font-size: 24rpx;
    color: #fff;
  }

  &.disabled {
    background-color: #ccc;
  }
}

.form-tips {
  margin-bottom: 30rpx;
  padding: 0 10rpx;
}

.error-text {
  font-size: 24rpx;
  color: #ff4d4f;
}

.agreement {
  margin-bottom: 40rpx;
}

.agreement-text {
  font-size: 24rpx;
  color: #666;
}

.agreement-link {
  font-size: 24rpx;
  color: #ff6b35;
}

.register-btn {
  height: 88rpx;
  border-radius: 44rpx;
  font-size: 32rpx;
}

.login-link {
  text-align: center;
  margin-top: 40rpx;
}

.link-text {
  font-size: 28rpx;
  color: #ff6b35;
}
</style>
