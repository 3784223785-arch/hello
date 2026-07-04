<template>
  <div class="course-page">
    <div class="logo-row">
      <div class="logo" @click="goHome">SmartEdu</div>
      <button class="back-home-btn" @click="goHome">返回首页</button>
    </div>

    <div class="grade-row">
      <button
        v-for="grade in grades"
        :key="grade"
        class="grade-btn"
        :class="{ active: selectedGrade === grade }"
        @click="selectGrade(grade)"
      >
        {{ grade }}
      </button>
    </div>

    <div class="subject-row">
      <button
        v-for="subject in subjects"
        :key="subject"
        class="subject-btn"
        :class="{ active: selectedSubject === subject }"
        @click="selectSubject(subject)"
      >
        {{ subject }}
      </button>
    </div>

    <div class="sort-row">
      <div class="sort-box">
        <button class="sort-btn" @click="toggleDropdown('publish')">发布</button>
        <div v-if="openDropdown === 'publish'" class="dropdown">
          <div @click="setSort('publish', 'desc')">从高到低</div>
          <div @click="setSort('publish', 'asc')">从低到高</div>
        </div>
      </div>

      <div class="sort-box">
        <button class="sort-btn" @click="toggleDropdown('views')">浏览</button>
        <div v-if="openDropdown === 'views'" class="dropdown">
          <div @click="setSort('views', 'desc')">从多到少</div>
          <div @click="setSort('views', 'asc')">从少到多</div>
        </div>
      </div>

      <div class="sort-box">
        <button class="sort-btn" @click="toggleDropdown('favorites')">收藏</button>
        <div v-if="openDropdown === 'favorites'" class="dropdown">
          <div @click="setSort('favorites', 'desc')">从多到少</div>
          <div @click="setSort('favorites', 'asc')">从少到多</div>
        </div>
      </div>
    </div>

    <div class="course-list">
      <div v-for="course in sortedCourses" :key="course.id" class="course-card">
        <div class="course-name" @click="goCourseDetail(course)">
          {{ course.name }}
        </div>

        <div class="teacher-name">{{ course.teacher }}</div>

        <div class="course-info">
          浏览：{{ course.views }}　收藏：{{ course.favorites }}
        </div>

        <div class="course-actions">
          <button class="browse-btn" @click="handleBrowse(course)">浏览</button>

          <button
            class="collect-btn"
            :class="{ collected: isCollected(course.id) }"
            @click="handleCollect(course)"
          >
            {{ isCollected(course.id) ? '已收藏' : '收藏' }}
          </button>

          <button class="block-btn" @click="handleBlock(course)">屏蔽</button>
        </div>
      </div>

      <div v-if="sortedCourses.length === 0" class="empty-text">
        暂无课程
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()

const grades = ['本科', '硕士', '博士']

const subjects = [
  '基础医学',
  '临床医学',
  '口腔医学',
  '公共卫生与预防医学',
  '中医学',
  '中西医结合',
  '药学',
  '中药学',
  '护理学'
]

const selectedGrade = ref('本科')
const selectedSubject = ref('基础医学')
const openDropdown = ref('')

const sortRules = ref({
  favorites: '',
  publish: '',
  views: ''
})

const courses = ref([])
const collectedCourseIds = ref([])
const blockedCourseIds = ref([])

const defaultCourses = [
  {
    id: 1,
    name: '人体解剖学',
    teacher: '张老师',
    grade: '本科',
    subject: '基础医学',
    publishTime: '2026-07-01',
    views: 200,
    favorites: 20,
    description: '本课程主要讲解人体结构与基础医学知识。',
    content: '骨骼系统、肌肉系统、神经系统、循环系统等基础内容。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: ''
  },
  {
    id: 2,
    name: '临床诊断学',
    teacher: '李老师',
    grade: '本科',
    subject: '临床医学',
    publishTime: '2026-07-02',
    views: 200,
    favorites: 20,
    description: '本课程主要讲解临床诊断基本流程。',
    content: '问诊、体格检查、辅助检查、诊断思维训练。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: ''
  },
  {
    id: 3,
    name: '口腔解剖生理学',
    teacher: '王老师',
    grade: '本科',
    subject: '口腔医学',
    publishTime: '2026-07-03',
    views: 200,
    favorites: 20,
    description: '本课程主要讲解口腔医学基础知识。',
    content: '牙体组织、口腔结构、咬合关系、口腔生理功能。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: ''
  },
  {
    id: 4,
    name: '流行病学',
    teacher: '赵老师',
    grade: '本科',
    subject: '公共卫生与预防医学',
    publishTime: '2026-07-04',
    views: 200,
    favorites: 20,
    description: '本课程主要讲解疾病在人群中的分布规律和预防方法。',
    content: '疾病监测、流行病调查、公共卫生干预。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: ''
  },
  {
    id: 5,
    name: '中医基础理论',
    teacher: '刘老师',
    grade: '本科',
    subject: '中医学',
    publishTime: '2026-07-05',
    views: 200,
    favorites: 20,
    description: '本课程主要讲解中医学的基本理论体系。',
    content: '阴阳五行、脏腑经络、病因病机。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: ''
  },
  {
    id: 6,
    name: '中西医结合导论',
    teacher: '陈老师',
    grade: '硕士',
    subject: '中西医结合',
    publishTime: '2026-07-06',
    views: 200,
    favorites: 20,
    description: '本课程主要讲解中医与现代医学结合的基本思路。',
    content: '中西医诊疗思维、综合治疗方案、临床案例分析。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: ''
  },
  {
    id: 7,
    name: '药理学',
    teacher: '孙老师',
    grade: '本科',
    subject: '药学',
    publishTime: '2026-07-07',
    views: 200,
    favorites: 20,
    description: '本课程主要讲解药物作用机制和临床应用。',
    content: '药效学、药代动力学、常见药物分类。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: ''
  },
  {
    id: 8,
    name: '中药学基础',
    teacher: '周老师',
    grade: '本科',
    subject: '中药学',
    publishTime: '2026-07-08',
    views: 200,
    favorites: 20,
    description: '本课程主要讲解中药性能、功效与应用。',
    content: '四气五味、归经、配伍、常用中药。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: ''
  },
  {
    id: 9,
    name: '基础护理学',
    teacher: '吴老师',
    grade: '本科',
    subject: '护理学',
    publishTime: '2026-07-09',
    views: 200,
    favorites: 20,
    description: '本课程主要讲解护理学基础操作与护理流程。',
    content: '生命体征测量、基础护理操作、护理评估。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: ''
  }
]

