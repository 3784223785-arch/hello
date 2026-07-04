<template>
  <div class="admin-page">
    <main class="main-content">
      <!-- 顶部标题栏 -->
      <div class="top-title">
        <button class="back-home" @click="goDashboard">
          ← 返回 / 课程管理
        </button>
        
      </div>

      <div class="course-card">
        <!-- 搜索区域 -->
        <div class="search-row">
          <el-input
            v-model="keyword"
            placeholder="课程名：请输入课程名"
            class="search-input"
          />

          <el-select
            v-model="levelFilter"
            placeholder="搜索 培养层次"
            class="level-select"
          >
            <el-option label="全部" value="全部" />
            <el-option label="本科" value="本科" />
            <el-option label="硕士" value="硕士" />
            <el-option label="博士" value="博士" />
          </el-select>

          <el-button type="primary" class="add-btn" @click="openAddDialog">
            新增课程
          </el-button>
        </div>

        <!-- 表格区域 -->
        <div class="table-wrapper">
          <table class="course-table">
            <thead>
              <tr>
                <th>序号</th>
                <th>课程名</th>
                <th>培养层次</th>
                <th>专业方向</th>
                <th>教师</th>
                <th>浏览</th>
                <th>收藏</th>
                <th>操作</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="(course, index) in paginatedCourses" :key="course.id">
                <td>{{ (currentPage - 1) * pageSize + index + 1 }}</td>
                <td>{{ course.name }}</td>
                <td>{{ course.grade }}</td>
                <td>{{ course.subject }}</td>
                <td>{{ course.teacher }}</td>
                <td>{{ course.views }}</td>
                <td>{{ course.favorites }}</td>
                <td>
                  <div class="action-cell">
                    <button class="edit-btn" @click="editCourse(course)">
                      编辑
                    </button>
                    <button class="delete-btn" @click="deleteCourse(course.id)">
                      删除
                    </button>
                  </div>
                </td>
              </tr>

              <tr v-if="paginatedCourses.length === 0">
                <td colspan="8" class="empty-row">
                  暂无课程数据
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 分页区域 -->
        <div class="page-row">
          <span
            class="page-text"
            :title="'最后一页：第 ' + totalPages + ' 页'"
          >
            page
          </span>

          <button
            class="page-btn"
            :disabled="currentPage === 1"
            @click="prevPage"
          >
            &lt;
          </button>

          <span class="page-number">
            {{ currentPage }} / {{ totalPages }}
          </span>

          <button
            class="page-btn"
            :disabled="currentPage === totalPages"
            @click="nextPage"
          >
            &gt;
          </button>

          <span class="goto-text">goto</span>

          <input
            v-model="gotoPageInput"
            class="page-input"
            @keyup.enter="goToPage"
            @blur="goToPage"
          />

          <span class="total-text">
            共 {{ filteredCourses.length }} 条
          </span>
        </div>
      </div>
    </main>

    <!-- 新增 / 编辑课程弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑课程' : '新增课程'"
      width="620px"
    >
      <el-input
        v-model="courseForm.name"
        placeholder="请输入课程名"
        class="dialog-input"
      />

      <el-input
        v-model="courseForm.teacher"
        placeholder="请输入教师姓名"
        class="dialog-input"
      />

      <el-select
        v-model="courseForm.grade"
        placeholder="请选择培养层次"
        class="dialog-input"
      >
        <el-option label="本科" value="本科" />
        <el-option label="硕士" value="硕士" />
        <el-option label="博士" value="博士" />
      </el-select>

      <el-select
        v-model="courseForm.subject"
        placeholder="请选择专业方向"
        class="dialog-input"
      >
        <el-option label="基础医学" value="基础医学" />
        <el-option label="临床医学" value="临床医学" />
        <el-option label="口腔医学" value="口腔医学" />
        <el-option label="公共卫生与预防医学" value="公共卫生与预防医学" />
        <el-option label="中医学" value="中医学" />
        <el-option label="中西医结合" value="中西医结合" />
        <el-option label="药学" value="药学" />
        <el-option label="中药学" value="中药学" />
        <el-option label="护理学" value="护理学" />
      </el-select>

      <el-input
        v-model="courseForm.description"
        type="textarea"
        :rows="3"
        placeholder="请输入课程简介"
        class="dialog-input"
      />

      <el-input
        v-model="courseForm.content"
        type="textarea"
        :rows="3"
        placeholder="请输入课程内容"
        class="dialog-input"
      />

      <el-input
        v-model="courseForm.pptUrl"
        placeholder="请输入课件链接 pptUrl"
        class="dialog-input"
      />

      <template #footer>
        <el-button @click="dialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" @click="saveCourse">
          保存
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()

