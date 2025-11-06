import { ref } from 'vue'
import { defineStore } from 'pinia'
import { api } from '@/services/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('token'))
  const isAuthenticated = ref(false)

  // 验证token有效性的方法
  const validateToken = async () => {
    if (!token.value) {
      isAuthenticated.value = false
      return false
    }

    try {
      // 发送验证请求到后端
      await api.get('/auth/verify')
      isAuthenticated.value = true

      // 验证成功后获取用户信息
      await getProfile()

      return true
    } catch (error) {
      // token无效，清除状态
      logout()
      return false
    }
  }

  // 初始化时检查token
  if (token.value) {
    validateToken()
  }

  // 登录
  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });

      user.value = response.data.user
      token.value = response.data.token
      isAuthenticated.value = true

      // 存储token到localStorage
      localStorage.setItem('token', token.value)

      return response.data
    } catch (error) {
      // 处理邮箱未验证的错误
      if (error.response?.status === 403 && error.response?.data?.requiresVerification) {
        throw new Error('邮箱未验证，请先验证邮箱后再登录')
      }
      throw new Error(error.response?.data?.error || '登录失败')
    }
  }

  // 注册
  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData)
      return response.data
    } catch (error) {
      throw new Error(error.response?.data?.error || '注册失败')
    }
  }

  // 退出登录
  const logout = () => {
    user.value = null
    token.value = null
    isAuthenticated.value = false
    localStorage.removeItem('token')
  }

  // 获取用户信息
  const getProfile = async () => {
    try {
      const response = await api.get('/auth/profile')
      user.value = response.data.user
      return response.data
    } catch (error) {
      logout()
      throw error
    }
  }

  return {
    user,
    token,
    isAuthenticated,
    validateToken,
    login,
    register,
    logout,
    getProfile
  }
})