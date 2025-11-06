<template>
  <div class="reset-success">
    <div class="success-card">
      <div class="success-icon">✅</div>
      <h2>密码重置成功</h2>
      <p>您的密码已成功修改！</p>
      <p class="countdown">{{ countdown }}秒后将自动退出登录...</p>
      <button @click="handleManualLogout" class="btn btn-primary">立即退出</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()
const countdown = ref(5)
let timer = null

const handleManualLogout = () => {
  clearInterval(timer)
  authStore.logout()
  router.push('/login')
}

onMounted(() => {
  timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
      authStore.logout()
      router.push('/login')
    }
  }, 1000)
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})
</script>

<style scoped>
.reset-success {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
  padding: 2rem;
}

.success-card {
  text-align: center;
  padding: 2rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background-color: #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  max-width: 400px;
  width: 100%;
}

.success-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

h2 {
  font-size: 24px;
  font-weight: normal;
  margin-bottom: 1rem;
  color: #333;
}

p {
  margin-bottom: 1rem;
  color: #666;
}

.countdown {
  font-weight: bold;
  color: #4CAF50;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  text-decoration: none;
  display: inline-block;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.btn-primary {
  background-color: #4CAF50;
  color: white;
}
</style>