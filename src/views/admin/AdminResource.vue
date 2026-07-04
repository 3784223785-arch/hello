<template>
  <div class="admin-page">
    <main class="main-content">
      <!-- 顶部标题栏 -->
      <div class="top-title">
        <button class="back-home" @click="goDashboard">
          ← 返回 / 社区管理
        </button>
      </div>

      <div class="resource-card">
        <!-- 搜索区域 -->
        <div class="search-row">
          <el-input
            v-model="keyword"
            placeholder="帖子：请输入帖子名"
            class="search-input"
          />

          <el-select
            v-model="statusFilter"
            placeholder="全部状态"
            class="status-select"
          >
            <el-option label="全部状态" value="全部" />
            <el-option label="已发表帖子" value="已发表" />
            <el-option label="草稿箱（待审核）" value="待审核" />
            <el-option label="回收站（已删除）" value="已删除" />
          </el-select>
        </div>

        <!-- 表格区域 -->
        <div class="table-wrapper">
          <table class="resource-table">
            <thead>
              <tr>
                <th>序号</th>
                <th>帖子名</th>
                <th>作者</th>
                <th>状态</th>
                <th>点赞</th>
                <th>评论</th>
                <th>操作</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="(post, index) in paginatedPosts" :key="post.id">
                <td>{{ (currentPage - 1) * pageSize + index + 1 }}</td>
                <td>{{ post.title }}</td>
                <td>{{ post.author }}</td>
                <td>
                  <span :class="statusClass(post.status)">
                    {{ post.status }}
                  </span>
                </td>
                <td>{{ post.likes || 0 }}</td>
                <td>{{ post.comments || 0 }}</td>
                <td>
                  <div class="action-cell">
                    <button class="view-btn" @click="viewPost(post)">
                      查看
                    </button>
                    <button class="delete-btn" @click="deletePost(post)">
                      删除
                    </button>
                    <button class="restore-btn" @click="restorePost(post)">
                      恢复
                    </button>
                  </div>
                </td>
              </tr>

              <tr v-if="paginatedPosts.length === 0">
                <td colspan="7" class="empty-row">
                  暂无帖子数据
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
            共 {{ filteredPosts.length }} 条
          </span>
        </div>
      </div>
    </main>

    <!-- 帖子详情弹窗 -->
    <el-dialog v-model="detailVisible" title="帖子详情" width="620px">
      <div v-if="currentPost">
        <h2 class="dialog-title">{{ currentPost.title }}</h2>
        <p class="dialog-author">作者：{{ currentPost.author }}</p>
        <p class="dialog-content">{{ currentPost.content }}</p>
        <p class="dialog-info">
          点赞：{{ currentPost.likes || 0 }}　
          评论：{{ currentPost.comments || 0 }}
        </p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()

const keyword = ref('')
const statusFilter = ref('全部')
const posts = ref([])
const detailVisible = ref(false)
const currentPost = ref(null)

const pageSize = 5
const currentPage = ref(1)
const gotoPageInput = ref('')

const ADMIN_POST_KEY = 'resourcePosts'

const defaultPosts = [
  {
    id: 1,
    title: '心肺复苏基础知识',
    author: '张同学',
    content: '心肺复苏需要注意胸外按压频率、按压深度、开放气道和人工呼吸等基础流程。',
    likes: 23,
    comments: 8,
    status: '已发表',
    createTime: '2026-07-01 09:00:00'
  },
  {
    id: 2,
    title: '洗手的重要性',
    author: '李老师',
    content: '规范洗手能够减少病原体传播，是临床护理和公共卫生中的基础防护措施。',
    likes: 18,
    comments: 5,
    status: '已发表',
    createTime: '2026-07-01 09:10:00'
  },
  {
    id: 3,
    title: '抗生素使用原则',
    author: '王老师',
    content: '抗生素使用应遵循适应证、剂量、疗程和细菌耐药风险评估等原则。',
    likes: 31,
    comments: 12,
    status: '已发表',
    createTime: '2026-07-01 09:20:00'
  },
  {
    id: 4,
    title: '血压测量小知识',
    author: '赵同学',
    content: '血压测量前应保持安静，袖带位置与心脏同高，避免运动和情绪影响测量结果。',
    likes: 15,
    comments: 4,
    status: '已发表',
    createTime: '2026-07-01 09:30:00'
  },
  {
    id: 5,
    title: '发热护理常识',
    author: '陈老师',
    content: '发热护理需要关注体温变化、补充水分、观察伴随症状并及时判断是否就医。',
    likes: 20,
    comments: 6,
    status: '已发表',
    createTime: '2026-07-01 09:40:00'
  },
  {
    id: 6,
    title: '临床问诊基本流程',
    author: '刘老师',
    content: '临床问诊包括主诉、现病史、既往史、个人史、家族史等内容。',
    likes: 16,
    comments: 3,
    status: '待审核',
    createTime: '2026-07-01 09:50:00'
  },
  {
    id: 7,
    title: '护理记录书写规范',
    author: '孙同学',
    content: '护理记录应做到客观、准确、及时、完整，避免主观判断和模糊描述。',
    likes: 12,
    comments: 2,
    status: '已删除',
    createTime: '2026-07-01 10:00:00'
  }
]

