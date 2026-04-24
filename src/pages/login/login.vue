<template>
  <view class="login-page">
    <!-- Logo区域 -->
    <view class="logo-section">
      <view class="logo-icon">☕</view>
      <text class="logo-title">咖啡小店</text>
      <text class="logo-subtitle">品味生活，享受咖啡时光</text>
    </view>

    <!-- 登录表单 -->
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

      <view class="form-item">
        <nut-input
          v-model="form.password"
          type="password"
          placeholder="请输入密码"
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

      <view class="form-tips" v-if="errorMsg">
        <text class="error-text">{{ errorMsg }}</text>
      </view>

      <nut-button
        type="primary"
        block
        :loading="loading"
        @click="handleLogin"
        class="login-btn"
      >
        登录
      </nut-button>

      <view class="register-link">
        <text class="link-text" @click="goToRegister">还没有账号？立即注册</text>
      </view>
    </view>

    <!-- 游客登录 -->
    <view class="guest-login">
      <text class="guest-text" @click="handleGuestLogin">游客模式浏览 ></text>
    </view>

    <!-- 协议 -->
    <view class="agreement">
      <text class="agreement-text">登录即表示同意</text>
      <text class="agreement-link">《用户协议》</text>
      <text class="agreement-text">和</text>
      <text class="agreement-link">《隐私政策》</text>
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
  password: ''
})

const passwordVisible = ref(false)
const loading = ref(false)
const errorMsg = ref('')

// 登录
const handleLogin = async () => {
  // 验证
  if (!form.phone) {
    errorMsg.value = '请输入手机号'
    return
  }
  if (!/^1[3-9]\d{9}$/.test(form.phone)) {
    errorMsg.value = '请输入正确的手机号'
    return
  }
  if (!form.password) {
    errorMsg.value = '请输入密码'
    return
  }
  if (form.password.length < 6) {
    errorMsg.value = '密码长度至少6位'
    return
  }

  errorMsg.value = ''
  loading.value = true

  try {
    const result = await userStore.login(form.phone, form.password)
    
    // 如果是新用户，发放优惠券
    if (result.isNewUser) {
      couponStore.init()
      couponStore.issueNewUserCoupons()
      
      Taro.showModal({
        title: '欢迎加入',
        content: '您已获得新人专属优惠券，快去使用吧！',
        showCancel: false,
        success: () => {
          goBack()
        }
      })
    } else {
      Taro.showToast({
        title: '登录成功',
        icon: 'success'
      })
      
      setTimeout(() => {
        goBack()
      }, 1500)
    }
  } catch (error) {
    errorMsg.value = '登录失败，请重试'
  } finally {
    loading.value = false
  }
}

// 游客登录
const handleGuestLogin = () => {
  Taro.showToast({
    title: '欢迎浏览',
    icon: 'success'
  })
  
  setTimeout(() => {
    goBack()
  }, 1500)
}

// 返回上一页或首页
const goBack = () => {
  const pages = Taro.getCurrentPages()
  if (pages.length > 1) {
    Taro.navigateBack()
  } else {
    Taro.switchTab({
      url: '/pages/index/index'
    })
  }
}

// 跳转注册
const goToRegister = () => {
  Taro.redirectTo({
    url: '/pages/register/register'
  })
}
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  background-color: #fff;
  padding: 60rpx 40rpx;
  display: flex;
  flex-direction: column;
}

.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 80rpx;
  margin-top: 40rpx;
}

.logo-icon {
  width: 140rpx;
  height: 140rpx;
  background: linear-gradient(135deg, #ff6b35, #ff9500);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 64rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 8rpx 24rpx rgba(255, 107, 53, 0.3);
}

.logo-title {
  font-size: 40rpx;
  font-weight: 600;
  color: #333;
}

.logo-subtitle {
  font-size: 26rpx;
  color: #999;
  margin-top: 12rpx;
}

.form-section {
  flex: 1;
}

.form-item {
  margin-bottom: 30rpx;
  border-bottom: 1rpx solid #eee;
}

.form-tips {
  margin-bottom: 30rpx;
  padding: 0 10rpx;
}

.error-text {
  font-size: 24rpx;
  color: #ff4d4f;
}

.login-btn {
  height: 88rpx;
  border-radius: 44rpx;
  font-size: 32rpx;
  margin-top: 40rpx;
}

.register-link {
  text-align: center;
  margin-top: 30rpx;
}

.link-text {
  font-size: 28rpx;
  color: #ff6b35;
}

.guest-login {
  text-align: center;
  margin-top: 60rpx;
}

.guest-text {
  font-size: 28rpx;
  color: #999;
}

.agreement {
  text-align: center;
  margin-top: auto;
  padding-top: 40rpx;
  font-size: 24rpx;
  color: #999;
}

.agreement-link {
  color: #666;
}
</style>