onMounted(() => {
  initAllCourses()
  loadUserCourseData()
})

const initAllCourses = () => {
  const versionKey = 'courseDataVersion'
  const currentVersion = localStorage.getItem(versionKey)

  if (currentVersion !== 'medical-v1') {
    courses.value = defaultCourses
    localStorage.setItem('allCourses', JSON.stringify(courses.value))
    localStorage.setItem(versionKey, 'medical-v1')
    return
  }

  const saved = localStorage.getItem('allCourses')
  courses.value = saved ? JSON.parse(saved) : defaultCourses

  courses.value = courses.value.map(item => ({
    ...item,
    views: Number(item.views || 200),
    favorites: Number(item.favorites || 20)
  }))

  localStorage.setItem('allCourses', JSON.stringify(courses.value))
}

const saveAllCourses = () => {
  localStorage.setItem('allCourses', JSON.stringify(courses.value))
}

const goHome = () => {
  router.push('/')
}

const goCourseDetail = (course) => {
  localStorage.setItem('currentCourseDetail', JSON.stringify(course))
  router.push(`/course/${course.id}`)
}

const selectGrade = (grade) => {
  selectedGrade.value = grade
  openDropdown.value = ''
}

const selectSubject = (subject) => {
  selectedSubject.value = subject
  openDropdown.value = ''
}

const toggleDropdown = (type) => {
  openDropdown.value = openDropdown.value === type ? '' : type
}

const setSort = (type, order) => {
  sortRules.value[type] = order
  openDropdown.value = ''
}

const isLogin = () => {
  return localStorage.getItem('isLogin') === 'true'
}

const getUserId = () => {
  return localStorage.getItem('userId') || '12345'
}

const getFavoriteKey = () => {
  return `favoriteCourses_${getUserId()}`
}

const getBlockedKey = () => {
  return `blockedCourses_${getUserId()}`
}

const checkLogin = () => {
  if (!isLogin()) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return false
  }

  return true
}

const readLocalArray = (key) => {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : []
  } catch (error) {
    return []
  }
}

const loadUserCourseData = () => {
  if (!isLogin()) return

  const favoriteCourses = readLocalArray(getFavoriteKey())
  collectedCourseIds.value = favoriteCourses.map(item => item.id)

  blockedCourseIds.value = readLocalArray(getBlockedKey())
}

const isCollected = (courseId) => {
  return collectedCourseIds.value.includes(courseId)
}

const handleBrowse = (course) => {
  goCourseDetail(course)
}

const handleCollect = (course) => {
  if (!checkLogin()) return

  const favoriteKey = getFavoriteKey()
  let favoriteCourses = readLocalArray(favoriteKey)

  const target = courses.value.find(item => item.id === course.id)
  if (!target) return

  const index = favoriteCourses.findIndex(item => item.id === course.id)

  if (index === -1) {
    target.favorites = Number(target.favorites || 20) + 1

    favoriteCourses.push({
      ...target,
      collectTime: new Date().toLocaleString()
    })

    ElMessage.success('收藏成功')
  } else {
    target.favorites = Math.max(Number(target.favorites || 20) - 1, 20)
    favoriteCourses.splice(index, 1)

    ElMessage.info('已取消收藏')
  }

  localStorage.setItem(favoriteKey, JSON.stringify(favoriteCourses))
  collectedCourseIds.value = favoriteCourses.map(item => item.id)
  saveAllCourses()
}