onMounted(() => {
  fetchPosts()
})

const readLocalArray = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return Array.isArray(value) ? value : []
  } catch (error) {
    return []
  }
}

const normalizePost = (item, defaultStatus = '已发表') => {
  return {
    id: item.id || Date.now(),
    title: item.title || '未命名帖子',
    author: item.author || item.userId || '未知用户',
    content: item.content || '',
    likes: Number(item.likes || 0),
    comments: Number(item.comments || 0),
    status: item.status || defaultStatus,
    createTime:
      item.createTime ||
      item.publishTime ||
      item.deleteTime ||
      new Date().toISOString()
  }
}

const mergePostsById = (list) => {
  const map = new Map()

  list.forEach(item => {
    const post = normalizePost(item)
    map.set(String(post.id), post)
  })

  return Array.from(map.values())
}

const collectAllResourcePosts = () => {
  const allPosts = []

  // 统一帖子表：已发表、草稿箱、回收站都会存在这里
  allPosts.push(...readLocalArray(ADMIN_POST_KEY))

  // 兼容旧版本：读取每个用户自己的草稿箱和回收站
  Object.keys(localStorage).forEach(key => {
    if (key.startsWith('resourceDrafts_')) {
      const userId = key.replace('resourceDrafts_', '')

      const drafts = readLocalArray(key).map(item => ({
        ...item,
        author: item.author || userId,
        status: '待审核'
      }))

      allPosts.push(...drafts)
    }

    if (key.startsWith('resourceRecycles_')) {
      const userId = key.replace('resourceRecycles_', '')

      const recycles = readLocalArray(key).map(item => ({
        ...item,
        author: item.author || userId,
        status: '已删除'
      }))

      allPosts.push(...recycles)
    }
  })

  return mergePostsById(allPosts)
}

const fetchPosts = async () => {
  /*
    后期真实数据库接口预留：

    管理端查询全部帖子，包括：
    1. 已发表帖子
    2. 草稿箱帖子，也就是待审核
    3. 回收站帖子，也就是已删除

    const res = await fetch('/api/admin/posts?includeDraft=true&includeDeleted=true')
    const data = await res.json()
    posts.value = data

    后端返回数据建议格式：
    [
      {
        id: 1,
        title: '心肺复苏基础知识',
        author: '张同学',
        content: '帖子内容',
        likes: 23,
        comments: 8,
        status: '已发表',
        createTime: '2026-07-01 09:00:00'
      },
      {
        id: 2,
        title: '草稿箱帖子',
        author: '12345',
        content: '草稿正文',
        likes: 0,
        comments: 0,
        status: '待审核',
        createTime: '2026-07-01 09:10:00'
      },
      {
        id: 3,
        title: '回收站帖子',
        author: '12345',
        content: '已删除正文',
        likes: 0,
        comments: 0,
        status: '已删除',
        createTime: '2026-07-01 09:20:00'
      }
    ]
  */

  const localPosts = collectAllResourcePosts()

  posts.value = localPosts.length > 0
    ? localPosts
    : defaultPosts.map(item => normalizePost(item))

  savePosts()
}

const savePosts = () => {
  /*
    后期真实数据库接口预留：

    查询全部帖子：
    GET /api/admin/posts?includeDraft=true&includeDeleted=true

    查看帖子详情：
    GET /api/admin/posts/{id}

    删除帖子，也就是移入回收站：
    PUT /api/admin/posts/{id}/delete
    body: { status: '已删除' }

    恢复帖子，也就是恢复到草稿箱待审核：
    PUT /api/admin/posts/{id}/restore
    body: { status: '待审核' }

    当前前端阶段：
    使用 resourcePosts 模拟后端统一帖子表。
  */

  localStorage.setItem(ADMIN_POST_KEY, JSON.stringify(posts.value))
}

