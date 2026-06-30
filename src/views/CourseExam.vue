<template>
  <div class="exam-page">
    <!-- 顶部栏 -->
    <div class="top-bar">
      <div class="logo" @click="goHome">SmartEdu</div>

      <div class="top-actions">
        <button class="back-btn" @click="goCourseDetail">返回课程详情</button>
        <button class="back-btn" @click="goCourseCenter">返回课程中心</button>
      </div>
    </div>

    <!-- 考试主体 -->
    <div class="exam-card">
      <div class="exam-header">
        <div>
          <h1>{{ course.name }} - 课程考核</h1>
          <p>{{ course.teacher }}</p>
        </div>

        <div class="exam-info">
          <span>题目数量：{{ questions.length }}</span>
          <span>总分：{{ totalScore }} 分</span>
        </div>
      </div>

      <!-- 加载中 -->
      <div v-if="loading" class="status-box">
        正在加载考核内容...
      </div>

      <!-- 今日已提交 -->
      <div v-else-if="hasSubmittedToday" class="submitted-box">
        <h2>今日已完成考核</h2>
        <p>该课程每天仅可提交一次，请明天再来。</p>
      </div>

      <!-- 没有题目 -->
      <div v-else-if="questions.length === 0" class="status-box">
        暂无考核题目，等待后端接口返回题库。
      </div>

      <!-- 题目列表 -->
      <div v-else>
        <div
          v-for="(question, index) in questions"
          :key="question.id"
          class="question-card"
        >
          <div class="question-title">
            {{ index + 1 }}. {{ question.title }}
            <span class="score-text">（{{ question.score }}分）</span>
          </div>

          <div class="options">
            <div
              v-for="option in question.options"
              :key="option.value"
              class="option-item"
              :class="{ active: answers[question.id] === option.value }"
              @click="selectAnswer(question.id, option.value)"
            >
              <span class="option-label">{{ option.value }}</span>
              <span>{{ option.text }}</span>
            </div>
          </div>
        </div>

        <!-- 提交区域 -->
        <div class="submit-area">
          <button class="submit-btn" @click="submitExam">
            提交考核
          </button>
        </div>
      </div>

      <!-- 已提交成功提示 -->
      <div v-if="isSubmitted" class="finish-box">
        <h2>考核已提交</h2>
        <p>本次考核已经结束，今日不能再次提交该课程考核。</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()

const course = ref({
  id: '',
  name: '',
  teacher: ''
})

const questions = ref([])
const answers = ref({})
const loading = ref(false)
const isSubmitted = ref(false)
const hasSubmittedToday = ref(false)

const totalScore = computed(() => {
  return questions.value.reduce((sum, item) => {
    return sum + Number(item.score || 0)
  }, 0)
})

onMounted(() => {
  loadCourseBaseInfo()
  checkTodaySubmitStatus()

  if (!hasSubmittedToday.value) {
    loadExamFromBackend()
  }
})

/**
 * 加载课程基础信息
 * 这里先从 CourseDetail 页面保存的 currentCourseDetail 中读取
 * 后期也可以完全改成后端接口返回
 */
const loadCourseBaseInfo = () => {
  const courseId = Number(route.params.id)

  let localCourse = null

  try {
    const saved = localStorage.getItem('currentCourseDetail')

    if (saved) {
      const parsed = JSON.parse(saved)

      if (Number(parsed.id) === courseId) {
        localCourse = parsed
      }
    }
  } catch (error) {
    localCourse = null
  }

  if (localCourse) {
    course.value = {
      id: localCourse.id,
      name: localCourse.name,
      teacher: localCourse.teacher
    }
  } else {
    course.value = {
      id: courseId,
      name: `课程 ${courseId}`,
      teacher: '教师信息待接口返回'
    }
  }
}

/**
 * 从后端接口获取考核题目
 *
 * 推荐后端接口：
 * GET /api/course/{courseId}/exam
 *
 * 推荐返回格式：
 * {
 *   course: {
 *     id: 2,
 *     name: "集合基础",
 *     teacher: "李老师"
 *   },
 *   questions: [
 *     {
 *       id: 201,
 *       title: "集合 A={1,2,3}，集合 B={2,3,4}，A∩B 等于？",
 *       score: 20,
 *       options: [
 *         { value: "A", text: "{1,2}" },
 *         { value: "B", text: "{2,3}" },
 *         { value: "C", text: "{3,4}" },
 *         { value: "D", text: "{1,4}" }
 *       ]
 *     }
 *   ]
 * }
 *
 * 注意：
 * 前端不需要接收 answer。
 * 正确答案和判分应该交给后端处理。
 */
const loadExamFromBackend = async () => {
  loading.value = true

  try {
    const courseId = route.params.id

    const res = await fetch(`/api/course/${courseId}/exam`, {
      method: 'GET'
    })

    if (!res.ok) {
      throw new Error('获取考核内容失败')
    }

    const data = await res.json()

    if (data.course) {
      course.value = {
        ...course.value,
        ...data.course
      }
    }

    questions.value = normalizeQuestions(data.questions || [])
  } catch (error) {
    ElMessage.error('考核内容加载失败，请检查后端接口是否开启')
    questions.value = []
  } finally {
    loading.value = false
  }
}

/**
 * 统一整理题目格式，避免后端字段略有差异导致页面报错
 */
