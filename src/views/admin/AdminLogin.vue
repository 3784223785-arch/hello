<template>
  <div class="login-page">

    <div class="login-card">

      <div class="title">
        Login for SmartEdu Management
      </div>

      <el-input
        v-model="username"
        placeholder="请输入管理员账号"
        class="input-box"
      />

      <el-input
        v-model="password"
        type="password"
        show-password
        placeholder="请输入密码"
        class="input-box"
      />

      <div class="remember-row">
        <el-checkbox v-model="remember">
          记住密码
        </el-checkbox>
      </div>

      <el-button
        class="login-btn"
        type="primary"
        @click="login"
      >
        登录
      </el-button>

      <div class="agree-row">
        <el-checkbox v-model="agree" />
        <span>
          登录即同意《管理员服务协议》
        </span>
      </div>

    </div>

  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()

const username = ref('')
const password = ref('')
const remember = ref(false)
const agree = ref(false)

const login = () => {

  if (!agree.value) {
    ElMessage.warning('请先同意管理员服务协议')
    return
  }

  if (
    username.value === 'admin' &&
    password.value === 'admin123'
  ) {
    localStorage.setItem('isAdmin', 'true')

    ElMessage.success('登录成功')

    router.push('/admin/dashboard')
  } else {
    ElMessage.error('账号或密码错误')
  }
}
</script>

<style scoped>
.login-page {
  width: 100%;
  height: 100vh;

  display: flex;
  justify-content: center;
  align-items: center;

  background: linear-gradient(
    135deg,
    #0f172a,
    #1e3a8a,
    #2563eb
  );
}

.login-card {
  width: 460px;

  background: white;

  border-radius: 20px;

  padding: 50px 40px;

  box-shadow: 0 20px 60px rgba(0,0,0,.25);

  display: flex;
  flex-direction: column;
}

.title {
  text-align: center;

  font-size: 26px;

  color: #409eff;

  font-weight: bold;

  margin-bottom: 40px;
}

.input-box {
  margin-bottom: 24px;
}

.remember-row {
  margin-bottom: 30px;
}

.login-btn {
  width: 100%;
  height: 50px;

  font-size: 18px;

  margin-bottom: 30px;
}

.agree-row {
  display: flex;
  align-items: center;
  justify-content: center;

  gap: 8px;

  color: #666;
  font-size: 14px;
}
</style>