<template>
  <div class="dashboard-page">
    <!-- 顶部统计卡片 -->
    <div class="stat-row">
      <div class="stat-card">
        <div class="stat-title">课程数量</div>
        <div class="stat-number">{{ summary.courseCount }}</div>
      </div>

      <div class="stat-card">
        <div class="stat-title">用户数量</div>
        <div class="stat-number">{{ summary.userCount }}</div>
      </div>

      <div class="stat-card">
        <div class="stat-title">帖子数量</div>
        <div class="stat-number">{{ summary.postCount }}</div>
      </div>
    </div>

    <!-- 周统计图区域 -->
    <div class="chart-row">
      <div class="chart-card">
        <div class="section-title">用户上线周统计数</div>

        <div class="chart-box">
          <div
            v-for="item in userWeekData"
            :key="item.day"
            class="bar-item"
          >
            <div
              class="bar"
              :style="{ height: getBarHeight(item.value, userWeekData) + 'px' }"
            ></div>
            <span>{{ item.day }}</span>
          </div>
        </div>

        <div class="chart-tip">
          后期可接入后端接口：/api/admin/dashboard/user-week
        </div>
      </div>

      <div class="chart-card">
        <div class="section-title">帖子更新周统计数</div>

        <div class="chart-box">
          <div
            v-for="item in postWeekData"
            :key="item.day"
            class="bar-item"
          >
            <div
              class="bar"
              :style="{ height: getBarHeight(item.value, postWeekData) + 'px' }"
            ></div>
            <span>{{ item.day }}</span>
          </div>
        </div>

        <div class="chart-tip">
          后期可接入后端接口：/api/admin/dashboard/post-week
        </div>
      </div>
    </div>

    <!-- 系统操作日志 -->
    <div class="log-card">
      <div class="section-title">系统操作日志</div>

      <div v-if="logs.length > 0" class="log-list">
        <div
          v-for="log in logs"
          :key="log.id"
          class="log-item"
        >
          <span class="log-time">{{ log.time }}</span>
          <span class="log-content">{{ log.content }}</span>
        </div>
      </div>

      <div v-else class="empty-log">
        暂无系统操作日志
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'

const summary = reactive({
  courseCount: 0,
  userCount: 0,
  postCount: 0
})

// 图表区域先保留位置，后期由后端接口返回真实数据
const userWeekData = ref([
  { day: '周一', value: 0 },
  { day: '周二', value: 0 },
  { day: '周三', value: 0 },
  { day: '周四', value: 0 },
  { day: '周五', value: 0 },
  { day: '周六', value: 0 },
  { day: '周日', value: 0 }
])

const postWeekData = ref([
  { day: '周一', value: 0 },
  { day: '周二', value: 0 },
  { day: '周三', value: 0 },
  { day: '周四', value: 0 },
  { day: '周五', value: 0 },
  { day: '周六', value: 0 },
  { day: '周日', value: 0 }
])

const logs = ref([])

// 读取 localStorage 中的数组数据，防止 key 不存在时报错
const getLocalArray = (keys) => {
  for (const key of keys) {
    try {
      const value = JSON.parse(localStorage.getItem(key))
      if (Array.isArray(value)) {
        return value
      }
    } catch (error) {
      console.warn(`读取 ${key} 失败：`, error)
    }
  }

  return []
}

// 获取首页统计数据
const fetchSummary = async () => {
  /*
    后端接口预留：
    const res = await fetch('/api/admin/dashboard/summary')
    const data = await res.json()

    summary.courseCount = data.courseCount
    summary.userCount = data.userCount
    summary.postCount = data.postCount
  */

  // 当前前端阶段：优先从 localStorage 中读取真实录入数据
  const courses = getLocalArray(['allCourses', 'courses', 'courseList'])
  const users = getLocalArray(['allUsers', 'users', 'userList'])
  const posts = getLocalArray(['resourcePosts', 'posts', 'postList'])

  summary.courseCount = courses.length
  summary.userCount = users.length
  summary.postCount = posts.length
}

// 获取用户上线周统计
const fetchUserWeekData = async () => {
  /*
    后端接口预留：
    const res = await fetch('/api/admin/dashboard/user-week')
    const data = await res.json()

    userWeekData.value = data
  */

  const localData = getLocalArray(['userWeekData', 'adminUserWeekData'])

  if (localData.length > 0) {
    userWeekData.value = localData
  }
}

// 获取帖子更新周统计
const fetchPostWeekData = async () => {
  /*
    后端接口预留：
    const res = await fetch('/api/admin/dashboard/post-week')
    const data = await res.json()

    postWeekData.value = data
  */

  const localData = getLocalArray(['postWeekData', 'adminPostWeekData'])

  if (localData.length > 0) {
    postWeekData.value = localData
  }
}

// 获取真实系统操作日志
const fetchSystemLogs = async () => {
  /*
    后端接口预留：
    const res = await fetch('/api/admin/logs')
    const data = await res.json()

    logs.value = data
  */

  const localLogs = getLocalArray(['systemLogs', 'adminLogs', 'operationLogs'])

  logs.value = localLogs
}

// 根据数据大小自动计算柱状图高度
const getBarHeight = (value, list) => {
  const maxValue = Math.max(...list.map(item => Number(item.value) || 0))

  if (maxValue === 0) {
    return 8
  }

  return Math.max((Number(value) / maxValue) * 150, 8)
}

onMounted(() => {
  fetchSummary()
  fetchUserWeekData()
  fetchPostWeekData()
  fetchSystemLogs()
})
</script>

<style scoped>
.dashboard-page {
  width: 100%;
  min-height: 100vh;
  background: #f5f7fb;
  box-sizing: border-box;
}

.stat-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 28px;
}

.stat-card {
  height: 130px;
  background: #ffffff;
  border-radius: 18px;
  padding: 26px 30px;
  box-sizing: border-box;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04);
}

.stat-title,
.section-title {
  color: #555;
  font-size: 22px;
  font-weight: 600;
}

.stat-number {
  color: #409eff;
  font-size: 36px;
  font-weight: 700;
  margin-top: 16px;
}

.chart-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 28px;
  margin-top: 34px;
}

.chart-card {
  height: 290px;
  background: #ffffff;
  border-radius: 18px;
  padding: 28px 30px 22px;
  box-sizing: border-box;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04);
}

.chart-box {
  height: 170px;
  margin-top: 24px;
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  border-left: 2px solid #dcdfe6;
  border-bottom: 2px solid #dcdfe6;
  padding: 0 16px;
  box-sizing: border-box;
}

.bar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666;
}

.bar {
  width: 30px;
  background: #409eff;
  border-radius: 6px 6px 0 0;
  transition: height 0.3s;
}

.chart-tip {
  margin-top: 10px;
  font-size: 13px;
  color: #999;
}

.log-card {
  margin-top: 34px;
  min-height: 260px;
  background: #ffffff;
  border-radius: 18px;
  padding: 28px 30px;
  box-sizing: border-box;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04);
}

.log-list {
  margin-top: 24px;
}

.log-item {
  min-height: 44px;
  line-height: 44px;
  border-bottom: 1px solid #eef2f7;
  color: #666;
  font-size: 16px;
}

.log-time {
  display: inline-block;
  width: 180px;
  color: #666;
}

.log-content {
  color: #555;
}

.empty-log {
  margin-top: 36px;
  color: #999;
  font-size: 16px;
}
</style>