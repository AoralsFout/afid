<template>
    <div class="reset">
        <h2>修改 AFID 密码</h2>
        <div class="warn">每30天只能修改一次密码！请谨慎修改</div>
        <form @submit.prevent="handleLogin">
            <div class="form-group">
                <label>新密码:</label>
                <input v-model="newPassword" type="password" required placeholder="请输入新密码" />
            </div>
            <div class="form-group">
                <label>确认新密码:</label>
                <input v-model="confirmPassword" type="password" required placeholder="请输入确认密码" />
            </div>
            <div class="buttons">
                <button type="submit" :disabled="loading" @click="handlePasswordReset" class="btn btn-primary">
                    {{ loading ? '处理中...' : '确认修改' }}
                </button>
                <button type="button" @click="handleCancle" class="btn btn-secondary">取消</button>
            </div>
        </form>
        <div v-if="error" class="error">{{ error }}</div>
        <div v-if="success" class="success">{{ success }}</div>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { api } from '@/services/api';
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()

const newPassword = ref('');
const confirmPassword = ref('');
const loading = ref(false);
const error = ref('');
const success = ref('');

// 添加密码格式验证
const validatePassword = (password) => {
  // 密码验证：仅英文字符或数字，不超过30字符
  const passwordRegex = /^[a-zA-Z0-9]+$/
  if (!passwordRegex.test(password)) {
    return '密码只能包含英文字符和数字'
  }
  
  if (password.length > 30) {
    return '密码不能超过30个字符'
  }
  
  if (password.length < 6) {
    return '密码不能少于6个字符'
  }
  
  return null
}


const handlePasswordReset = async () => {
  if (newPassword.value !== confirmPassword.value) {
    error.value = '两次输入的密码不一致';
    return;
  }
  
  // 密码格式验证
  const passwordError = validatePassword(newPassword.value)
  if (passwordError) {
    error.value = passwordError;
    return;
  }

  loading.value = true;
  error.value = '';

  try {
    const response = await api.post('/auth/request-password-reset', {
      email: authStore.user.email,
      newPassword: newPassword.value
    });

    let countdown = 5;
    const interval = setInterval(() => {
      countdown--;
      success.value = `密码重置链接已发送到您的邮箱，请点击链接完成密码修改，${countdown}秒后将返回首页`;
      if (countdown <= 0) {
        clearInterval(interval);
        router.push('/')
      }
    }, 1000);

  } catch (err) {
    error.value = err.response?.data?.error || '请求失败';
  } finally {
    loading.value = false;
  }
};

const handleCancle = () => {
    router.push('/')
}
</script>

<style scoped>
.reset {
    max-width: 400px;
    margin: 2rem auto;
    padding: 2rem;
    border: 1px solid #e0e0e0;
    background-color: #fff;
    border-radius: 8px;
    transition: box-shadow 0.3s ease;
}

.reset:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.reset h2 {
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

.warn {
    color: #f44336;
    margin: 1rem 0;
}

.verification-reminder {
    background-color: #fff3cd;
    border: 1px solid #ffc107;
    border-radius: 4px;
    padding: 1rem;
    margin: 1rem 0;
    color: #856404;
}

.verification-reminder p {
    margin: 0.5rem 0;
}

.buttons {
    display: flex;
    gap: 10px;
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

.register-link {
    margin-top: 1rem;
    font-size: 14px;
    color: #666;
}
</style>