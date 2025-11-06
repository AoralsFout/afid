<template>
  <div class="test-client">
    <h2>OAuth2.0 测试客户端</h2>
    
    <div class="client-info">
      <h3>客户端信息</h3>
      <p><strong>客户端ID:</strong> test_client</p>
      <p><strong>客户端密钥:</strong> test_secret</p>
      <p><strong>重定向URI:</strong> http://localhost:5173/oauth/callback</p>
    </div>

    <div class="auth-request">
      <h3>发起授权请求</h3>
      <button @click="startOAuthFlow" class="btn-auth">
        开始OAuth2.0授权流程
      </button>
    </div>

    <div v-if="accessToken" class="token-info">
      <h3>获取到的令牌信息</h3>
      <p><strong>访问令牌:</strong> {{ accessToken }}</p>
      <p><strong>刷新令牌:</strong> {{ refreshToken }}</p>
      <p><strong>过期时间:</strong> {{ expiresIn }} 秒</p>
      
      <button @click="getUserInfo" class="btn-userinfo">
        获取用户信息
      </button>
      
      <div v-if="userInfo" class="user-info">
        <h4>用户信息</h4>
        <pre>{{ JSON.stringify(userInfo, null, 2) }}</pre>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '@/services/api'  // 改为命名导入

const accessToken = ref('')
const refreshToken = ref('')
const expiresIn = ref('')
const userInfo = ref(null)

const startOAuthFlow = async () => {
  try {
    // 使用API调用获取授权URL
    const response = await api.get('/oauth/authorize', {
      params: {
        client_id: 'test_client',
        redirect_uri: 'http://localhost:5173/oauth/callback',
        response_type: 'code',
        scope: 'profile email',
        state: 'test_state_123'
      }
    })
    
    // 从响应中获取重定向URL并跳转
    if (response.data.redirectUrl) {
      window.location.href = response.data.redirectUrl;
    }
  } catch (error) {
    console.error('获取授权URL失败:', error);
    alert('获取授权URL失败');
  }
}

const getUserInfo = async () => {
  try {
    const response = await api.get('/oauth/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken.value}`
      }
    })
    userInfo.value = response.data
  } catch (error) {
    console.error('获取用户信息失败:', error)
    alert('获取用户信息失败')
  }
}

// 检查URL中是否有授权码（用于回调处理）
const checkForAuthCode = () => {
  const urlParams = new URLSearchParams(window.location.search)
  const code = urlParams.get('code')
  const error = urlParams.get('error')
  
  if (error) {
    alert(`授权失败: ${error} - ${urlParams.get('error_description')}`)
    return
  }
  
  if (code) {
    exchangeCodeForToken(code)
  }
}

const exchangeCodeForToken = async (code) => {
  try {
    const response = await api.post('/oauth/token', {
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: 'http://localhost:5173/oauth/callback',
      client_id: 'test_client',
      client_secret: 'test_secret'
    })
    
    const { access_token, refresh_token, expires_in } = response.data
    accessToken.value = access_token
    refreshToken.value = refresh_token
    expiresIn.value = expires_in
  } catch (error) {
    console.error('令牌交换失败:', error)
    alert('令牌交换失败')
  }
}

// 组件挂载时检查授权码
onMounted(() => {
  checkForAuthCode()
})
</script>

<style scoped>
.test-client {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
}

.client-info, .auth-request, .token-info {
  margin-bottom: 30px;
  padding: 20px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f7fafc;
}

.btn-auth, .btn-userinfo {
  padding: 12px 24px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
}

.btn-auth:hover, .btn-userinfo:hover {
  background: #5a67d8;
}

.user-info {
  margin-top: 20px;
  padding: 15px;
  background: white;
  border: 1px solid #cbd5e0;
  border-radius: 6px;
}

.user-info pre {
  white-space: pre-wrap;
  word-wrap: break-word;
}
</style>