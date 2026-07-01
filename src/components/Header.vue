<template>
  <div class="header">
    <div class="logo" @click="goHome">
      SmartEdu
    </div>

    <div class="nav">
      <span @click="goHome">首页</span>
      <span @click="goCourse">课程中心</span>
      <span @click="goResource">学习社区</span>
      <span @click="goAiChat">AI助手</span>
    </div>

    <el-input
      class="search"
      placeholder="搜索课程"
      @focus="goSearch"
    />

    <div
      class="user"
      @click="handleUserClick"
    >
      {{ isLogin ? '个人中心' : '登录 / 注册' }}
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const isLogin = ref(false)

onMounted(() => {
  isLogin.value =
    localStorage.getItem('isLogin') === 'true'
})

const goHome = () => {
  router.push('/')
}

const goSearch = () => {
  router.push('/search')
}

const goCourse = () => {
  router.push('/course')
}

const goResource = () => {
  router.push('/resource')
}

const goAiChat = () => {
  router.push('/aichat')
}

const handleUserClick = () => {
  if (isLogin.value) {
    router.push('/profile')
  } else {
    router.push('/login')
  }
}
</script>

<style scoped>
.header {
  height: 70px;
  display: flex;
  align-items: center;
  padding: 0 50px;
  border-bottom: 1px solid #eee;
  background: white;
}

.logo {
  font-size: 26px;
  font-weight: bold;
  color: #409eff;
  margin-right: 60px;
  cursor: pointer;
}

.nav {
  display: flex;
  gap: 30px;
  font-size: 16px;
}

.nav span {
  cursor: pointer;
}

.nav span:hover {
  color: #409eff;
}

.search {
  width: 230px;
  margin-left: auto;
  margin-right: 30px;
}

.user {
  color: #409eff;
  cursor: pointer;
  font-size: 16px;
}

.user:hover {
  color: #66b1ff;
}
</style>