<template>
  <div class="register">
    <h2>注册 AFID 账号</h2>
    <div class="tip">
      <p>用户名：1-15个字符。</p>
      <p>密码：6-30个字符，仅包含英文字符和数字。</p>
    </div>
    <form @submit.prevent="handleRegister">
      <div class="form-group">
        <label>用户名:</label>
        <input v-model="form.username" required placeholder="请输入用户名" />
      </div>
      <div class="form-group">
        <label>邮箱:</label>
        <input v-model="form.email" type="email" required placeholder="请输入邮箱" />
      </div>
      <div class="form-group">
        <label>密码:</label>
        <input v-model="form.password" type="password" required placeholder="请输入密码" />
      </div>
      <button type="submit" :disabled="loading" class="btn btn-primary">
        {{ loading ? '注册中...' : '注册' }}
      </button>
    </form>

    <div v-if="error" class="error">{{ error }}</div>
    <div v-if="success" class="success">{{ success }}</div>

    <!-- 添加邮箱验证提示 -->
    <div v-if="showVerificationHint" class="verification-hint">
      <p>✅ 注册成功！</p>
      <p>我们已向您的邮箱发送了验证链接，请检查邮箱并完成验证。</p>
      <p>验证成功后即可登录。</p>
    </div>

    <p class="login-link">
      已有账号？
      <router-link to="/login">立即登录</router-link>
    </p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()

const form = ref({
  username: '',
  email: '',
  password: ''
})

const loading = ref(false)
const error = ref('')
const success = ref('')
const showVerificationHint = ref(false)

// 添加验证函数
const validateForm = () => {
  // 用户名验证：不超过15个字符
  if (form.value.username.length > 15) {
    error.value = '用户名不能超过15个字符'
    return false
  }

  // 邮箱格式验证
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(form.value.email)) {
    error.value = '请输入有效的邮箱地址'
    return false
  }

  // 密码验证：仅英文字符或数字，6-30字符
  const passwordRegex = /^[a-zA-Z0-9]+$/
  if (!passwordRegex.test(form.value.password)) {
    error.value = '密码只能包含英文字符和数字'
    return false
  }

  if (form.value.password.length > 30) {
    error.value = '密码不能超过30个字符'
    return false
  }

  if (form.value.password.length < 6) {
    error.value = '密码不能少于6个字符'
    return false
  }

  return true
}

const handleRegister = async () => {
  // 先进行前端验证
  if (!validateForm()) {
    return
  }

  loading.value = true
  error.value = ''
  success.value = ''
  showVerificationHint.value = false

  try {
    await authStore.register(form.value)
    success.value = '注册成功！'
    showVerificationHint.value = true

    // 清空表单
    form.value = { username: '', email: '', password: '' }

  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register {
  max-width: 400px;
  margin: 2rem auto;
  padding: 2rem;
  border: 1px solid #e0e0e0;
  background-color: #fff;
  border-radius: 8px;
  transition: box-shadow 0.3s ease;
}

.register:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.register h2 {
  font-size: 24px;
  font-weight: normal;
  margin-bottom: 20px;
  color: #333;
}

.form-group {
  margin-bottom: 1rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: normal;
}

input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  outline: none;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

input:focus {
  border-color: #4CAF50;
  box-shadow: 0 0 5px rgba(76, 175, 80, 0.5);
}

.error {
  color: #f44336;
  margin: 1rem 0;
}

.success {
  color: #4CAF50;
  margin: 1rem 0;
}

.verification-hint {
  background-color: #e8f5e8;
  border: 1px solid #4CAF50;
  border-radius: 4px;
  padding: 1rem;
  margin: 1rem 0;
}

.verification-hint p {
  margin: 0.5rem 0;
}

.tip {
  background-color: #e8f5e8;
  border: 1px solid #4CAF50;
  border-radius: 4px;
  padding: 10px;
  margin: 10px 0;
}

.tip p{
  margin: 5px 0;
  font-size: 14px;
}


.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  text-decoration: none;
  display: inline-block;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.btn-primary {
  background-color: #4CAF50;
  color: white;
}

.btn-secondary {
  background-color: #f44336;
  color: white;
}

.login-link {
  margin-top: 1rem;
  font-size: 14px;
  color: #666;
}
</style>