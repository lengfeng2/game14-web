<template>
  <view class="address-edit-page">
    <!-- 表单区域 -->
    <view class="form-section">
      <view class="form-item">
        <text class="form-label">收货人</text>
        <nut-input
          v-model="form.name"
          placeholder="请输入收货人姓名"
          maxlength="20"
        />
      </view>

      <view class="form-item">
        <text class="form-label">手机号</text>
        <nut-input
          v-model="form.phone"
          type="tel"
          placeholder="请输入手机号"
          maxlength="11"
        />
      </view>

      <view class="form-item">
        <text class="form-label">所在地区</text>
        <view class="region-selector" @click="showRegionPicker = true">
          <text class="region-text" :class="{ placeholder: !regionText }">
            {{ regionText || '请选择省/市/区' }}
          </text>
          <nut-icon name="arrow-right" size="24" color="#999" />
        </view>
      </view>

      <view class="form-item textarea-item">
        <text class="form-label">详细地址</text>
        <nut-textarea
          v-model="form.address"
          placeholder="请输入详细地址（街道、门牌号等）"
          :max-length="100"
          :show-count="true"
          class="address-textarea"
        />
      </view>

      <view class="form-item switch-item">
        <text class="form-label">设为默认地址</text>
        <nut-switch v-model="form.isDefault" />
      </view>
    </view>

    <!-- 保存按钮 -->
    <view class="save-btn-wrapper">
      <view class="save-btn" :class="{ disabled: !canSave }" @click="handleSave">
        <text>保存地址</text>
      </view>
    </view>

    <!-- 删除按钮（编辑模式下显示） -->
    <view class="delete-btn-wrapper" v-if="editMode">
      <view class="delete-btn" @click="handleDelete">
        <text>删除地址</text>
      </view>
    </view>

    <!-- 地区选择器 -->
    <nut-picker
      v-model:visible="showRegionPicker"
      :columns="regionColumns"
      title="选择地区"
      @confirm="onRegionConfirm"
    />

    <!-- 删除确认弹窗 -->
    <nut-dialog
      v-model:visible="showDeleteDialog"
      title="确认删除"
      content="确定要删除该地址吗？"
      @confirm="confirmDelete"
      @cancel="showDeleteDialog = false"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import Taro from '@tarojs/taro'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

// 编辑模式
const editMode = ref(false)
const editId = ref<number | null>(null)

// 表单数据
const form = reactive({
  name: '',
  phone: '',
  address: '',
  isDefault: false
})

// 地区选择
const showRegionPicker = ref(false)
const regionText = ref('')

// 省市区数据（模拟数据）
const regionColumns = ref([
  [
    { text: '北京市', value: '110000' },
    { text: '上海市', value: '310000' },
    { text: '广东省', value: '440000' }
  ],
  [
    { text: '北京市', value: '110100' },
    { text: '上海市', value: '310100' },
    { text: '广州市', value: '440100' },
    { text: '深圳市', value: '440300' }
  ],
  [
    { text: '朝阳区', value: '110105' },
    { text: '海淀区', value: '110108' },
    { text: '西城区', value: '110102' },
    { text: '浦东新区', value: '310115' },
    { text: '黄浦区', value: '310101' },
    { text: '天河区', value: '440106' },
    { text: '越秀区', value: '440104' },
    { text: '南山区', value: '440305' },
    { text: '福田区', value: '440304' }
  ]
])

// 删除确认
const showDeleteDialog = ref(false)

// 计算属性
const canSave = computed(() => {
  return form.name.trim() && form.phone.trim() && form.address.trim()
})

onMounted(() => {
  const pages = Taro.getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const id = currentPage.options?.id
  
  if (id) {
    editMode.value = true
    editId.value = parseInt(id)
    
    // 加载编辑数据
    const address = userStore.addresses.find(a => a.id === editId.value)
    if (address) {
      form.name = address.name
      form.phone = address.phone
      form.address = address.address
      form.isDefault = address.isDefault
      // 简化处理，不解析地区
      regionText.value = '北京市 北京市 朝阳区'
    }
  }
  
  userStore.init()
})

// 地区选择确认
const onRegionConfirm = ({ selectedValue, selectedText }) => {
  regionText.value = selectedText.join(' ')
  showRegionPicker.value = false
}

// 保存地址
const handleSave = () => {
  if (!canSave.value) {
    Taro.showToast({
      title: '请填写完整信息',
      icon: 'none'
    })
    return
  }

  // 验证手机号
  if (!/^1[3-9]\d{9}$/.test(form.phone)) {
    Taro.showToast({
      title: '请输入正确的手机号',
      icon: 'none'
    })
    return
  }

  const addressData = {
    name: form.name.trim(),
    phone: form.phone.trim(),
    address: regionText.value + form.address.trim(),
    isDefault: form.isDefault,
    type: 'home' as const
  }

  if (editMode.value && editId.value) {
    // 编辑模式
    userStore.updateAddress(editId.value, addressData)
    Taro.showToast({
      title: '修改成功',
      icon: 'success'
    })
  } else {
    // 新增模式
    userStore.addAddress(addressData)
    Taro.showToast({
      title: '添加成功',
      icon: 'success'
    })
  }

  setTimeout(() => {
    Taro.navigateBack()
  }, 1500)
}

// 删除地址
const handleDelete = () => {
  showDeleteDialog.value = true
}

// 确认删除
const confirmDelete = () => {
  if (editId.value !== null) {
    userStore.deleteAddress(editId.value)
    Taro.showToast({
      title: '删除成功',
      icon: 'success'
    })
    
    setTimeout(() => {
      Taro.navigateBack()
    }, 1500)
  }
  
  showDeleteDialog.value = false
}
</script>

<style lang="scss" scoped>
.address-edit-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 20rpx;
  padding-bottom: 200rpx;
}

.form-section {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 0 30rpx;
}

.form-item {
  display: flex;
  align-items: center;
  padding: 30rpx 0;
  border-bottom: 1rpx solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }

  &.textarea-item {
    flex-direction: column;
    align-items: flex-start;
  }

  &.switch-item {
    justify-content: space-between;
  }
}

.form-label {
  width: 160rpx;
  font-size: 28rpx;
  color: #333;
  flex-shrink: 0;
}

.region-selector {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.region-text {
  font-size: 28rpx;
  color: #333;

  &.placeholder {
    color: #999;
  }
}

.address-textarea {
  width: 100%;
  margin-top: 20rpx;
}

// 保存按钮
.save-btn-wrapper {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background-color: #fff;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.save-btn {
  height: 80rpx;
  background-color: #ff6b35;
  border-radius: 40rpx;
  display: flex;
  justify-content: center;
  align-items: center;

  &.disabled {
    background-color: #ccc;
  }

  text {
    font-size: 30rpx;
    color: #fff;
    font-weight: 500;
  }
}

// 删除按钮
.delete-btn-wrapper {
  position: fixed;
  bottom: 120rpx;
  left: 0;
  right: 0;
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
}

.delete-btn {
  height: 80rpx;
  background-color: #fff;
  border-radius: 40rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  border: 1rpx solid #ff4d4f;

  text {
    font-size: 30rpx;
    color: #ff4d4f;
    font-weight: 500;
  }
}
</style>
