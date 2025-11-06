<template>
    <div class="login">
        <h2>登录 AFID</h2>
        <form @submit.prevent="handleLogin">
            <div class="form-group">
                <label>邮箱:</label>
                <input v-model="form.email" type="email" required placeholder="请输入邮箱" />
            </div>
            <div class="form-group">
                <label>密码:</label>
                <input v-model="form.password" type="password" required placeholder="请输入密码" />
            </div>
            <button type="submit" :disabled="loading" class="btn btn-primary">
                {{ loading ? '登录中...' : '登录' }}
            </button>
        </form>

        <div v-if="error" class="error">{{ error }}</div>

        <!-- 添加邮箱未验证提示 -->
        <div v-if="showVerificationReminder" class="verification-reminder">
            <p>⚠️ 您的邮箱尚未验证</p>
            <p>请检查您的邮箱并点击验证链接完成验证。</p>
            <p>如果没有收到邮件，请检查垃圾邮件或联系管理员。</p>
        </div>

        <p class="register-link">
            还没有账号？
            <router-link to="/register">立即注册</router-link>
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
    email: '',
    password: ''
})

const loading = ref(false)
const error = ref('')
const showVerificationReminder = ref(false)

const handleLogin = async () => {
    loading.value = true
    error.value = ''
    showVerificationReminder.value = false

    try {
        await authStore.login(form.value.email, form.value.password)
        router.push('/')
    } catch (err) {
        error.value = err.message

        // 如果是邮箱未验证的错误，显示提示
        if (error.value.includes('邮箱未验证')) {
            showVerificationReminder.value = true
        }
    } finally {
        loading.value = false
    }
}
</script>

<style scoped>
.login {
    max-width: 400px;
    margin: 2rem auto;
    padding: 2rem;
    border: 1px solid #e0e0e0;
    background-color: #fff;
    border-radius: 8px;
    transition: box-shadow 0.3s ease;
}

.login:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.login h2 {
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