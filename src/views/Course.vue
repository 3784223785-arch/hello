<template>
  <div class="course-page">
    <!-- 第一行：logo + 返回首页 -->
    <div class="logo-row">
      <div class="logo" @click="goHome">SmartEdu</div>
      <button class="back-home-btn" @click="goHome">返回首页</button>
    </div>

    <!-- 第二行：年级筛选 -->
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

    <!-- 第三行：科目筛选 -->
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

    <!-- 第四行：排序筛选 -->
    <div class="sort-row">
      <div class="sort-box">
        <button class="sort-btn" @click="toggleDropdown('publish')">
          发布
        </button>

        <div v-if="openDropdown === 'publish'" class="dropdown">
          <div @click="setSort('publish', 'desc')">从高到低</div>
          <div @click="setSort('publish', 'asc')">从低到高</div>
        </div>
      </div>

      <div class="sort-box">
        <button class="sort-btn" @click="toggleDropdown('views')">
          浏览
        </button>

        <div v-if="openDropdown === 'views'" class="dropdown">
          <div @click="setSort('views', 'desc')">从多到少</div>
          <div @click="setSort('views', 'asc')">从少到多</div>
        </div>
      </div>

      <div class="sort-box">
        <button class="sort-btn" @click="toggleDropdown('favorites')">
          收藏
        </button>

        <div v-if="openDropdown === 'favorites'" class="dropdown">
          <div @click="setSort('favorites', 'desc')">从多到少</div>
          <div @click="setSort('favorites', 'asc')">从少到多</div>
        </div>
      </div>
    </div>

    <!-- 课程列表 -->
    <div class="course-list">
      <div
        v-for="course in sortedCourses"
        :key="course.id"
        class="course-card"
      >
        <!-- 点击课程名称进入课程详情页 -->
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

const grades = ['高一', '高二', '高三']

const subjects = [
  '数学',
  '语文',
  '英语',
  '物理',
  '历史',
  '化学',
  '政治',
  '生物',
  '地理'
]

const selectedGrade = ref('高一')
const selectedSubject = ref('数学')
const openDropdown = ref('')

// 收藏、发布、浏览三个排序条件可以同时存在
// 真正排序时，固定优先级：收藏量 > 发布时间 > 浏览量
const sortRules = ref({
  favorites: '',
  publish: '',
  views: ''
})

const courses = ref([
  {
    id: 1,
    name: '函数专题',
    teacher: '张老师',
    grade: '高一',
    subject: '数学',
    publishTime: '2024-06-01',
    views: 120,
    favorites: 35,
    description: '本课程主要讲解高中数学函数相关知识。',
    content: '函数定义、函数图像、单调性、奇偶性、函数综合题。'
  },
  {
    id: 2,
    name: '集合基础',
    teacher: '李老师',
    grade: '高一',
    subject: '数学',
    publishTime: '2024-05-20',
    views: 80,
    favorites: 50,
    description: '本课程主要讲解集合的基础知识。',
    content: '集合的概念、集合之间的关系、交集、并集、补集。'
  },
  {
    id: 3,
    name: '三角函数',
    teacher: '王老师',
    grade: '高一',
    subject: '数学',
    publishTime: '2024-06-08',
    views: 200,
    favorites: 35,
    description: '本课程主要讲解三角函数的基本概念和常见题型。',
    content: '任意角、弧度制、三角函数图像、三角恒等变换。'
  },
  {
    id: 4,
    name: '文言文阅读',
    teacher: '赵老师',
    grade: '高一',
    subject: '语文',
    publishTime: '2024-05-15',
    views: 96,
    favorites: 28,
    description: '本课程主要讲解高中文言文阅读方法。',
    content: '实词、虚词、句式、翻译技巧、文言文阅读训练。'
  },
  {
    id: 5,
    name: '力学基础',
    teacher: '刘老师',
    grade: '高一',
    subject: '物理',
    publishTime: '2024-06-10',
    views: 160,
    favorites: 42,
    description: '本课程主要讲解高中物理力学基础内容。',
    content: '受力分析、牛顿运动定律、摩擦力、弹力、运动学基础。'
  }
])

const collectedCourseIds = ref([])
const blockedCourseIds = ref([])

onMounted(() => {
  loadUserCourseData()
})

const goHome = () => {
  router.push('/')
}

// 新增：点击课程名称进入课程详情页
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

// 修改：点击浏览时，浏览量 +1，然后进入课程详情页
const handleBrowse = (course) => {
  goCourseDetail(course)
}

const handleCollect = (course) => {
  if (!checkLogin()) return

  const favoriteKey = getFavoriteKey()
  const favoriteCourses = readLocalArray(favoriteKey)
  const index = favoriteCourses.findIndex(item => item.id === course.id)

  if (index === -1) {
    favoriteCourses.push({
      id: course.id,
      name: course.name,
      teacher: course.teacher,
      grade: course.grade,
      subject: course.subject,
      publishTime: course.publishTime,
      views: course.views,
      favorites: course.favorites,
      description: course.description,
      content: course.content,
      collectTime: new Date().toLocaleString()
    })

    course.favorites += 1
    ElMessage.success('收藏成功')
  } else {
    favoriteCourses.splice(index, 1)

    if (course.favorites > 0) {
      course.favorites -= 1
    }

    ElMessage.info('已取消收藏')
  }

  localStorage.setItem(favoriteKey, JSON.stringify(favoriteCourses))
  collectedCourseIds.value = favoriteCourses.map(item => item.id)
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
      const result = compareNumber(
        a.favorites,
        b.favorites,
        sortRules.value.favorites
      )
      if (result !== 0) return result
    }

    if (sortRules.value.publish) {
      const result = compareDate(
        a.publishTime,
        b.publishTime,
        sortRules.value.publish
      )
      if (result !== 0) return result
    }

    if (sortRules.value.views) {
      const result = compareNumber(
        a.views,
        b.views,
        sortRules.value.views
      )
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

/* 第一行：logo + 返回首页 */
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

/* 第二行：高一高二高三等分一整行 */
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

/* 第三行：九个科目只占一行 */
.subject-row {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(9, minmax(0, 1fr));
  gap: 24px;
  margin-top: 52px;
}

.subject-btn {
  height: 64px;
  border: none;
  border-radius: 12px;
  background-color: #f2f6fc;
  color: #111;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
}

.subject-btn.active {
  background-color: #409eff;
  color: white;
}

/* 第四行：发布、浏览、收藏三者等分一整行，但按钮比年级按钮小一圈 */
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

/* 课程列表 */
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

/* 课程名称可点击 */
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