const handleBlock = (course) => {
  if (!checkLogin()) return

  const blockedKey = getBlockedKey()
  const blockedCourses = readLocalArray(blockedKey)

  if (!blockedCourses.includes(course.id)) {
    blockedCourses.push(course.id)
    localStorage.setItem(blockedKey, JSON.stringify(blockedCourses))
    blockedCourseIds.value = blockedCourses
    ElMessage.success('屏蔽成功')
  } else {
    ElMessage.info('该课程已被屏蔽')
  }
}

const filteredCourses = computed(() => {
  return courses.value.filter(course => {
    return (
      course.grade === selectedGrade.value &&
      course.subject === selectedSubject.value &&
      !blockedCourseIds.value.includes(course.id)
    )
  })
})

const sortedCourses = computed(() => {
  const list = [...filteredCourses.value]

  return list.sort((a, b) => {
    if (sortRules.value.favorites) {
      const result = compareNumber(a.favorites, b.favorites, sortRules.value.favorites)
      if (result !== 0) return result
    }

    if (sortRules.value.publish) {
      const result = compareDate(a.publishTime, b.publishTime, sortRules.value.publish)
      if (result !== 0) return result
    }

    if (sortRules.value.views) {
      const result = compareNumber(a.views, b.views, sortRules.value.views)
      if (result !== 0) return result
    }

    return 0
  })
})

const compareNumber = (a, b, order) => {
  return order === 'desc' ? b - a : a - b
}

const compareDate = (a, b, order) => {
  const timeA = new Date(a).getTime()
  const timeB = new Date(b).getTime()

  return order === 'desc' ? timeB - timeA : timeA - timeB
}
</script>

<style scoped>
.course-page {
  width: 100%;
  min-height: 100vh;
  background-color: #ffffff;
  padding: 0 36px 40px;
  box-sizing: border-box;
}

.logo-row {
  width: 100%;
  height: 86px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #eef2f7;
  box-sizing: border-box;
}

.logo {
  font-size: 32px;
  font-weight: 700;
  color: #409eff;
  cursor: pointer;
}

.back-home-btn {
  height: 42px;
  padding: 0 22px;
  border: 1px solid #409eff;
  border-radius: 8px;
  background: #ffffff;
  color: #409eff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}

.back-home-btn:hover {
  background: #409eff;
  color: #ffffff;
}

.grade-row {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 50px;
  margin-top: 36px;
}

.grade-btn {
  height: 74px;
  border: none;
  border-radius: 14px;
  background-color: #f2f6fc;
  color: #111;
  font-size: 20px;
  font-weight: 600;
  cursor: pointer;
}

.grade-btn.active {
  background-color: #409eff;
  color: white;
}

.subject-row {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  gap: 22px;
  margin-top: 52px;
}

.subject-btn {
  width: auto;
  min-width: 135px;
  max-width: 260px;
  min-height: 64px;
  padding: 0 28px;
  border: none;
  border-radius: 12px;
  background-color: #f2f6fc;
  color: #111;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
  white-space: normal;
  line-height: 1.35;
  word-break: keep-all;
}

.subject-btn.active {
  background-color: #409eff;
  color: white;
}

.sort-row {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 50px;
  margin-top: 70px;
}

.sort-box {
  position: relative;
  display: flex;
  justify-content: center;
}

.sort-btn {
  width: 72%;
  height: 58px;
  border: none;
  border-radius: 12px;
  background-color: #409eff;
  color: white;
  font-size: 20px;
  font-weight: 600;
  cursor: pointer;
}

.sort-btn:hover {
  background-color: #337ecc;
}

.dropdown {
  position: absolute;
  top: 68px;
  left: 14%;
  width: 72%;
  background-color: white;
  border: 1px solid #dcdfe6;
  border-radius: 10px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
  overflow: hidden;
  z-index: 20;
}

.dropdown div {
  padding: 15px 20px;
  font-size: 17px;
  text-align: center;
  cursor: pointer;
}

.dropdown div:hover {
  background-color: #f2f6fc;
  color: #409eff;
}

.course-list {
  margin-top: 90px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.course-card {
  min-height: 110px;
  border: 1px solid #dcdfe6;
  border-radius: 12px;
  display: grid;
  grid-template-columns: 1.5fr 1fr 1.5fr auto;
  align-items: center;
  padding: 0 30px;
  box-sizing: border-box;
}

.course-name {
  font-size: 22px;
  font-weight: 600;
  cursor: pointer;
}

.course-name:hover {
  color: #409eff;
}

.teacher-name {
  font-size: 20px;
}

.course-info {
  font-size: 16px;
  color: #666;
}

.course-actions {
  display: flex;
  gap: 16px;
}

.course-actions button {
  width: 86px;
  height: 54px;
  border: none;
  border-radius: 10px;
  color: white;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
}

.browse-btn {
  background-color: #67c23a;
}

.collect-btn {
  background-color: #409eff;
}

.collect-btn.collected {
  background-color: #337ecc;
}

.block-btn {
  background-color: #f56c6c;
}

.empty-text {
  margin-top: 30px;
  text-align: center;
  color: #999;
  font-size: 20px;
}
</style>