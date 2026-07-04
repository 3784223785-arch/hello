<template>
  <div class="admin-page">
    <main class="main-content">
      <!-- 顶部标题栏 -->
      <div class="top-title">
        <button class="back-home" @click="goDashboard">
          ← 返回首页
        </button>
        <span class="divider">/</span>
        <span class="current-page">
          {{ activeTab === 'question' ? '题目管理' : '成绩管理' }}
        </span>
      </div>

      <!-- 题目管理 -->
      <div v-if="activeTab === 'question'" class="exam-card">
        <div class="search-row">
          <el-input
            v-model="questionKeyword"
            placeholder="课程名：请输入课程名"
            class="search-input"
          />

          <el-select
            v-model="questionLevel"
            placeholder="搜索 培养层次"
            class="level-select"
          >
            <el-option label="全部" value="全部" />
            <el-option label="本科" value="本科" />
            <el-option label="硕士" value="硕士" />
            <el-option label="博士" value="博士" />
          </el-select>

          <el-button type="primary" class="add-btn" @click="openAddQuestion">
            新增题目
          </el-button>
        </div>

        <div class="table-wrapper">
          <table class="exam-table">
            <thead>
              <tr>
                <th>序号</th>
                <th>所属课程</th>
                <th>培养层次</th>
                <th>专业方向</th>
                <th>分值</th>
                <th>操作</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="(item, index) in paginatedQuestions" :key="item.id">
                <td>{{ (questionCurrentPage - 1) * pageSize + index + 1 }}</td>
                <td>{{ item.courseName }}</td>
                <td>{{ item.level }}</td>
                <td>{{ item.major }}</td>
                <td>{{ item.score }}</td>
                <td>
                  <div class="action-cell">
                    <button class="view-btn" @click="viewQuestion(item)">
                      查看
                    </button>
                    <button class="edit-btn" @click="editQuestion(item)">
                      编辑
                    </button>
                    <button class="delete-btn" @click="deleteQuestion(item.id)">
                      删除
                    </button>
                  </div>
                </td>
              </tr>

              <tr v-if="paginatedQuestions.length === 0">
                <td colspan="6" class="empty-row">
                  暂无题目数据
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="page-row">
          <span
            class="page-text"
            :title="'最后一页：第 ' + questionTotalPages + ' 页'"
          >
            page
          </span>

          <button
            class="page-btn"
            :disabled="questionCurrentPage === 1"
            @click="prevQuestionPage"
          >
            &lt;
          </button>

          <span class="page-number">
            {{ questionCurrentPage }} / {{ questionTotalPages }}
          </span>

          <button
            class="page-btn"
            :disabled="questionCurrentPage === questionTotalPages"
            @click="nextQuestionPage"
          >
            &gt;
          </button>

          <span class="goto-text">goto</span>

          <input
            v-model="questionGotoInput"
            class="page-input"
            @keyup.enter="goToQuestionPage"
            @blur="goToQuestionPage"
          />

          <span class="total-text">
            共 {{ filteredQuestions.length }} 条
          </span>
        </div>
      </div>

      <!-- 成绩管理 -->
      <div v-if="activeTab === 'score'" class="exam-card">
        <div class="search-row">
          <el-input
            v-model="scoreKeyword"
            placeholder="用户名/课程名：请输入关键字"
            class="search-input"
          />

          <el-select
            v-model="scoreLevel"
            placeholder="搜索 培养层次"
            class="level-select"
          >
            <el-option label="全部" value="全部" />
            <el-option label="本科" value="本科" />
            <el-option label="硕士" value="硕士" />
            <el-option label="博士" value="博士" />
          </el-select>
        </div>

        <div class="table-wrapper">
          <table class="exam-table">
            <thead>
              <tr>
                <th>序号</th>
                <th>用户名</th>
                <th>培养层次</th>
                <th>专业方向</th>
                <th>课程名</th>
                <th>得分</th>
                <th>状态</th>
                <th>提交时间</th>
                <th>操作</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="(item, index) in paginatedScores" :key="item.id">
                <td>{{ (scoreCurrentPage - 1) * pageSize + index + 1 }}</td>
                <td>{{ item.username }}</td>
                <td>{{ item.level }}</td>
                <td>{{ item.major }}</td>
                <td>{{ item.courseName }}</td>
                <td>{{ item.score }}</td>
                <td>
                  <span :class="item.status === '已提交' ? 'submitted' : 'unsubmitted'">
                    {{ item.status }}
                  </span>
                </td>
                <td>{{ item.submitTime }}</td>
                <td>
                  <div class="action-cell">
                    <button class="score-view-btn" @click="viewScore(item)">
                      查看
                    </button>
                    <button class="score-delete-btn" @click="deleteScore(item.id)">
                      删除
                    </button>
                  </div>
                </td>
              </tr>

              <tr v-if="paginatedScores.length === 0">
                <td colspan="9" class="empty-row">
                  暂无成绩数据
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="page-row">
          <span
            class="page-text"
            :title="'最后一页：第 ' + scoreTotalPages + ' 页'"
          >
            page
          </span>

          <button
            class="page-btn"
            :disabled="scoreCurrentPage === 1"
            @click="prevScorePage"
          >
            &lt;
          </button>

          <span class="page-number">
            {{ scoreCurrentPage }} / {{ scoreTotalPages }}
          </span>

          <button
            class="page-btn"
            :disabled="scoreCurrentPage === scoreTotalPages"
            @click="nextScorePage"
          >
            &gt;
          </button>

          <span class="goto-text">goto</span>

          <input
            v-model="scoreGotoInput"
            class="page-input"
            @keyup.enter="goToScorePage"
            @blur="goToScorePage"
          />

          <span class="total-text">
            共 {{ filteredScores.length }} 条
          </span>
        </div>
      </div>
    </main>

    <!-- 新增 / 编辑题目弹窗 -->
    <el-dialog
      v-model="questionDialogVisible"
      :title="isEditQuestion ? '编辑题目' : '新增题目'"
      width="650px"
    >
      <el-input
        v-model="questionForm.courseName"
        placeholder="请输入所属课程"
        class="dialog-input"
      />

      <el-select
        v-model="questionForm.level"
        placeholder="请选择培养层次"
        class="dialog-input"
      >
        <el-option label="本科" value="本科" />
        <el-option label="硕士" value="硕士" />
        <el-option label="博士" value="博士" />
      </el-select>

      <el-select
        v-model="questionForm.major"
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
        v-model="questionForm.question"
        type="textarea"
        :rows="4"
        placeholder="请输入题目内容"
        class="dialog-input"
      />

      <el-input
        v-model="questionForm.optionA"
        placeholder="选项 A"
        class="dialog-input"
      />

      <el-input
        v-model="questionForm.optionB"
        placeholder="选项 B"
        class="dialog-input"
      />

      <el-input
        v-model="questionForm.optionC"
        placeholder="选项 C"
        class="dialog-input"
      />

      <el-input
        v-model="questionForm.optionD"
        placeholder="选项 D"
        class="dialog-input"
      />

      <el-select
        v-model="questionForm.answer"
        placeholder="请选择正确答案"
        class="dialog-input"
      >
        <el-option label="A" value="A" />
        <el-option label="B" value="B" />
        <el-option label="C" value="C" />
        <el-option label="D" value="D" />
      </el-select>

      <el-input-number
        v-model="questionForm.score"
        :min="1"
        :max="100"
        class="dialog-input"
      />

      <template #footer>
        <el-button @click="questionDialogVisible = false">
          取消
        </el-button>

        <el-button type="primary" @click="saveQuestion">
          保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog v-model="viewVisible" title="详情" width="620px">
      <div v-if="currentView">
        <pre class="detail-text">{{ currentView }}</pre>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const route = useRoute()

