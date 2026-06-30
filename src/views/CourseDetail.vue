<template>
  <div class="detail-page">
    <!-- 顶部栏 -->
    <div class="top-bar">
      <div class="logo" @click="goHome">SmartEdu</div>
      <button class="back-btn" @click="goCourseCenter">返回课程中心</button>
    </div>

    <div class="detail-card">
      <!-- 课程标题区域 -->
      <div class="course-header">
        <h1>{{ course.name }}</h1>
        <div class="teacher-text">{{ course.teacher }}</div>
      </div>

      <!-- 课程基础信息 -->
      <div class="info-row">
        <span>年级：{{ course.grade }}</span>
        <span>科目：{{ course.subject }}</span>
        <span>浏览量：{{ course.views }}</span>
        <span>收藏量：{{ course.favorites }}</span>
      </div>

      <!-- 课程简介 -->
      <div class="content">
        <h2>课程简介</h2>
        <p>{{ course.description }}</p>
      </div>

      <!-- 课程内容：图片 + 视频 -->
      <div class="content">
        <h2>课程内容</h2>

        <div class="media-area">
          <div class="image-box">
            <h3>课程图片</h3>

            <img
              v-if="course.imageUrl"
              :src="course.imageUrl"
              alt="课程图片"
              class="course-image"
            />

            <div v-else class="empty-media">
              暂无课程图片，后期可接入数据库图片地址
            </div>
          </div>

          <div class="video-box">
            <h3>课程视频</h3>

            <video
              v-if="course.videoUrl"
              class="course-video"
              :src="course.videoUrl"
              controls
            ></video>

            <div v-else class="empty-media">
              暂无课程视频，后期可接入数据库视频地址
            </div>
          </div>
        </div>
      </div>

      <!-- 课件内容：PPT 链接接口 -->
      <div class="content small-content">
        <div class="section-line">
          <div>
            <h2>课件内容</h2>
            <p class="gray-text">
              这里预留 PPT 课件链接接口，后期可由数据库返回 pptUrl。
            </p>
          </div>

          <button class="link-btn" @click="openPpt">
            打开课件
          </button>
        </div>
      </div>

      <!-- 课程考核 -->
      <div class="content small-content">
        <div class="section-line">
          <div>
            <h2>课程考核</h2>
            <p class="gray-text">
              暂时设置为可触发按钮，后期可以跳转到考核页面。
            </p>
          </div>

          <button class="exam-btn" @click="handleExam">
            开始考核
          </button>
        </div>
      </div>

      <!-- 下方两个统计框 -->
      <div class="analysis-row">
        <div class="analysis-card">
          <h2>学习时长统计</h2>
          <div class="chart-placeholder">
            后端统计表预留区域
          </div>
        </div>

        <div class="analysis-card">
          <h2>错题反省分析</h2>
          <div class="chart-placeholder">
            后端统计表预留区域
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const goExam = () => {
  router.push(`/course/${route.params.id}/exam`)
}

const course = ref({})

let sessionStartTime = 0
let segmentStartTime = 0
let dayCheckTimer = null
let hasFinalSaved = false