const getPostSortValue = (post) => {
  const time = Date.parse(post.createTime)

  if (!Number.isNaN(time)) {
    return time
  }

  return Number(post.id) || 0
}

const orderedPosts = computed(() => {
  return [...posts.value].sort((a, b) => {
    const timeA = getPostSortValue(a)
    const timeB = getPostSortValue(b)

    if (timeA !== timeB) {
      return timeA - timeB
    }

    return Number(a.id) - Number(b.id)
  })
})

const filteredPosts = computed(() => {
  return orderedPosts.value.filter(post => {
    const title = post.title || ''
    const matchTitle = title.includes(keyword.value)

    const matchStatus =
      statusFilter.value === '全部' ||
      post.status === statusFilter.value

    return matchTitle && matchStatus
  })
})

const totalPages = computed(() => {
  return Math.max(1, Math.ceil(filteredPosts.value.length / pageSize))
})

const paginatedPosts = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  const end = start + pageSize

  return filteredPosts.value.slice(start, end)
})

watch([keyword, statusFilter], () => {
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

const statusClass = (status) => {
  if (status === '已发表') return 'published'
  if (status === '待审核') return 'pending'
  return 'deleted'
}

const viewPost = async (post) => {
  /*
    后期真实数据库接口预留：

    const res = await fetch(`/api/admin/posts/${post.id}`)
    const data = await res.json()
    currentPost.value = data
  */

  currentPost.value = post
  detailVisible.value = true
}

const deletePost = (post) => {
  ElMessageBox.confirm(
    '确定要删除该帖子吗？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    /*
      后期真实数据库接口预留：

      await fetch(`/api/admin/posts/${post.id}/delete`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: '已删除'
        })
      })
    */

    post.status = '已删除'
    post.deleteTime = new Date().toISOString()
    savePosts()

    ElMessage.success('帖子已移入回收站')
  }).catch(() => {})
}

const restorePost = (post) => {
  ElMessageBox.confirm(
    '确定要恢复该帖子到草稿箱吗？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    /*
      后期真实数据库接口预留：

      await fetch(`/api/admin/posts/${post.id}/restore`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: '待审核'
        })
      })
    */

    post.status = '待审核'
    savePosts()

    ElMessage.success('帖子已恢复为待审核')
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

.resource-card {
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

.status-select {
  flex: 0 0 230px;
}

.table-wrapper {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  border: 1px solid #409eff;
  box-sizing: border-box;
}

.resource-table {
  width: 100%;
  min-width: 900px;
  border-collapse: collapse;
}

.resource-table th {
  height: 54px;
  background: #eaf3ff;
  color: #222;
  font-size: 17px;
  font-weight: 700;
  border-bottom: 1px solid #409eff;
}

.resource-table td {
  height: 58px;
  border-bottom: 1px solid #409eff;
  text-align: center;
  color: #444;
  font-size: 16px;
}

.resource-table tbody tr:last-child td {
  border-bottom: none;
}

.published {
  color: #67c23a;
  font-weight: bold;
}

.pending {
  color: #e6a23c;
  font-weight: bold;
}

.deleted {
  color: #f56c6c;
  font-weight: bold;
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
.delete-btn,
.restore-btn {
  border: none;
  border-radius: 6px;
  color: white;
  height: 34px;
  cursor: pointer;
  font-size: 15px;
}

.view-btn {
  width: 58px;
  background: #8ecbff;
}

.view-btn:hover {
  background: #73bfff;
}

.delete-btn {
  width: 58px;
  background: #409eff;
}

.delete-btn:hover {
  background: #1f8df5;
}

.restore-btn {
  width: 58px;
  background: #1f6fd6;
}

.restore-btn:hover {
  background: #1557ad;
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

.dialog-title {
  color: #409eff;
}

.dialog-author {
  color: #888;
}

.dialog-content {
  color: #555;
  line-height: 1.8;
}

.dialog-info {
  color: #409eff;
  margin-top: 20px;
}

:deep(.el-input__wrapper),
:deep(.el-select__wrapper) {
  box-shadow: 0 0 0 1px #409eff inset !important;
}

:deep(.el-input__wrapper.is-focus),
:deep(.el-select__wrapper.is-focused) {
  box-shadow: 0 0 0 1px #409eff inset !important;
}

:deep(.el-dialog) {
  border: 2px solid #409eff;
  border-radius: 12px;
}
</style>