const keyword = ref('')
const levelFilter = ref('全部')
const dialogVisible = ref(false)
const isEdit = ref(false)

const courses = ref([])

const pageSize = 5
const currentPage = ref(1)
const gotoPageInput = ref('')

const courseForm = ref({
  id: '',
  name: '',
  teacher: '',
  grade: '',
  subject: '',
  views: 200,
  favorites: 20,
  description: '',
  content: '',
  imageUrl: '',
  videoUrl: '',
  pptUrl: '',
  publishTime: '',
  createTime: ''
})

const defaultCourses = [
  {
    id: 1,
    name: '人体解剖学',
    teacher: '张老师',
    grade: '本科',
    subject: '基础医学',
    views: 201,
    favorites: 20,
    description: '本课程主要讲解人体解剖学相关基础知识。',
    content: '人体结构、器官系统、解剖学基础。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: '',
    publishTime: '2026-07-01',
    createTime: '2026-07-01 09:00:00'
  },
  {
    id: 2,
    name: '临床诊断学',
    teacher: '李老师',
    grade: '本科',
    subject: '临床医学',
    views: 200,
    favorites: 20,
    description: '本课程主要讲解临床诊断基础。',
    content: '问诊、体格检查、辅助检查与诊断思路。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: '',
    publishTime: '2026-07-01',
    createTime: '2026-07-01 09:10:00'
  },
  {
    id: 3,
    name: '口腔解剖生理学',
    teacher: '王老师',
    grade: '本科',
    subject: '口腔医学',
    views: 200,
    favorites: 20,
    description: '本课程主要讲解口腔医学相关基础知识。',
    content: '口腔结构、牙体组织、口腔解剖基础。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: '',
    publishTime: '2026-07-01',
    createTime: '2026-07-01 09:20:00'
  },
  {
    id: 4,
    name: '流行病学',
    teacher: '赵老师',
    grade: '本科',
    subject: '公共卫生与预防医学',
    views: 200,
    favorites: 20,
    description: '本课程主要讲解流行病学基础。',
    content: '疾病分布、病因研究、公共卫生统计。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: '',
    publishTime: '2026-07-01',
    createTime: '2026-07-01 09:30:00'
  },
  {
    id: 5,
    name: '中医基础理论',
    teacher: '刘老师',
    grade: '本科',
    subject: '中医学',
    views: 200,
    favorites: 20,
    description: '本课程主要讲解中医学基础理论。',
    content: '阴阳五行、脏腑经络、病因病机。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: '',
    publishTime: '2026-07-01',
    createTime: '2026-07-01 09:40:00'
  },
  {
    id: 6,
    name: '中西医结合导论',
    teacher: '陈老师',
    grade: '硕士',
    subject: '中西医结合',
    views: 200,
    favorites: 20,
    description: '本课程主要讲解中西医结合基础。',
    content: '中西医理论比较、临床结合思路。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: '',
    publishTime: '2026-07-01',
    createTime: '2026-07-01 09:50:00'
  },
  {
    id: 7,
    name: '药理学',
    teacher: '孙老师',
    grade: '本科',
    subject: '药学',
    views: 200,
    favorites: 20,
    description: '本课程主要讲解药理学基础知识。',
    content: '药物作用机制、药代动力学、常见药物分类。',
    imageUrl: '',
    videoUrl: '',
    pptUrl: '',
    publishTime: '2026-07-01',
    createTime: '2026-07-01 10:00:00'
  }
]

onMounted(() => {
  fetchCourses()
})

const fetchCourses = async () => {
  /*
    后期真实数据库接口预留：

    const res = await fetch('/api/admin/courses')
    const data = await res.json()
    courses.value = data

    后端返回数据建议格式：
    [
      {
        id: 1,
        name: '人体解剖学',
        teacher: '张老师',
        grade: '本科',
        subject: '基础医学',
        views: 201,
        favorites: 20,
        description: '课程简介',
        content: '课程内容',
        imageUrl: '',
        videoUrl: '',
        pptUrl: '',
        publishTime: '2026-07-01',
        createTime: '2026-07-01 09:00:00'
      }
    ]
  */

  const saved = localStorage.getItem('allCourses')
  courses.value = saved ? JSON.parse(saved) : defaultCourses

  courses.value = courses.value.map(item => ({
    ...item,
    views: Number(item.views || 200),
    favorites: Number(item.favorites || 20),
    createTime: item.createTime || item.publishTime || String(item.id)
  }))

  saveCourses()
}

