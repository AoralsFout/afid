<template>
    <div class="oauth-authorize-container">
        <div class="authorize-card">
            <div class="app-info">
                <div class="app-icon">
                    <i class="fas fa-cube"></i>
                </div>
                <h2>{{ clientInfo.client_name }}</h2>
                <p class="app-description">请求访问您的账户信息</p>
            </div>

            <div class="permissions-section">
                <h3>请求的权限：</h3>
                <ul class="permissions-list">
                    <li v-for="permission in requestedPermissions" :key="permission">
                        <i class="fas fa-check-circle"></i>
                        {{ permissionDescriptions[permission] || permission }}
                    </li>
                </ul>
            </div>

            <div class="action-buttons">
                <button @click="handleDeny" class="btn-deny" :disabled="loading">
                    取消
                </button>
                <button @click="handleApprove" class="btn-approve" :disabled="loading">
                    授权
                </button>
            </div>

            <div class="security-notice">
                <p><i class="fas fa-shield-alt"></i> 您将重定向到：{{ redirectUri }}</p>
                <p class="small-text">请确保您信任此应用并了解其隐私政策</p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '@/services/api'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const errorMessage = ref('')
const clientInfo = ref({
    name: '未知应用',
    description: '',
    icon: ''
})

// 从URL参数获取OAuth请求参数
const oauthParams = ref({
    client_id: route.query.client_id,
    redirect_uri: route.query.redirect_uri,
    response_type: route.query.response_type,
    scope: route.query.scope || '',
    state: route.query.state || ''
})

// 添加redirectUri计算属性
const redirectUri = ref(oauthParams.value.redirect_uri || '')

// 权限描述映射
const permissionDescriptions = {
    'profile': '查看您的基本信息（用户名、邮箱）',
    'email': '查看您的邮箱地址',
    'openid': '使用OpenID Connect登录'
}

// 解析请求的权限范围
const requestedPermissions = ref([])

// 获取客户端信息 - 修复API路径
const fetchClientInfo = async () => {
    try {
        const response = await api.get(`/oauth/clients/${oauthParams.value.client_id}`)
        clientInfo.value = response.data
    } catch (error) {
        console.error('获取客户端信息失败:', error)
        // 使用默认信息
        clientInfo.value = {
            client_name: '第三方应用',
            scope: ''
        }
    }
}

// 处理授权同意 - 修复API路径
const handleApprove = async () => {
  loading.value = true
  try {
    const response = await api.post('/oauth/authorize/consent', {
      client_id: oauthParams.value.client_id,
      redirect_uri: redirectUri.value,
      scope: oauthParams.value.scope,
      state: oauthParams.value.state
    });
    
    // 使用window.location进行重定向，避免CORS问题
    window.location.href = response.data.redirect_uri;
  } catch (error) {
    console.error('授权失败:', error);
    errorMessage.value = '授权失败：' + (error.response?.data?.error || error.message);
  } finally {
    loading.value = false
  }
};

// 处理拒绝授权 - 修复API路径
const handleDeny = async () => {
    loading.value = true
    try {
        const response = await api.post('/oauth/authorize/consent', {
            client_id: oauthParams.value.client_id,
            redirect_uri: oauthParams.value.redirect_uri,
            scope: oauthParams.value.scope,
            state: oauthParams.value.state,
            consent: 'deny'
        })

        // 重定向回客户端并携带错误信息
        window.location.href = response.data.redirect_uri
    } catch (error) {
        console.error('拒绝授权失败:', error)
        // 即使失败也重定向回客户端
        const errorParams = new URLSearchParams({
            error: 'access_denied',
            error_description: '用户拒绝授权'
        })
        if (oauthParams.value.state) {
            errorParams.append('state', oauthParams.value.state)
        }
        window.location.href = `${oauthParams.value.redirect_uri}?${errorParams.toString()}`
    }
}

// 解析权限范围
const parseScope = (scope) => {
    if (!scope) return []
    return scope.split(' ').filter(s => s.trim())
}

onMounted(() => {
    // 验证必要参数
    if (!oauthParams.value.client_id || !oauthParams.value.redirect_uri) {
        alert('无效的授权请求')
        router.push('/')
        return
    }

    // 设置redirectUri值
    redirectUri.value = oauthParams.value.redirect_uri

    // 解析权限范围
    requestedPermissions.value = parseScope(oauthParams.value.scope)

    // 获取客户端信息
    fetchClientInfo()
})
</script>

<style scoped>
.oauth-authorize-container {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 20px;
}

.authorize-card {
    background: white;
    border-radius: 12px;
    padding: 40px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
    max-width: 500px;
    width: 100%;
}

.app-info {
    text-align: center;
    margin-bottom: 30px;
}

.app-icon {
    width: 80px;
    height: 80px;
    border-radius: 16px;
    background: #f0f4ff;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 20px;
    font-size: 2rem;
    color: #667eea;
}

.app-icon img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 16px;
}

.app-info h2 {
    color: #2d3748;
    margin-bottom: 10px;
    font-size: 1.5rem;
}

.app-description {
    color: #718096;
    font-size: 0.9rem;
}

.permissions-section {
    margin-bottom: 30px;
}

.permissions-section h3 {
    color: #2d3748;
    margin-bottom: 15px;
    font-size: 1.1rem;
}

.permissions-list {
    list-style: none;
    padding: 0;
}

.permissions-list li {
    display: flex;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #e2e8f0;
}

.permissions-list li:last-child {
    border-bottom: none;
}

.permissions-list i {
    color: #48bb78;
    margin-right: 10px;
    font-size: 1.1rem;
}

.action-buttons {
    display: flex;
    gap: 15px;
    margin-bottom: 20px;
}

.action-buttons button {
    flex: 1;
    padding: 12px 20px;
    border: none;
    border-radius: 8px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
}

.btn-deny {
    background: #e2e8f0;
    color: #718096;
}

.btn-deny:hover:not(:disabled) {
    background: #cbd5e0;
}

.btn-approve {
    background: #667eea;
    color: white;
}

.btn-approve:hover:not(:disabled) {
    background: #5a67d8;
}

.action-buttons button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.security-notice {
    text-align: center;
    color: #718096;
    font-size: 0.9rem;
}

.security-notice i {
    color: #48bb78;
    margin-right: 5px;
}

.small-text {
    font-size: 0.8rem;
    margin-top: 5px;
}
</style>