const pageSize = 5

const activeTab = computed(() => {
  return route.query.tab === 'score' ? 'score' : 'question'
})

const questionKeyword = ref('')
const questionLevel = ref('全部')
const questionCurrentPage = ref(1)
const questionGotoInput = ref('')

const scoreKeyword = ref('')
const scoreLevel = ref('全部')
const scoreCurrentPage = ref(1)
const scoreGotoInput = ref('')

const questions = ref([])
const scores = ref([])

const questionDialogVisible = ref(false)
const isEditQuestion = ref(false)
const viewVisible = ref(false)
const currentView = ref('')

const questionForm = ref({
  id: '',
  courseName: '',
  level: '',
  major: '',
  question: '',
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
  answer: '',
  score: 10,
  createTime: ''
})

const defaultQuestions = [
  {
    id: 1,
    courseName: '口腔解剖学',
    level: '本科',
    major: '口腔医学',
    question: '牙体组织主要包括以下哪一项？',
    optionA: '牙釉质',
    optionB: '肌肉组织',
    optionC: '神经元',
    optionD: '红细胞',
    answer: 'A',
    score: 10,
    createTime: '2026-07-01 09:00:00'
  },
  {
    id: 2,
    courseName: '临床诊断学',
    level: '硕士',
    major: '临床医学',
    question: '临床诊断的第一步通常是？',
    optionA: '影像检查',
    optionB: '问诊',
    optionC: '手术',
    optionD: '用药',
    answer: 'B',
    score: 10,
    createTime: '2026-07-01 09:10:00'
  },
  {
    id: 3,
    courseName: '人体解剖学',
    level: '本科',
    major: '基础医学',
    question: '人体结构学习中最基础的观察对象是什么？',
    optionA: '组织和器官',
    optionB: '星系',
    optionC: '岩石',
    optionD: '机械零件',
    answer: 'A',
    score: 10,
    createTime: '2026-07-01 09:20:00'
  },
  {
    id: 4,
    courseName: '药理学',
    level: '本科',
    major: '药学',
    question: '药理学主要研究什么？',
    optionA: '药物与机体的相互作用',
    optionB: '建筑结构',
    optionC: '天气变化',
    optionD: '文学作品',
    answer: 'A',
    score: 10,
    createTime: '2026-07-01 09:30:00'
  },
  {
    id: 5,
    courseName: '护理学基础',
    level: '本科',
    major: '护理学',
    question: '护理记录书写应当遵循什么原则？',
    optionA: '客观、准确、及时',
    optionB: '随意、简略',
    optionC: '只写结论',
    optionD: '不记录',
    answer: 'A',
    score: 10,
    createTime: '2026-07-01 09:40:00'
  },
  {
    id: 6,
    courseName: '流行病学',
    level: '硕士',
    major: '公共卫生与预防医学',
    question: '流行病学主要研究疾病在人群中的什么？',
    optionA: '分布和影响因素',
    optionB: '诗歌结构',
    optionC: '图像颜色',
    optionD: '音乐旋律',
    answer: 'A',
    score: 10,
    createTime: '2026-07-01 09:50:00'
  }
]

