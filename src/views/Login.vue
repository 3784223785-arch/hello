<template>
  <div class="login-page">
    <div class="login-box">

      <h2>Login for smart-edu</h2>

      <div class="input-group">
        <input
          v-model="username"
          type="text"
          placeholder="输入用户名"
        />
      </div>

      <div class="input-group">
        <input
          v-model="password"
          type="password"
          placeholder="输入密码"
        />
      </div>

      <div class="forget">
        忘记密码
      </div>

      <button
        class="login-btn"
        @click="handleLogin"
      >
        登录
      </button>

      <label class="agree">
        <input
          type="checkbox"
          v-model="agree"
        />
        <span>登录即同意《用户服务协议》</span>
      </label>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()

const username = ref('')
const password = ref('')
const agree = ref(false)

const handleLogin = () => {

  if (!agree.value) {
    ElMessage({
      message: '请先勾选用户服务协议',
      type: 'warning'
    })
    return
  }

  if (
    username.value === '12345' &&
    password.value === '12345'
  ) {

    localStorage.setItem('isLogin', 'true')
    localStorage.setItem('userId', username.value)

    ElMessage({
      message: '登录成功',
      type: 'success'
    })

    setTimeout(() => {
      router.push('/profile')
    }, 800)

  } else {

    username.value = ''
    password.value = ''

    ElMessage({
      message: '输入错误，请重新输入',
      type: 'error'
    })
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: #409eff;
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-box {
  width: 380px;
  background: white;
  padding: 50px;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
}

.login-box h2 {
  color: #409eff;
  text-align: center;
  margin-bottom: 50px;
}

.input-group {
  margin-bottom: 30px;
}

.input-group input {
  width: 100%;
  border: none;
  border-bottom: 2px solid #dcdfe6;
  padding: 12px 0;
  font-size: 18px;
  outline: none;
}

.input-group input::placeholder {
  color: #c0c4cc;
}

.forget {
  text-align: right;
  color: #909399;
  font-size: 14px;
  margin-bottom: 35px;
  cursor: pointer;
}

.login-btn {
  width: 100%;
  height: 48px;
  border: none;
  border-radius: 25px;
  background: #409eff;
  color: white;
  font-size: 18px;
  cursor: pointer;
}

.login-btn:hover {
  background: #337ecc;
}

.agree {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 25px;
  font-size: 13px;
  color: #909399;
}

.agree input {
  margin-right: 8px;
}
</style>