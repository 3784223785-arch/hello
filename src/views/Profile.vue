<template>
  <div class="profile-page">
    <button class="home-btn" @click="goHome">
      返回首页
    </button>

    <aside class="sidebar">
      <div class="avatar"></div>

      <div class="username">{{ userId }}</div>

      <div
        class="menu-item"
        :class="{ active: activeMenu === 'checkin' }"
        @click="activeMenu = 'checkin'"
      >
        学习每日打卡
      </div>

      <div
        class="menu-item"
        :class="{ active: activeMenu === 'note' }"
        @click="activeMenu = 'note'"
      >
        笔记本
      </div>

      <div
        class="menu-item"
        :class="{ active: activeMenu === 'favorite' }"
        @click="activeMenu = 'favorite'"
      >
        收藏课程
      </div>

      <div
        class="menu-item"
        :class="{ active: activeMenu === 'history' }"
        @click="activeMenu = 'history'"
      >
        课程浏览记录
      </div>

      <div class="logout" @click="logout">
        退出登录
      </div>
    </aside>

    <main class="content">
      <h1>{{ currentTitle }}</h1>

      <div v-if="activeMenu === 'checkin'">
        <div class="month-title">
          {{ currentYear }}年{{ currentMonth }}月
        </div>

        <div class="calendar-box">
          <div
            v-for="day in days"
            :key="day"
            class="day-cell"
            :class="{ checked: checkedDays.includes(day), today: day === todayDate }"
            @click="checkToday(day)"
          >
            {{ day }}
          </div>
        </div>
      </div>

      <div v-if="activeMenu === 'note'" class="note-area">
        <button class="new-note-btn" @click="createNote">
          新建笔记
        </button>

        <div class="note-list">
          <div
            v-for="item in notes"
            :key="item.id"
            class="note-item"
            :class="{ active: currentNote && currentNote.id === item.id }"
            @click="selectNote(item)"
          >
            {{ item.name }}
          </div>
        </div>

        <div v-if="currentNote" class="note-editor">
          <input
            v-model="currentNote.name"
            class="note-title"
            placeholder="请输入笔记名称"
            @input="saveNotes"
          />

          <textarea
            v-model="currentNote.content"
            placeholder="在这里编辑笔记内容..."
            @input="saveNotes"
          ></textarea>
        </div>

        <div v-else class="empty-note">
          点击“新建笔记”开始记录学习内容
        </div>
      </div>

      <div v-if="activeMenu === 'favorite'" class="course-grid">
        <div
          v-for="item in favoriteCourses"
          :key="item.id"
          class="course-card"
          @click="goCourseDetail(item)"
        >
          <div class="course-card-title">{{ item.name }}</div>
          <div class="course-card-info">
            {{ item.teacher }} · {{ item.grade }} · {{ item.subject }}
          </div>
        </div>

        <div v-if="favoriteCourses.length === 0" class="empty-course">
          暂无收藏课程
        </div>
      </div>

      <div v-if="activeMenu === 'history'" class="course-grid">
        <div
          v-for="item in historyCourses"
          :key="item.id + item.browseTime"
          class="course-card"
          @click="goCourseDetail(item)"
        >
          <div class="course-card-title">{{ item.name }}</div>
          <div class="course-card-info">
            {{ item.teacher }} · {{ item.grade }} · {{ item.subject }}
          </div>
        </div>

        <div v-if="historyCourses.length === 0" class="empty-course">
          暂无课程浏览记录
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()

const activeMenu = ref('checkin')
const userId = localStorage.getItem('userId') || '12345'

const now = new Date()
const currentYear = now.getFullYear()
const currentMonth = now.getMonth() + 1
const todayDate = now.getDate()

const daysInMonth = new Date(currentYear, currentMonth, 0).getDate()
const days = Array.from({ length: daysInMonth }, (_, index) => index + 1)

const checkKey = `checkin_${userId}_${currentYear}_${currentMonth}`
const checkedDays = ref([])

const noteKey = `notes_${userId}`
const notes = ref([])
const currentNote = ref(null)

const favoriteKey = `favoriteCourses_${userId}`
const favoriteCourses = ref([])

const historyCourses = ref([])