const defaultScores = [
  {
    id: 1,
    username: '12345',
    level: '本科',
    major: '口腔医学',
    courseName: '口腔解剖学',
    score: 90,
    status: '已提交',
    submitTime: '2026-07-01 10:20',
    createTime: '2026-07-01 10:20:00'
  },
  {
    id: 2,
    username: 'student01',
    level: '硕士',
    major: '临床医学',
    courseName: '临床诊断学',
    score: 85,
    status: '已提交',
    submitTime: '2026-07-01 11:30',
    createTime: '2026-07-01 11:30:00'
  },
  {
    id: 3,
    username: 'student02',
    level: '本科',
    major: '基础医学',
    courseName: '人体解剖学',
    score: 88,
    status: '已提交',
    submitTime: '2026-07-01 12:10',
    createTime: '2026-07-01 12:10:00'
  },
  {
    id: 4,
    username: 'student03',
    level: '本科',
    major: '药学',
    courseName: '药理学',
    score: 92,
    status: '已提交',
    submitTime: '2026-07-01 13:00',
    createTime: '2026-07-01 13:00:00'
  },
  {
    id: 5,
    username: 'student04',
    level: '本科',
    major: '护理学',
    courseName: '护理学基础',
    score: 80,
    status: '已提交',
    submitTime: '2026-07-01 13:30',
    createTime: '2026-07-01 13:30:00'
  },
  {
    id: 6,
    username: 'student05',
    level: '硕士',
    major: '公共卫生与预防医学',
    courseName: '流行病学',
    score: 86,
    status: '已提交',
    submitTime: '2026-07-01 14:00',
    createTime: '2026-07-01 14:00:00'
  }
]