const RING_SIZE = 30
const addViewAndHistory = () => {
  const userId = localStorage.getItem('userId') || '12345'
  const courseId = Number(route.params.id)

  let allCourses = JSON.parse(localStorage.getItem('allCourses')) || []

  if (allCourses.length === 0) {
    allCourses = [
      { id: 1, name: '函数专题', teacher: '张老师', grade: '高一', subject: '数学', views: 120, favorites: 35 },
      { id: 2, name: '集合基础', teacher: '李老师', grade: '高一', subject: '数学', views: 80, favorites: 50 },
      { id: 3, name: '三角函数', teacher: '王老师', grade: '高一', subject: '数学', views: 200, favorites: 35 },
      { id: 4, name: '文言文阅读', teacher: '赵老师', grade: '高一', subject: '语文', views: 96, favorites: 28 },
      { id: 5, name: '力学基础', teacher: '刘老师', grade: '高一', subject: '物理', views: 160, favorites: 42 },
      { id: 6, name: 'Vue3 项目实战', teacher: '李老师', grade: '高一', subject: '信息技术', views: 100, favorites: 20 },
      { id: 7, name: 'Python 数据分析', teacher: '王老师', grade: '高二', subject: '信息技术', views: 90, favorites: 18 },
      { id: 8, name: 'Java 基础入门', teacher: '张老师', grade: '高一', subject: '信息技术', views: 130, favorites: 22 }
    ]
  }

  const target = allCourses.find(item => item.id === courseId)

  if (target) {
    target.views = Number(target.views || 0) + 1
    course.value = {
      ...course.value,
      ...target
    }
  } else {
    course.value.views = Number(course.value.views || 0) + 1
    allCourses.push(course.value)
  }

  localStorage.setItem('allCourses', JSON.stringify(allCourses))

  const historyKey = `browseCourses_${userId}`
  const historyList = JSON.parse(localStorage.getItem(historyKey)) || []

  historyList.unshift({
    ...course.value,
    browseTime: new Date().toLocaleString()
  })

  localStorage.setItem(historyKey, JSON.stringify(historyList))
}
// 前端临时假数据
// 后期对接数据库时，可以由后端返回这些字段
const courses = [
  {
    id: 1,
    name: '函数专题',
    teacher: '张老师',
    grade: '高一',
    subject: '数学',
    views: 120,
    favorites: 35,
    description: '本课程主要讲解高中数学函数相关知识。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: ''
  },
  {
    id: 2,
    name: '集合基础',
    teacher: '李老师',
    grade: '高一',
    subject: '数学',
    views: 90,
    favorites: 20,
    description: '本课程主要讲解集合的基础概念。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: ''
  },
  {
    id: 3,
    name: '三角函数',
    teacher: '王老师',
    grade: '高一',
    subject: '数学',
    views: 200,
    favorites: 35,
    description: '本课程主要讲解三角函数的基本概念和常见题型。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: ''
  },
  {
    id: 4,
    name: '文言文阅读',
    teacher: '赵老师',
    grade: '高一',
    subject: '语文',
    views: 96,
    favorites: 28,
    description: '本课程主要讲解高中文言文阅读方法。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: ''
  },
  {
    id: 5,
    name: '力学基础',
    teacher: '刘老师',
    grade: '高一',
    subject: '物理',
    views: 160,
    favorites: 42,
    description: '本课程主要讲解高中物理力学基础内容。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: ''
  }
]

onMounted(() => {
  loadCourseDetail()
  startStudyTimer()
  addViewAndHistory()

  window.addEventListener('beforeunload', stopAndSaveStudyTime)
})

onBeforeUnmount(() => {
  stopAndSaveStudyTime()
  window.removeEventListener('beforeunload', stopAndSaveStudyTime)
})

// 加载课程详情
const loadCourseDetail = () => {
  const id = Number(route.params.id)

  const mockCourse = courses.find(item => item.id === id)

  let localCourse = null

  try {
    const saved = localStorage.getItem('currentCourseDetail')

    if (saved) {
      const parsed = JSON.parse(saved)

      if (parsed.id === id) {
        localCourse = parsed
      }
    }
  } catch (error) {
    localCourse = null
  }

  if (mockCourse || localCourse) {
    course.value = {
      ...mockCourse,
      ...localCourse
    }
  } else {
    ElMessage.error('课程不存在')
    router.push('/course')
  }
}

// 进入课程详情页后开始计时
const startStudyTimer = () => {
  sessionStartTime = Date.now()
  segmentStartTime = sessionStartTime

  // 检查是否跨天
  // 如果用户从 23:59 学到 00:01，会自动把前一天和后一天分开记录
  dayCheckTimer = setInterval(() => {
    checkDayCutoff()
  }, 1000)
}

// 跨天截断
const checkDayCutoff = () => {
  const now = Date.now()

  const segmentDate = getDateKey(segmentStartTime)
  const nowDate = getDateKey(now)

  if (segmentDate !== nowDate) {
    saveStudySegment(segmentStartTime, now)
    segmentStartTime = now
  }
}

