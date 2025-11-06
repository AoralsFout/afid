import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/reset',
    name: 'reset',
    component: () => import('@/views/ResetView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/password-reset-success',
    name: 'password-reset-success',
    component: () => import('@/views/PasswordResetSuccess.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/oauth/authorize',
    name: 'oauth-authorize',
    component: () => import('@/views/OAuthAuthorizeView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/oauth/test-client',
    name: 'oauth-test-client',
    component: () => import('@/views/OAuthTestClient.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/oauth/callback',
    name: 'oauth-callback',
    component: () => import('@/views/OAuthTestClient.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  // 每次路由切换时验证token
  if (to.meta.requiresAuth) {
    const isValid = await authStore.validateToken()
    if (!isValid) {
      next('/login')
      return
    }
  }

  if (to.meta.requiresGuest && authStore.isAuthenticated) {
    next('/')
  } else {
    next()
  }
})

export default router