onMounted(() => {
  fetchQuestions()
  fetchScores()
})

const readLocalArray = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return Array.isArray(value) ? value : []
  } catch (error) {
    return []
  }
}

const fetchQuestions = async () => {
  /*
    后期真实数据库接口预留：

    查询题目：
    GET /api/admin/exam/questions

    新增题目：
    POST /api/admin/exam/questions

    修改题目：
    PUT /api/admin/exam/questions/{id}

    删除题目：
    DELETE /api/admin/exam/questions/{id}

    后端返回数据建议格式：
    [
      {
        id: 1,
        courseName: '口腔解剖学',
        level: '本科',
        major: '口腔医学',
        question: '题目内容',
        optionA: '选项A',
        optionB: '选项B',
        optionC: '选项C',
        optionD: '选项D',
        answer: 'A',
        score: 10,
        createTime: '2026-07-01 09:00:00'
      }
    ]
  */

  const savedQuestions = readLocalArray('adminExamQuestions')

  questions.value = savedQuestions.length > 0
    ? savedQuestions
    : defaultQuestions

  questions.value = questions.value.map(item => ({
    ...item,
    score: Number(item.score || 10),
    createTime: item.createTime || String(item.id)
  }))

  saveQuestions()
}

const fetchScores = async () => {
  /*
    后期真实数据库接口预留：

    查询成绩：
    GET /api/admin/exam/scores

    查看成绩详情：
    GET /api/admin/exam/scores/{id}

    删除成绩：
    DELETE /api/admin/exam/scores/{id}

    用户端提交考核后，后端应把成绩写入数据库。
    管理员端这里只读取真实数据库中的成绩记录。

    后端返回数据建议格式：
    [
      {
        id: 1,
        username: '12345',
        level: '本科',
        major: '口腔医学',
        courseName: '口腔解剖学',
        score: 90,
        status: '已提交',
        submitTime: '2026-07-01 10:20',
        createTime: '2026-07-01 10:20:00'
      }
    ]
  */

  const savedScores = readLocalArray('adminExamScores')

  scores.value = savedScores.length > 0
    ? savedScores
    : defaultScores

  scores.value = scores.value.map(item => ({
    ...item,
    score: Number(item.score || 0),
    createTime: item.createTime || item.submitTime || String(item.id)
  }))

  saveScores()
}

const saveQuestions = () => {
  localStorage.setItem('adminExamQuestions', JSON.stringify(questions.value))
}

const saveScores = () => {
  localStorage.setItem('adminExamScores', JSON.stringify(scores.value))
}

const getSortValue = (item) => {
  const time = Date.parse(item.createTime || item.submitTime)

  if (!Number.isNaN(time)) {
    return time
  }

  return Number(item.id) || 0
}

const orderedQuestions = computed(() => {
  return [...questions.value].sort((a, b) => {
    const timeA = getSortValue(a)
    const timeB = getSortValue(b)

    if (timeA !== timeB) {
      return timeA - timeB
    }

    return Number(a.id) - Number(b.id)
  })
})

const filteredQuestions = computed(() => {
  return orderedQuestions.value.filter(item => {
    const courseName = item.courseName || ''
    const matchName = courseName.includes(questionKeyword.value)

    const matchLevel =
      questionLevel.value === '全部' ||
      item.level === questionLevel.value

    return matchName && matchLevel
  })
})

const questionTotalPages = computed(() => {
  return Math.max(1, Math.ceil(filteredQuestions.value.length / pageSize))
})

const paginatedQuestions = computed(() => {
  const start = (questionCurrentPage.value - 1) * pageSize
  const end = start + pageSize

  return filteredQuestions.value.slice(start, end)
})

const orderedScores = computed(() => {
  return [...scores.value].sort((a, b) => {
    const timeA = getSortValue(a)
    const timeB = getSortValue(b)

    if (timeA !== timeB) {
      return timeA - timeB
    }

    return Number(a.id) - Number(b.id)
  })
})