const saveCourses = () => {
  /*
    后期真实数据库接口预留：

    查询课程：
    GET /api/admin/courses

    新增课程：
    POST /api/admin/courses

    修改课程：
    PUT /api/admin/courses/{id}

    删除课程：
    DELETE /api/admin/courses/{id}

    当前阶段先使用 localStorage 保存，方便前端独立演示。
  */

  localStorage.setItem('allCourses', JSON.stringify(courses.value))
}

const getCourseSortValue = (course) => {
  const time = Date.parse(course.createTime || course.publishTime)

  if (!Number.isNaN(time)) {
    return time
  }

  return Number(course.id) || 0
}

const orderedCourses = computed(() => {
  return [...courses.value].sort((a, b) => {
    const timeA = getCourseSortValue(a)
    const timeB = getCourseSortValue(b)

    if (timeA !== timeB) {
      return timeA - timeB
    }

    return Number(a.id) - Number(b.id)
  })
})

const filteredCourses = computed(() => {
  return orderedCourses.value.filter(course => {
    const courseName = course.name || ''

    const matchName = courseName.includes(keyword.value)

    const matchLevel =
      levelFilter.value === '全部' ||
      course.grade === levelFilter.value

    return matchName && matchLevel
  })
})

const totalPages = computed(() => {
  return Math.max(1, Math.ceil(filteredCourses.value.length / pageSize))
})

const paginatedCourses = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  const end = start + pageSize

  return filteredCourses.value.slice(start, end)
})

watch([keyword, levelFilter], () => {
  currentPage.value = 1
  gotoPageInput.value = ''
})

watch(totalPages, (newTotal) => {
  if (currentPage.value > newTotal) {
    currentPage.value = newTotal
  }
})

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

const goToPage = () => {
  if (gotoPageInput.value === '') {
    return
  }

  const targetPage = Number(gotoPageInput.value)

  if (!Number.isInteger(targetPage)) {
    ElMessage.warning('请输入正确的页码')
    gotoPageInput.value = ''
    return
  }

  if (targetPage < 1 || targetPage > totalPages.value) {
    ElMessage.warning(`页码范围是 1 到 ${totalPages.value}`)
    gotoPageInput.value = ''
    return
  }

  currentPage.value = targetPage
  gotoPageInput.value = ''
}

const openAddDialog = () => {
  isEdit.value = false

  const now = new Date()

  courseForm.value = {
    id: Date.now(),
    name: '',
    teacher: '',
    grade: '',
    subject: '',
    views: 200,
    favorites: 20,
    description: '',
    content: '',
    imageUrl: '',
    videoUrl: '',
    pptUrl: '',
    publishTime: now.toISOString().slice(0, 10),
    createTime: now.toISOString()
  }

  dialogVisible.value = true
}

const editCourse = (course) => {
  isEdit.value = true
  courseForm.value = { ...course }
  dialogVisible.value = true
}

const saveCourse = async () => {
  if (!courseForm.value.name || !courseForm.value.teacher) {
    ElMessage.warning('课程名和教师不能为空')
    return
  }

  if (!courseForm.value.grade || !courseForm.value.subject) {
    ElMessage.warning('请选择培养层次和专业方向')
    return
  }

  if (isEdit.value) {
    /*
      后期真实数据库接口预留：

      await fetch(`/api/admin/courses/${courseForm.value.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(courseForm.value)
      })
    */

    const index = courses.value.findIndex(item => item.id === courseForm.value.id)

    if (index !== -1) {
      courses.value[index] = {
        ...courseForm.value,
        views: Number(courseForm.value.views || 200),
        favorites: Number(courseForm.value.favorites || 20),
        createTime: courseForm.value.createTime || courses.value[index].createTime
      }
    }

    ElMessage.success('课程修改成功')
  } else {
    /*
      后期真实数据库接口预留：

      await fetch('/api/admin/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(courseForm.value)
      })
    */

    courses.value.push({
      ...courseForm.value,
      views: 200,
      favorites: 20
    })

    currentPage.value = totalPages.value

    ElMessage.success('课程新增成功')
  }

  saveCourses()
  dialogVisible.value = false
}