// 离开课程详情页时停止计时并保存
const stopAndSaveStudyTime = () => {
  if (hasFinalSaved) return
  hasFinalSaved = true

  if (dayCheckTimer) {
    clearInterval(dayCheckTimer)
    dayCheckTimer = null
  }

  const endTime = Date.now()
  saveStudySegment(segmentStartTime, endTime)
}

// 保存一段学习时间
const saveStudySegment = (startTime, endTime) => {
  if (!course.value || !course.value.id) return
  if (!startTime || !endTime || endTime <= startTime) return

  const segments = splitTimeByDay(startTime, endTime)

  segments.forEach(item => {
    saveDailyStudyTime(item.date, item.seconds)
  })
}

// 把一段时间按照每天 00:00 到 23:59 切开
const splitTimeByDay = (startTime, endTime) => {
  const result = []
  let current = startTime

  while (current < endTime) {
    const currentDate = getDateKey(current)
    const nextMidnight = getNextMidnightTime(current)
    const segmentEnd = Math.min(endTime, nextMidnight)

    const seconds = Math.floor((segmentEnd - current) / 1000)

    if (seconds > 0) {
      result.push({
        date: currentDate,
        seconds
      })
    }

    current = segmentEnd
  }

  return result
}

// 保存某一天的学习时间到该课程的 30 位环形栈
const saveDailyStudyTime = (date, seconds) => {
  if (!seconds || seconds <= 0) return

  const userId = getUserId()
  const storageKey = `courseStudyTimeRing_${userId}`
  const allCourseRecords = readLocalObject(storageKey)

  const courseId = String(course.value.id)

  if (!allCourseRecords[courseId]) {
    allCourseRecords[courseId] = {
      courseId: course.value.id,
      courseName: course.value.name,
      teacher: course.value.teacher,
      ringSize: RING_SIZE,
      nextIndex: 0,
      records: createEmptyRing()
    }
  }

  const courseRecord = allCourseRecords[courseId]

  if (!Array.isArray(courseRecord.records)) {
    courseRecord.records = createEmptyRing()
  }

  if (courseRecord.records.length !== RING_SIZE) {
    courseRecord.records = normalizeRing(courseRecord.records)
  }

  if (typeof courseRecord.nextIndex !== 'number') {
    courseRecord.nextIndex = 0
  }

  courseRecord.courseName = course.value.name
  courseRecord.teacher = course.value.teacher

  // 如果当天已经有记录，则累加
  const sameDayIndex = courseRecord.records.findIndex(item => {
    return item && item.date === date
  })

  if (sameDayIndex !== -1) {
    courseRecord.records[sameDayIndex].totalSeconds += seconds
    courseRecord.records[sameDayIndex].updatedAt = new Date().toLocaleString()
  } else {
    // 如果当天没有记录，则写入 nextIndex
    // 第 31 天会覆盖第 1 天的位置
    courseRecord.records[courseRecord.nextIndex] = {
      date,
      totalSeconds: seconds,
      updatedAt: new Date().toLocaleString()
    }

    courseRecord.nextIndex = (courseRecord.nextIndex + 1) % RING_SIZE
  }

  allCourseRecords[courseId] = courseRecord
  localStorage.setItem(storageKey, JSON.stringify(allCourseRecords))
}

// 创建固定长度 30 的空环形栈
const createEmptyRing = () => {
  return new Array(RING_SIZE).fill(null)
}

// 保证 records 永远是长度 30
const normalizeRing = (records) => {
  const result = createEmptyRing()

  records.slice(0, RING_SIZE).forEach((item, index) => {
    result[index] = item
  })

  return result
}

// 获取本地日期，例如 2026-06-29
const getDateKey = (time) => {
  const date = new Date(time)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// 获取下一天 00:00 的时间戳
const getNextMidnightTime = (time) => {
  const date = new Date(time)

  date.setHours(24, 0, 0, 0)

  return date.getTime()
}

const getUserId = () => {
  return localStorage.getItem('userId') || 'guest'
}

const readLocalObject = (key) => {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : {}
  } catch (error) {
    return {}
  }
}