onMounted(() => {
  if (localStorage.getItem('isLogin') !== 'true') {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  const savedCheck = localStorage.getItem(checkKey)
  checkedDays.value = savedCheck ? JSON.parse(savedCheck) : []

  const savedNotes = localStorage.getItem(noteKey)
  notes.value = savedNotes ? JSON.parse(savedNotes) : []
  currentNote.value = notes.value.length > 0 ? notes.value[0] : null

  loadFavoriteCourses()
  loadHistoryCourses()
})

const goHome = () => {
  router.push('/')
}

const goCourseDetail = (course) => {
  localStorage.setItem('currentCourseDetail', JSON.stringify(course))
  router.push(`/course/${course.id}`)
}

const loadFavoriteCourses = () => {
  const savedFavorites = localStorage.getItem(favoriteKey)
  favoriteCourses.value = savedFavorites ? JSON.parse(savedFavorites) : []
}

const loadHistoryCourses = () => {
  const historyKey = `browseCourses_${userId}`
  const saved = localStorage.getItem(historyKey)
  const list = saved ? JSON.parse(saved) : []

  const map = new Map()

  list.forEach(item => {
    if (!map.has(item.id)) {
      map.set(item.id, item)
    }
  })

  historyCourses.value = Array.from(map.values())
}

const checkToday = (day) => {
  if (day !== todayDate) {
    ElMessage.warning('只能打卡今天的日期')
    return
  }

  if (checkedDays.value.includes(day)) {
    ElMessage.info('今天已经打卡，不能取消')
    return
  }

  checkedDays.value.push(day)
  localStorage.setItem(checkKey, JSON.stringify(checkedDays.value))
  ElMessage.success('今日打卡成功')
}

const createNote = () => {
  const name = prompt('请输入笔记名称')
  if (!name) return

  const newNote = {
    id: Date.now(),
    name,
    content: '',
    createTime: new Date().toLocaleString()
  }

  notes.value.push(newNote)
  currentNote.value = newNote
  saveNotes()
}

const selectNote = (item) => {
  currentNote.value = item
}

const saveNotes = () => {
  localStorage.setItem(noteKey, JSON.stringify(notes.value))
}

const currentTitle = computed(() => {
  if (activeMenu.value === 'checkin') return '学习每日打卡'
  if (activeMenu.value === 'note') return '笔记本'
  if (activeMenu.value === 'favorite') return '收藏课程'
  return '课程浏览记录'
})

const logout = () => {
  localStorage.removeItem('isLogin')
  router.push('/')
}
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: #409eff;
  display: flex;
  padding: 30px;
  box-sizing: border-box;
}

.sidebar {
  width: 250px;
  background: white;
  padding: 30px 20px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.avatar {
  width: 120px;
  height: 120px;
  border: 2px solid #a8dce0;
  border-radius: 50%;
  margin-bottom: 25px;
}

.username {
  width: 100%;
  text-align: center;
  color: #666;
  font-size: 17px;
  margin-bottom: 35px;
}

.menu-item {
  width: 100%;
  padding: 14px 0;
  text-align: center;
  font-size: 19px;
  color: #409eff;
  cursor: pointer;
  margin-bottom: 10px;
  border-radius: 8px;
}

.menu-item:hover,
.menu-item.active {
  background: #409eff;
  color: white;
}

.logout {
  margin-top: auto;
  width: 100%;
  text-align: center;
  font-size: 19px;
  color: #409eff;
  cursor: pointer;
}

.content {
  flex: 1;
  background: white;
  padding: 80px 70px;
  box-sizing: border-box;
}

.content h1 {
  color: #409eff;
  margin-bottom: 20px;
}

.month-title {
  color: #409eff;
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 30px;
}

.calendar-box {
  display: grid;
  grid-template-columns: repeat(7, 70px);
  gap: 16px;
}

.day-cell {
  height: 55px;
  border: 1px solid #a8dce0;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #666;
  cursor: pointer;
  border-radius: 8px;
}

.day-cell.today {
  border: 2px solid #409eff;
}

.day-cell.checked {
  background: #409eff;
  color: white;
}

.note-area {
  width: 760px;
}

.new-note-btn {
  background: #409eff;
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  margin-bottom: 20px;
}

.note-list {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  margin-bottom: 25px;
}

.note-item {
  padding: 10px 18px;
  border: 1px solid #a8dce0;
  border-radius: 8px;
  color: #409eff;
  cursor: pointer;
}

.note-item.active {
  background: #409eff;
  color: white;
}

.note-editor {
  border: 2px solid #a8dce0;
  padding: 20px;
}

.note-title {
  width: 100%;
  border: none;
  border-bottom: 2px solid #a8dce0;
  outline: none;
  font-size: 20px;
  margin-bottom: 20px;
  padding-bottom: 10px;
  color: #409eff;
}

.note-editor textarea {
  width: 100%;
  height: 320px;
  border: none;
  outline: none;
  resize: none;
  font-size: 18px;
  color: #666;
}

.empty-note,
.empty-course {
  color: #999;
  font-size: 20px;
}

.course-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 28px;
}

.course-card {
  width: 100%;
  min-height: 150px;
  border: 2px solid #a8dce0;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #666;
  font-size: 20px;
  padding: 15px;
  box-sizing: border-box;
  cursor: pointer;
}

.course-card-title {
  font-size: 20px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 10px;
}

.course-card-info {
  font-size: 14px;
  color: #888;
}

.home-btn {
  position: fixed;
  top: 20px;
  right: 30px;
  background: white;
  color: #409eff;
  border: 2px solid white;
  border-radius: 8px;
  padding: 10px 20px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  z-index: 999;
  transition: 0.3s;
}

.home-btn:hover {
  background: #409eff;
  color: white;
}
</style>