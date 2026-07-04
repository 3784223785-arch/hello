<template>
  <div class="admin-layout">
    <aside class="admin-sidebar">
      <div class="logo">
        <div class="logo-en">SmartEdu</div>
        <div class="logo-cn">后台管理系统</div>
      </div>

      <nav class="menu">
        <router-link to="/admin/dashboard" class="menu-item">
          首页概览
        </router-link>

        <router-link to="/admin/course" class="menu-item">
          课程管理
        </router-link>

        <router-link to="/admin/user" class="menu-item">
          用户管理
        </router-link>

        <router-link to="/admin/resource" class="menu-item">
          社区管理
        </router-link>

        <div class="exam-menu">
          <div
            class="menu-item exam-title"
            :class="{ active: isExamPage }"
            @click="goExamQuestion"
          >
            考核管理
          </div>

          <div v-if="isExamPage" class="sub-menu">
            <div
              class="sub-menu-item"
              :class="{ active: examTab === 'question' }"
              @click="goExamQuestion"
            >
              题目管理
            </div>

            <div
              class="sub-menu-item"
              :class="{ active: examTab === 'score' }"
              @click="goExamScore"
            >
              成绩管理
            </div>
          </div>
        </div>
      </nav>

      <div class="logout" @click="logout">
        退出登录
      </div>
    </aside>

    <main class="admin-main">
      <router-view />
    </main>
  </div>
</template>

<script>
export default {
  name: 'AdminLayout',
  computed: {
    isExamPage() {
      return this.$route.path === '/admin/exam'
    },
    examTab() {
      return this.$route.query.tab || 'question'
    }
  },
  methods: {
    goExamQuestion() {
      this.$router.push('/admin/exam?tab=question')
    },
    goExamScore() {
      this.$router.push('/admin/exam?tab=score')
    },
    logout() {
      localStorage.removeItem('adminToken')
      this.$router.push('/admin/login')
    }
  }
}
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: #f4f7fb;
}

.admin-sidebar {
  width: 240px;
  min-height: 100vh;
  background: #ffffff;
  padding: 40px 32px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #eef1f5;
  position: fixed;
  left: 0;
  top: 0;
  z-index: 10;
}

.logo {
  margin-bottom: 70px;
}

.logo-en {
  font-size: 24px;
  font-weight: 700;
  color: #409eff;
  margin-bottom: 8px;
}

.logo-cn {
  font-size: 28px;
  font-weight: 700;
  color: #409eff;
}

.menu {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.menu-item {
  text-decoration: none;
  color: #555;
  font-size: 20px;
  cursor: pointer;
}

.menu-item.router-link-active,
.menu-item.active {
  color: #409eff;
  font-weight: 700;
}

.exam-menu {
  display: flex;
  flex-direction: column;
}

.exam-title {
  line-height: 1;
}

.sub-menu {
  margin-top: 22px;
  padding-left: 34px;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.sub-menu-item {
  color: #555;
  font-size: 17px;
  cursor: pointer;
}

.sub-menu-item.active {
  color: #409eff;
  font-weight: 700;
}

.logout {
  margin-top: auto;
  color: #ff6b6b;
  font-size: 18px;
  cursor: pointer;
  padding-bottom: 30px;
}

.admin-main {
  margin-left: 240px;
  flex: 1;
  min-height: 100vh;
  padding: 40px;
  box-sizing: border-box;
  overflow-x: hidden;
}
</style>