const normalizeQuestions = (list) => {
  return list.map((item, index) => {
    return {
      id: item.id || item.questionId || index + 1,
      title: item.title || item.questionTitle || item.content || '未命名题目',
      score: item.score || 0,
      options: normalizeOptions(item.options || [])
    }
  })
}

const normalizeOptions = (options) => {
  return options.map((item, index) => {
    const value = item.value || item.optionKey || String.fromCharCode(65 + index)

    return {
      value,
      text: item.text || item.optionText || item.content || ''
    }
  })
}

const selectAnswer = (questionId, value) => {
  if (isSubmitted.value || hasSubmittedToday.value) return

  answers.value[questionId] = value
}

/**
 * 提交考核
 *
 * 要求：
 * 只要用户点击提交，就算本次考核结束。
 * 不再要求必须全部作答。
 * 不在前端判分。
 *
 * 推荐后端接口：
 * POST /api/course/{courseId}/exam/submit
 */
const submitExam = async () => {
  if (hasSubmittedToday.value) {
    ElMessage.warning('该课程今日已经提交过考核')
    return
  }

  const courseId = Number(route.params.id)
  const userId = getUserId()

  const submitData = {
    userId,
    courseId,
    submitDate: getTodayKey(),
    answers: Object.entries(answers.value).map(([questionId, answer]) => {
      return {
        questionId: Number(questionId),
        answer
      }
    })
  }

  try {
    const res = await fetch(`/api/course/${courseId}/exam/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(submitData)
    })

    if (!res.ok) {
      throw new Error('提交考核失败')
    }

    markTodaySubmitted()
    isSubmitted.value = true
    hasSubmittedToday.value = true

    ElMessage.success('考核已提交')
  } catch (error) {
    /**
     * 现在后端可能还没接好。
     * 为了前端流程能先跑通，这里临时也会记录本地提交状态。
     * 后期后端完成后，如果希望必须后端成功才算提交，可以删除 catch 里的这三行。
     */
    markTodaySubmitted()
    isSubmitted.value = true
    hasSubmittedToday.value = true

    ElMessage.warning('后端接口暂未连通，已先在前端记录为今日已提交')
  }
}

/**
 * 检查今天是否已经提交过该课程考核
 */
const checkTodaySubmitStatus = () => {
  const userId = getUserId()
  const courseId = String(route.params.id)
  const today = getTodayKey()

  const key = `courseExamSubmitLimit_${userId}`
  const records = readLocalObject(key)

  hasSubmittedToday.value = records[courseId] === today
}

/**
 * 标记今天已经提交过
 */
const markTodaySubmitted = () => {
  const userId = getUserId()
  const courseId = String(route.params.id)
  const today = getTodayKey()

  const key = `courseExamSubmitLimit_${userId}`
  const records = readLocalObject(key)

  records[courseId] = today

  localStorage.setItem(key, JSON.stringify(records))
}

/**
 * 获取今天日期，格式：2026-06-29
 */
const getTodayKey = () => {
  const date = new Date()

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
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

const goHome = () => {
  router.push('/')
}

const goCourseCenter = () => {
  router.push('/course')
}

const goCourseDetail = () => {
  router.push(`/course/${route.params.id}`)
}
</script>

<style scoped>
.exam-page {
  width: 100%;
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

.top-actions {
  display: flex;
  gap: 14px;
}

.back-btn {
  height: 44px;
  padding: 0 20px;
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

.exam-card {
  margin-top: 40px;
  padding: 36px;
  border: 1px solid #dcdfe6;
  border-radius: 24px;
  box-sizing: border-box;
}

.exam-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  margin-bottom: 36px;
}

.exam-header h1 {
  margin: 0;
  font-size: 36px;
}

.exam-header p {
  margin-top: 12px;
  color: #888;
  font-size: 22px;
}

.exam-info {
  display: flex;
  gap: 18px;
  color: #666;
  font-size: 18px;
}

.status-box,
.submitted-box,
.finish-box {
  margin-top: 28px;
  padding: 36px;
  background-color: #f7f9fc;
  border-radius: 18px;
  text-align: center;
  color: #666;
  font-size: 20px;
}

.submitted-box h2,
.finish-box h2 {
  margin: 0 0 14px;
  color: #409eff;
  font-size: 30px;
}

.submitted-box p,
.finish-box p {
  margin: 0;
  color: #666;
}

.question-card {
  margin-top: 28px;
  padding: 28px;
  background-color: #f7f9fc;
  border-radius: 18px;
}

.question-title {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 20px;
}

.score-text {
  color: #888;
  font-size: 18px;
  font-weight: 400;
}

.options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.option-item {
  min-height: 56px;
  padding: 0 18px;
  border-radius: 12px;
  background-color: #ffffff;
  border: 1px solid #dcdfe6;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  font-size: 18px;
}

.option-item:hover {
  border-color: #409eff;
}

.option-item.active {
  border-color: #409eff;
  background-color: #ecf5ff;
  color: #409eff;
}

.option-label {
  font-weight: 700;
}

.submit-area {
  margin-top: 36px;
  text-align: center;
}

.submit-btn {
  min-width: 160px;
  height: 52px;
  border: none;
  border-radius: 10px;
  background-color: #409eff;
  color: white;
  font-size: 18px;
  cursor: pointer;
}

.submit-btn:hover {
  background-color: #337ecc;
}
</style>