const filteredScores = computed(() => {
  return orderedScores.value.filter(item => {
    const username = item.username || ''
    const courseName = item.courseName || ''
    const keyword = scoreKeyword.value

    const matchName =
      username.includes(keyword) ||
      courseName.includes(keyword)

    const matchLevel =
      scoreLevel.value === '全部' ||
      item.level === scoreLevel.value

    return matchName && matchLevel
  })
})

const scoreTotalPages = computed(() => {
  return Math.max(1, Math.ceil(filteredScores.value.length / pageSize))
})

const paginatedScores = computed(() => {
  const start = (scoreCurrentPage.value - 1) * pageSize
  const end = start + pageSize

  return filteredScores.value.slice(start, end)
})

watch([questionKeyword, questionLevel], () => {
  questionCurrentPage.value = 1
  questionGotoInput.value = ''
})

watch([scoreKeyword, scoreLevel], () => {
  scoreCurrentPage.value = 1
  scoreGotoInput.value = ''
})

watch(questionTotalPages, (newTotal) => {
  if (questionCurrentPage.value > newTotal) {
    questionCurrentPage.value = newTotal
  }
})

watch(scoreTotalPages, (newTotal) => {
  if (scoreCurrentPage.value > newTotal) {
    scoreCurrentPage.value = newTotal
  }
})

const prevQuestionPage = () => {
  if (questionCurrentPage.value > 1) {
    questionCurrentPage.value--
  }
}

const nextQuestionPage = () => {
  if (questionCurrentPage.value < questionTotalPages.value) {
    questionCurrentPage.value++
  }
}

const goToQuestionPage = () => {
  if (questionGotoInput.value === '') {
    return
  }

  const targetPage = Number(questionGotoInput.value)

  if (!Number.isInteger(targetPage)) {
    ElMessage.warning('请输入正确的页码')
    questionGotoInput.value = ''
    return
  }

  if (targetPage < 1 || targetPage > questionTotalPages.value) {
    ElMessage.warning(`页码范围是 1 到 ${questionTotalPages.value}`)
    questionGotoInput.value = ''
    return
  }

  questionCurrentPage.value = targetPage
  questionGotoInput.value = ''
}

const prevScorePage = () => {
  if (scoreCurrentPage.value > 1) {
    scoreCurrentPage.value--
  }
}

const nextScorePage = () => {
  if (scoreCurrentPage.value < scoreTotalPages.value) {
    scoreCurrentPage.value++
  }
}

const goToScorePage = () => {
  if (scoreGotoInput.value === '') {
    return
  }

  const targetPage = Number(scoreGotoInput.value)

  if (!Number.isInteger(targetPage)) {
    ElMessage.warning('请输入正确的页码')
    scoreGotoInput.value = ''
    return
  }

  if (targetPage < 1 || targetPage > scoreTotalPages.value) {
    ElMessage.warning(`页码范围是 1 到 ${scoreTotalPages.value}`)
    scoreGotoInput.value = ''
    return
  }

  scoreCurrentPage.value = targetPage
  scoreGotoInput.value = ''
}

const openAddQuestion = () => {
  isEditQuestion.value = false

  questionForm.value = {
    id: Date.now(),
    courseName: '',
    level: '',
    major: '',
    question: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    answer: '',
    score: 10,
    createTime: new Date().toISOString()
  }

  questionDialogVisible.value = true
}

const editQuestion = (item) => {
  isEditQuestion.value = true
  questionForm.value = { ...item }
  questionDialogVisible.value = true
}

