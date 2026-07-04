<template>
  <div class="search-page">
    <div class="search-container">
      <div class="search-box">
        <input
          v-model="keyword"
          placeholder="请输入课程名称"
          @keyup.enter="searchCourse"
        />

        <button @click="searchCourse">
          🔍
        </button>
      </div>

      <div v-if="suggestions.length" class="suggest-box">
        <div
          v-for="item in suggestions"
          :key="item.id"
          class="suggest-item"
          @click="goDetail(item)"
        >
          {{ item.name }}
        </div>
      </div>

      <div class="record-box">
        <div class="record-actions">
          <button
          v-if="searchHistory.length"
         class="clear-btn"
         @click="clearHistory"
        >
          清空搜索记录
        </button>
        </div>
        <div
          v-for="item in searchHistory"
          :key="item"
          class="record-item"
          @click="selectHistory(item)"
        >
          {{ item }}
        </div>
      </div>

      <div class="recommend-box">
        <div
          v-for="item in recommendCourses"
          :key="item.id"
          class="recommend-item"
          @click="goDetail(item)"
        >
          {{ item.name }}
        </div>
      </div>

      <div v-if="searchResult.length" class="result-box">
        <div
          v-for="item in searchResult"
          :key="item.id"
          class="result-item"
          @click="goDetail(item)"
        >
          {{ item.name }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const keyword = ref('')
const searchHistory = ref([])
const searchResult = ref([])
const allCourses = ref([])
const clearHistory = () => {
  searchHistory.value = []
  localStorage.removeItem('searchHistory')
}

const defaultCourses = [
  { id: 1, name: '函数专题', teacher: '张老师', grade: '高一', subject: '数学', views: 120, favorites: 35 },
  { id: 2, name: '集合基础', teacher: '李老师', grade: '高一', subject: '数学', views: 80, favorites: 50 },
  { id: 3, name: '三角函数', teacher: '王老师', grade: '高一', subject: '数学', views: 200, favorites: 35 },
  { id: 4, name: '文言文阅读', teacher: '赵老师', grade: '高一', subject: '语文', views: 96, favorites: 28 },
  { id: 5, name: '力学基础', teacher: '刘老师', grade: '高一', subject: '物理', views: 160, favorites: 42 },
  { id: 6, name: 'Vue3 项目实战', teacher: '李老师', grade: '高一', subject: '信息技术', views: 100, favorites: 20 },
  { id: 7, name: 'Python 数据分析', teacher: '王老师', grade: '高二', subject: '信息技术', views: 90, favorites: 18 },
  { id: 8, name: 'Java 基础入门', teacher: '张老师', grade: '高一', subject: '信息技术', views: 130, favorites: 22 },
  { id: 9, name: 'SpringBoot 后端开发', teacher: '陈老师', grade: '高三', subject: '信息技术', views: 110, favorites: 15 }
]

onMounted(() => {
  const savedCourses = localStorage.getItem('allCourses')
  allCourses.value = savedCourses ? JSON.parse(savedCourses) : defaultCourses
  localStorage.setItem('allCourses', JSON.stringify(allCourses.value))

  const data = localStorage.getItem('searchHistory')
  searchHistory.value = data ? JSON.parse(data) : []
})

const suggestions = computed(() => {
  if (!keyword.value.trim()) return []

  return allCourses.value.filter(item =>
    item.name.toLowerCase().includes(keyword.value.toLowerCase())
  )
})

const recommendCourses = computed(() => {
  return [...allCourses.value]
    .sort((a, b) => b.views - a.views)
    .slice(0, 4)
})

const searchCourse = () => {
  if (!keyword.value.trim()) return

  searchResult.value = suggestions.value

  if (!searchHistory.value.includes(keyword.value)) {
    searchHistory.value.unshift(keyword.value)

    if (searchHistory.value.length > 8) {
      searchHistory.value.pop()
    }

    localStorage.setItem('searchHistory', JSON.stringify(searchHistory.value))
  }
}

const selectHistory = (value) => {
  keyword.value = value
  searchCourse()
}

const goDetail = (course) => {
  localStorage.setItem('currentCourseDetail', JSON.stringify(course))
  router.push(`/course/${course.id}`)
}
</script>

<style scoped>
.search-page {
  min-height: 100vh;
  background: #409eff;
  padding: 40px 0;
  box-sizing: border-box;
}

.search-container {
  width: 900px;
  margin: 0 auto;
}

.search-box {
  display: flex;
  margin-bottom: 20px;
}

.search-box input {
  flex: 1;
  height: 58px;
  border: none;
  border-radius: 12px;
  padding-left: 24px;
  font-size: 22px;
  outline: none;
  background: white;
}

.search-box button {
  width: 78px;
  height: 58px;
  margin-left: 15px;
  background: white;
  color: #409eff;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  font-size: 26px;
}

.suggest-box,
.record-box,
.recommend-box,
.result-box {
  width: 100%;
  background: white;
  border-radius: 20px;
  padding: 25px;
  box-sizing: border-box;
  margin-bottom: 35px;
}

.suggest-item,
.result-item {
  height: 46px;
  background: #bfdfff;
  color: rgba(8, 0, 0, 0.662);
  border-radius: 10px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  cursor: pointer;
}

.record-item {
  height: 46px;
  background: white;
  color: rgba(8, 0, 0, 0.662);
  border: 1px solid #d8ecff;
  border-radius: 10px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  cursor: pointer;
}

.recommend-box {
  display: grid;
  grid-template-columns: repeat(2, 260px);
  justify-content: center;
  gap: 35px 80px;
}

.recommend-item {
  width: 260px;
  height: 90px;
  background: #bfdfff;
  color: rgba(8, 0, 0, 0.662);
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 20px;
  cursor: pointer;
}

.record-actions {
  width: 100%;
  margin-bottom: 15px;
}

.clear-btn {
  background: #409eff;
  color: rgb(241, 239, 239);
  border: none;
  border-radius: 8px;
  padding: 8px 18px;
  cursor: pointer;
}
</style>