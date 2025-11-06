<template>
    <div class="home">
        <div v-if="authStore.isAuthenticated">
            <div class="welcome">{{ welcomeWord }}，{{ authStore.user.username }}</div>
            <div class="infoContainer">
                <div class="infoContainer left">
                    <div class="infoBox">
                        <div class="infoBoxTitle">用户信息</div>
                        <div class="infoBoxContent">
                            <div class="infoColumnLeft">
                                <div class="infoItem">
                                    <div class="infoTitle">ID</div>
                                    <div class="infoDesc">{{ authStore.user.id }}</div>
                                </div>
                                <div class="infoItem">
                                    <div class="infoTitle">邮箱</div>
                                    <div class="infoDesc">{{ authStore.user.email }}</div>
                                </div>
                            </div>
                            <div class="infoColumnRight">
                                <div class="infoItem">
                                    <div class="infoTitle">用户名</div>
                                    <div class="infoDesc">{{ authStore.user.username }}</div>
                                </div>
                                <div class="infoItem">
                                    <div class="infoTitle">注册时间</div>
                                    <div class="infoDesc">{{ new Date(authStore.user.created_at).toLocaleString() }}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="infoContainer right">
                    <div class="infoBox">
                        <div class="infoBoxTitle">更多操作</div>
                        <div class="infoBoxContent">
                            <button class="btn btn-primary" @click="handleReset">修改密码</button>
                            <button class="btn btn-secondary" @click="handleLogout">退出登录</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div v-else>
            <p>请先登录或注册</p>
            <router-link to="/login" class="btn btn-primary">登录</router-link>
            <router-link to="/register" class="btn btn-secondary">注册</router-link>
        </div>
    </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import { ref, onMounted } from 'vue'

const authStore = useAuthStore()
const router = useRouter()

const welcomeWord = ref('')

const createWelcomeWord = () => {
    const hour = new Date().getHours()
    if (hour < 12) {
        welcomeWord.value = '🌄早上好'
    } else if (hour < 18) {
        welcomeWord.value = '☀️下午好'
    } else {
        welcomeWord.value = '🌙晚上好'
    }
}

onMounted(() => {
    createWelcomeWord()
})

const handleLogout = () => {
    authStore.logout()
    router.push('/login')
}

const handleReset = () => {
    router.push('/reset')
}
</script>

<style scoped>
.home {
    display: flex;
    flex-direction: column;
    padding: 2rem;
}

.btn {
    margin: 0.5rem;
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

.btn-secondary {
    background-color: #f44336;
    color: white;
}

.welcome {
    font-size: 24px;
    font-weight: normal;
    margin-bottom: 20px;
    color: #333;
}

.infoContainer {
    display: flex;
    flex-direction: row;
    gap: 20px;
    margin: 20px 0;
}

.infoContainer .left {
    width: 60%;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.infoContainer .right {
    width: 40%;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.infoBox {
    display: flex;
    flex-direction: column;
    width: 100%;
    padding: 24px;
    border-radius: 8px;
    border: 1px solid #e0e0e0;
    background: white;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.infoBoxTitle {
    font-size: 20px;
    font-weight: normal;
    margin-bottom: 16px;
    color: #333;
    border-bottom: 2px solid #ccc;
    padding-bottom: 8px;
}

.infoBoxContent {
    display: flex;
    flex-direction: row;
    gap: 30px;
}

.infoColumnLeft,
.infoColumnRight {
    flex: 1;
}

.infoItem {
    margin-bottom: 16px;
}

.infoTitle {
    font-size: 14px;
    color: #666;
    margin-bottom: 4px;
    font-weight: lighter;
}

.infoDesc {
    font-size: 16px;
    color: #333;
    font-weight: normal;
    padding: 8px 12px;
    background-color: #f8f9fa;
    border-radius: 4px;
}

p {
    margin-bottom: 20px;
    color: #666;
    font-size: 18px;
}

/* 响应式布局 - 平板设备 */
@media (max-width: 1024px) {
    .home {
        padding: 1.5rem;
    }

    .infoContainer {
        flex-direction: column;
        gap: 15px;
    }

    .infoContainer .left,
    .infoContainer .right {
        width: 100%;
    }

    .infoBox {
        padding: 20px;
    }

    .infoBoxContent {
        flex-direction: column;
        gap: 20px;
    }

    .btn {
        padding: 0.7rem 1.3rem;
        font-size: 14px;
    }
}

/* 响应式布局 - 移动设备 */
@media (max-width: 768px) {
    .home {
        padding: 1rem;
    }

    .infoBox {
        padding: 16px;
    }

    .infoBoxTitle {
        font-size: 18px;
        margin-bottom: 12px;
    }

    .infoBoxContent {
        gap: 15px;
    }

    .infoItem {
        margin-bottom: 12px;
    }

    .infoTitle {
        font-size: 13px;
    }

    .infoDesc {
        font-size: 14px;
        padding: 6px 10px;
    }

    .btn {
        margin: 0.3rem;
        padding: 0.6rem 1.2rem;
        font-size: 13px;
    }

    p {
        font-size: 16px;
        margin-bottom: 15px;
    }
}

/* 响应式布局 - 小屏移动设备 */
@media (max-width: 480px) {
    .home {
        padding: 0.8rem;
    }

    .infoBox {
        padding: 12px;
    }

    .infoBoxTitle {
        font-size: 16px;
        padding-bottom: 6px;
    }

    .infoDesc {
        font-size: 13px;
        padding: 5px 8px;
    }

    .btn {
        padding: 0.5rem 1rem;
        font-size: 12px;
        margin: 0.2rem;
    }

    p {
        font-size: 15px;
    }
}
</style>