const saveQuestion = async () => {
  if (!questionForm.value.courseName || !questionForm.value.question) {
    ElMessage.warning('课程名和题目不能为空')
    return
  }

  if (!questionForm.value.level || !questionForm.value.major) {
    ElMessage.warning('请选择培养层次和专业方向')
    return
  }

  if (
    !questionForm.value.optionA ||
    !questionForm.value.optionB ||
    !questionForm.value.optionC ||
    !questionForm.value.optionD ||
    !questionForm.value.answer
  ) {
    ElMessage.warning('请完善选项和正确答案')
    return
  }

  if (isEditQuestion.value) {
    /*
      后期真实数据库接口预留：

      await fetch(`/api/admin/exam/questions/${questionForm.value.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(questionForm.value)
      })
    */

    const index = questions.value.findIndex(item => item.id === questionForm.value.id)

    if (index !== -1) {
      questions.value[index] = {
        ...questionForm.value,
        score: Number(questionForm.value.score || 10),
        createTime: questionForm.value.createTime || questions.value[index].createTime
      }
    }

    ElMessage.success('题目修改成功')
  } else {
    /*
      后期真实数据库接口预留：

      await fetch('/api/admin/exam/questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(questionForm.value)
      })
    */

    questions.value.push({
      ...questionForm.value,
      score: Number(questionForm.value.score || 10)
    })

    questionCurrentPage.value = questionTotalPages.value
    ElMessage.success('题目新增成功')
  }

  saveQuestions()
  questionDialogVisible.value = false
}

const deleteQuestion = (id) => {
  ElMessageBox.confirm('确定删除该题目吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    /*
      后期真实数据库接口预留：

      await fetch(`/api/admin/exam/questions/${id}`, {
        method: 'DELETE'
      })
    */

    questions.value = questions.value.filter(item => item.id !== id)
    saveQuestions()
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const viewQuestion = (item) => {
  currentView.value =
`课程：${item.courseName}
培养层次：${item.level}
专业方向：${item.major}
题目：${item.question}

A. ${item.optionA}
B. ${item.optionB}
C. ${item.optionC}
D. ${item.optionD}

正确答案：${item.answer}
分值：${item.score}`

  viewVisible.value = true
}

const viewScore = (item) => {
  /*
    后期真实数据库接口预留：

    const res = await fetch(`/api/admin/exam/scores/${item.id}`)
    const data = await res.json()
    currentView.value = data
  */

  currentView.value =
`用户名：${item.username}
培养层次：${item.level}
专业方向：${item.major}
课程名：${item.courseName}
得分：${item.score}
状态：${item.status}
提交时间：${item.submitTime}`

  viewVisible.value = true
}

const deleteScore = (id) => {
  ElMessageBox.confirm('确定删除该成绩记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    /*
      后期真实数据库接口预留：

      await fetch(`/api/admin/exam/scores/${id}`, {
        method: 'DELETE'
      })
    */

    scores.value = scores.value.filter(item => item.id !== id)
    saveScores()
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
  margin-bottom: 90px;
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

.exam-card {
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
  flex: 0 0 120px;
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

.exam-table {
  width: 100%;
  min-width: 900px;
  border-collapse: collapse;
}

.exam-table th {
  height: 54px;
  background: #eaf3ff;
  color: #222;
  font-size: 17px;
  font-weight: 700;
  border-bottom: 1px solid #409eff;
}

.exam-table td {
  height: 58px;
  border-bottom: 1px solid #409eff;
  text-align: center;
  color: #444;
  font-size: 16px;
}

.exam-table tbody tr:last-child td {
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

.view-btn,
.edit-btn,
.delete-btn,
.score-view-btn,
.score-delete-btn {
  border: none;
  border-radius: 6px;
  color: white;
  height: 34px;
  cursor: pointer;
  font-size: 15px;
}

.view-btn,
.score-view-btn {
  width: 58px;
  background: #8ecbff;
}

.view-btn:hover,
.score-view-btn:hover {
  background: #73bfff;
}

.edit-btn,
.score-delete-btn {
  width: 58px;
  background: #409eff;
}

.edit-btn:hover,
.score-delete-btn:hover {
  background: #1f8df5;
}

.delete-btn {
  width: 58px;
  background: #1f6fd6;
}

.delete-btn:hover {
  background: #1557ad;
}

.submitted {
  color: #67c23a;
  font-weight: bold;
}

.unsubmitted {
  color: #999;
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

.detail-text {
  white-space: pre-wrap;
  line-height: 1.8;
  font-size: 16px;
  color: #555;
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

:deep(.el-input-number) {
  width: 100%;
}

:deep(.el-dialog) {
  border: 2px solid #409eff;
  border-radius: 12px;
}
</style>