// 打开 PPT 课件
const openPpt = () => {
  if (course.value.pptUrl) {
    window.open(course.value.pptUrl, '_blank')
  } else {
    ElMessage.warning('课件暂未上传，后期可在 pptUrl 中接入 PPT 地址')
  }
}

// 课程考核按钮：跳转到课程考试页面
const handleExam = () => {
  const courseId = course.value.id || route.params.id

  localStorage.setItem('currentCourseDetail', JSON.stringify(course.value))

  router.push(`/course/${courseId}/exam`)
}

const goHome = () => {
  router.push('/')
}

const goCourseCenter = () => {
  router.push('/course')
}
</script>

<style scoped>
.detail-page {
  min-height: 100vh;
  background-color: #ffffff;
  padding: 0 36px 40px;
  box-sizing: border-box;
}

.top-bar {
  height: 86px;
  border-bottom: 1px solid #eef2f7;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  font-size: 32px;
  font-weight: 700;
  color: #409eff;
  cursor: pointer;
}

.back-btn {
  width: 150px;
  height: 44px;
  border: none;
  border-radius: 8px;
  background-color: #409eff;
  color: white;
  font-size: 16px;
  cursor: pointer;
}

.back-btn:hover {
  background-color: #337ecc;
}

.detail-card {
  margin-top: 40px;
  padding: 36px;
  border: 1px solid #dcdfe6;
  border-radius: 24px;
  box-sizing: border-box;
}

/* 课程名 + 教师 */
.course-header {
  margin-bottom: 28px;
}

.course-header h1 {
  margin: 0;
  font-size: 38px;
  font-weight: 700;
  color: #111;
}

.teacher-text {
  margin-top: 12px;
  font-size: 22px;
  color: #888;
}

/* 基础信息 */
.info-row {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  margin-bottom: 28px;
  font-size: 18px;
  color: #333;
}

/* 内容卡片 */
.content {
  margin-top: 28px;
  padding: 28px;
  background-color: #f7f9fc;
  border-radius: 16px;
}

.content h2 {
  margin: 0 0 18px;
  font-size: 26px;
}

.content p {
  font-size: 18px;
  line-height: 1.8;
}

.small-content {
  padding: 22px 28px;
}

/* 图片和视频区域 */
.media-area {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 28px;
}

.image-box,
.video-box {
  background-color: #ffffff;
  border: 1px solid #e4e7ed;
  border-radius: 14px;
  padding: 20px;
  box-sizing: border-box;
}

.image-box h3,
.video-box h3 {
  margin: 0 0 16px;
  font-size: 20px;
}

.course-image {
  width: 100%;
  height: 260px;
  object-fit: cover;
  border-radius: 12px;
}

.course-video {
  width: 100%;
  height: 260px;
  border-radius: 12px;
  background-color: #000;
}

.empty-media {
  height: 260px;
  border: 2px dashed #dcdfe6;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 17px;
  background-color: #fafafa;
}

/* 课件、考核行 */
.section-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.gray-text {
  margin: 0;
  color: #888;
}

.link-btn,
.exam-btn {
  min-width: 130px;
  height: 46px;
  border: none;
  border-radius: 10px;
  color: #ffffff;
  font-size: 16px;
  cursor: pointer;
}

.link-btn {
  background-color: #409eff;
}

.link-btn:hover {
  background-color: #337ecc;
}

.exam-btn {
  background-color: #67c23a;
}

.exam-btn:hover {
  background-color: #529b2e;
}

/* 底部两个统计框 */
.analysis-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 28px;
  margin-top: 28px;
}

.analysis-card {
  min-height: 220px;
  padding: 28px;
  background-color: #f7f9fc;
  border-radius: 16px;
  box-sizing: border-box;
}

.analysis-card h2 {
  margin: 0 0 20px;
  font-size: 26px;
}

.chart-placeholder {
  height: 130px;
  border: 2px dashed #dcdfe6;
  border-radius: 14px;
  color: #999;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
}
</style>