const deleteCourse = (id) => {
  ElMessageBox.confirm(
    '确定要删除该课程吗？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    /*
      后期真实数据库接口预留：

      await fetch(`/api/admin/courses/${id}`, {
        method: 'DELETE'
      })
    */

    courses.value = courses.value.filter(item => item.id !== id)
    saveCourses()
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const goDashboard = () => {
  router.push('/admin/dashboard')
}
</script>

<style scoped>
.admin-page {
  width: 100%;
  max-width: 100%;
  min-height: 100vh;
  background: #f7faff;
  box-sizing: border-box;
  overflow-x: hidden;
  position: relative;
}

.main-content {
  width: 100%;
  max-width: 100%;
  padding: 30px 40px;
  box-sizing: border-box;
  overflow: hidden;
}

.top-title {
  width: 100%;
  height: 58px;
  line-height: 58px;
  border: 2px solid #409eff;
  border-radius: 8px;
  padding-left: 24px;
  color: #333;
  font-size: 24px;
  margin-bottom: 28px;
  box-sizing: border-box;
}

.back-home {
  border: none;
  background: transparent;
  color: #333;
  font-size: 24px;
  cursor: pointer;
  padding: 0;
}

.back-home:hover {
  color: #409eff;
}

.divider {
  margin: 0 12px;
  color: #333;
}

.current-page {
  color: #333;
}

.course-card {
  width: 100%;
  max-width: 100%;
  background: white;
  border-radius: 28px;
  border: 2px solid #409eff;
  padding: 24px;
  box-sizing: border-box;
  overflow: hidden;
}

.search-row {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 28px;
  box-sizing: border-box;
}

.search-input {
  flex: 1 1 300px;
  min-width: 0;
}

.level-select {
  flex: 0 0 220px;
}

.add-btn {
  flex: 0 0 132px;
  background: #409eff;
  border-color: #409eff;
}

.table-wrapper {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  border: 1px solid #409eff;
  box-sizing: border-box;
}

.course-table {
  width: 100%;
  min-width: 900px;
  border-collapse: collapse;
}

.course-table th {
  height: 54px;
  background: #eaf3ff;
  color: #222;
  font-size: 17px;
  font-weight: 700;
  border-bottom: 1px solid #409eff;
}

.course-table td {
  height: 58px;
  border-bottom: 1px solid #409eff;
  text-align: center;
  color: #444;
  font-size: 16px;
}

.course-table tbody tr:last-child td {
  border-bottom: none;
}

.action-cell {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.edit-btn,
.delete-btn {
  border: none;
  border-radius: 6px;
  color: white;
  width: 58px;
  height: 34px;
  cursor: pointer;
  font-size: 15px;
}

.edit-btn {
  background: #8ecbff;
}

.edit-btn:hover {
  background: #73bfff;
}

.delete-btn {
  background: #409eff;
}

.delete-btn:hover {
  background: #1f8df5;
}

.empty-row {
  height: 90px;
  color: #999;
}

.page-row {
  margin-top: 24px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  color: #333;
  font-size: 18px;
}

.page-text {
  cursor: help;
}

.page-btn {
  width: 28px;
  height: 28px;
  border: 1px solid #409eff;
  background: white;
  color: #409eff;
  border-radius: 4px;
  cursor: pointer;
}

.page-btn:disabled {
  border-color: #b8d9ff;
  color: #b8d9ff;
  cursor: not-allowed;
}

.page-number {
  min-width: 56px;
  text-align: center;
}

.goto-text {
  margin-left: 8px;
}

.page-input {
  width: 42px;
  height: 28px;
  border: 1px solid #409eff;
  border-radius: 4px;
  outline: none;
  text-align: center;
  color: #333;
  box-sizing: border-box;
}

.total-text {
  margin-left: 10px;
  color: #666;
  font-size: 15px;
}

.dialog-input {
  width: 100%;
  margin-bottom: 18px;
}

:deep(.el-input__wrapper),
:deep(.el-select__wrapper) {
  box-shadow: 0 0 0 1px #409eff inset !important;
}

:deep(.el-input__wrapper.is-focus),
:deep(.el-select__wrapper.is-focused) {
  box-shadow: 0 0 0 1px #409eff inset !important;
}

:deep(.el-textarea__inner) {
  border-color: #409eff !important;
  box-shadow: none !important;
}

:deep(.el-dialog) {
  border: 2px solid #409eff;
  border-radius: 12px;
}
</style>