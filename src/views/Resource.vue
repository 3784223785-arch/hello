<template>
  <div>
    <Header />

    <div class="resource-page">
      <div class="banner-box">
        <el-carousel height="260px">
          <el-carousel-item v-for="item in banners" :key="item.id">
            <div class="banner-item">
              <img class="banner-img" :src="item.img" :alt="item.title" />
            </div>
          </el-carousel-item>
        </el-carousel>
      </div>

      <div class="post-list">
        <div
          v-for="post in posts"
          :key="post.id"
          class="post-card"
          @click="openPost(post)"
        >
          <div class="post-title">{{ post.title }}</div>
          <div class="post-content">{{ post.content }}</div>
        </div>
      </div>

      <div class="bottom-bar">
        <div class="bottom-item" @click="openDraftBox">
          <div class="circle"></div>
          <span>草稿箱</span>
        </div>

        <div class="bottom-item" @click="openRecycleBox">
          <div class="circle"></div>
          <span>回收站</span>
        </div>

        <div class="bottom-item" @click="publishPost">
          <div class="circle"></div>
          <span>发表</span>
        </div>

        <div class="bottom-item" @click="openLikedPosts">
          <div class="circle"></div>
          <span>点赞</span>
        </div>

        <div class="bottom-item" @click="openCommentedPosts">
          <div class="circle"></div>
          <span>评论</span>
        </div>
      </div>

      <el-dialog v-model="publishVisible" title="发表学习资源" width="600px">
        <el-input
          v-model="newPost.title"
          placeholder="请输入标题"
          class="publish-input"
        />

        <el-input
          v-model="newPost.content"
          type="textarea"
          :rows="6"
          placeholder="请输入内容"
          class="publish-input"
        />

        <template #footer>
          <el-button @click="saveDraft">保存草稿</el-button>
          <el-button type="primary" @click="submitPost">发表</el-button>
        </template>
      </el-dialog>

      <el-dialog v-model="draftVisible" title="草稿箱" width="700px">
        <div v-if="drafts.length === 0" class="empty-text">暂无草稿</div>

        <div
          v-for="item in drafts"
          :key="item.id"
          class="list-card"
          @click="editDraft(item)"
        >
          <div class="list-title">{{ item.title }}</div>
          <div class="list-content">{{ item.content }}</div>
        </div>
      </el-dialog>

      <el-dialog v-model="editDraftVisible" title="编辑草稿" width="600px">
        <el-input
          v-model="currentDraft.title"
          placeholder="请输入标题"
          class="publish-input"
        />

        <el-input
          v-model="currentDraft.content"
          type="textarea"
          :rows="6"
          placeholder="请输入内容"
          class="publish-input"
        />

        <template #footer>
          <el-button @click="saveCurrentDraft">保存</el-button>
          <el-button type="primary" @click="publishDraft">发表</el-button>
          <el-button type="danger" @click="moveDraftToRecycle">删除</el-button>
        </template>
      </el-dialog>

      <el-dialog v-model="recycleVisible" title="回收站" width="700px">
        <div v-if="recycles.length === 0" class="empty-text">回收站为空</div>

        <div v-for="item in recycles" :key="item.id" class="list-card">
          <div class="list-title">{{ item.title }}</div>
          <div class="list-content">{{ item.content }}</div>

          <div class="list-actions">
            <el-button type="primary" @click="restoreDraft(item)">恢复</el-button>
            <el-button type="danger" @click="deleteForever(item)">永久删除</el-button>
          </div>
        </div>
      </el-dialog>

      <el-dialog v-model="likedVisible" title="点赞过的帖子" width="700px">
        <div v-if="likedPostList.length === 0" class="empty-text">
          暂无点赞过的帖子
        </div>

        <div
          v-for="item in likedPostList"
          :key="item.id"
          class="list-card"
          @click="openPost(item)"
        >
          <div class="list-title">{{ item.title }}</div>
          <div class="list-content">{{ item.content }}</div>
        </div>
      </el-dialog>

      <el-dialog v-model="commentedVisible" title="评论过的帖子" width="700px">
        <div v-if="commentedPostList.length === 0" class="empty-text">
          暂无评论过的帖子
        </div>

        <div
          v-for="item in commentedPostList"
          :key="item.id"
          class="list-card"
          @click="openPost(item)"
        >
          <div class="list-title">{{ item.title }}</div>
          <div class="list-content">{{ item.content }}</div>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import Header from '../components/Header.vue'

const router = useRouter()
const userId = localStorage.getItem('userId') || '12345'

const ADMIN_POST_KEY = 'resourcePosts'

const posts = ref([])
const drafts = ref([])
const recycles = ref([])
const likedPostList = ref([])
const commentedPostList = ref([])

const publishVisible = ref(false)
const draftVisible = ref(false)
const editDraftVisible = ref(false)
const recycleVisible = ref(false)
const likedVisible = ref(false)
const commentedVisible = ref(false)

const currentDraft = ref({})

const newPost = ref({
  title: '',
  content: ''
})

const banners = ref([
  {
    id: 1,
    title: '开学季欢迎新同学',
    img: '/resource-school.png'
  },
  {
    id: 2,
    title: '学习经验交流',
    img: '/resource-experience.png'
  },
  {
    id: 3,
    title: 'SmartEdu 学习社区',
    img: '/resource-community.png'
  }
])

const defaultPosts = [
  {
    id: 1,
    title: '心肺复苏基础知识',
    author: '张同学',
    content: '心肺复苏时应先判断意识和呼吸，及时呼救，并进行高质量胸外按压。',
    likes: 23,
    comments: 8,
    status: '已发表',
    createTime: '2026-07-01 09:00:00'
  },
  {
    id: 2,
    title: '洗手的重要性',
    author: '李老师',
    content: '规范洗手可以有效减少病原体传播，是预防感染最基础也最重要的方法之一。',
    likes: 18,
    comments: 5,
    status: '已发表',
    createTime: '2026-07-01 09:10:00'
  },
  {
    id: 3,
    title: '抗生素使用原则',
    author: '王老师',
    content: '抗生素主要用于细菌感染，不能随意用于普通感冒或病毒感染，使用时应遵医嘱。',
    likes: 31,
    comments: 12,
    status: '已发表',
    createTime: '2026-07-01 09:20:00'
  },
  {
    id: 4,
    title: '血压测量小知识',
    author: '赵同学',
    content: '测量血压前应安静休息，袖带位置与心脏保持同一水平，避免运动后立即测量。',
    likes: 15,
    comments: 4,
    status: '已发表',
    createTime: '2026-07-01 09:30:00'
  },
  {
    id: 5,
    title: '发热护理常识',
    author: '陈老师',
    content: '发热时应注意补充水分、观察体温变化，若高热持续或伴随明显不适应及时就医。',
    likes: 20,
    comments: 6,
    status: '已发表',
    createTime: '2026-07-01 09:40:00'
  }
]

onMounted(() => {
  initResourceDatabase()
  loadPublishedPosts()
  loadDrafts()
  loadRecycles()
})

const readLocalArray = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return Array.isArray(value) ? value : []
  } catch (error) {
    return []
  }
}

const normalizePost = (item, status = '已发表') => {
  return {
    id: item.id || Date.now(),
    title: item.title || '未命名帖子',
    author: item.author || userId,
    content: item.content || '',
    likes: Number(item.likes || 0),
    comments: Number(item.comments || 0),
    status: item.status || status,
    createTime:
      item.createTime ||
      item.publishTime ||
      item.deleteTime ||
      new Date().toISOString()
  }
}

const getResourceDatabase = () => {
  return readLocalArray(ADMIN_POST_KEY)
}

const saveResourceDatabase = (list) => {
  localStorage.setItem(ADMIN_POST_KEY, JSON.stringify(list))
}

const upsertPostToDatabase = async (post, status) => {
  /*
    后期真实数据库接口预留：

    用户端发表帖子：
    POST /api/resource/posts
    body: { ...post, status: '已发表' }

    用户端保存草稿：
    POST /api/resource/posts
    body: { ...post, status: '待审核' }

    用户端移入回收站：
    PUT /api/resource/posts/{id}/delete
    body: { status: '已删除' }

    当前前端阶段：
    用 resourcePosts 模拟后端统一帖子表。
  */

  const database = getResourceDatabase()
  const newPostData = normalizePost(post, status)

  const index = database.findIndex(item => String(item.id) === String(newPostData.id))

  if (index !== -1) {
    database[index] = {
      ...database[index],
      ...newPostData,
      status
    }
  } else {
    database.unshift({
      ...newPostData,
      status
    })
  }

  saveResourceDatabase(database)
}

const removePostFromDatabase = async (id) => {
  /*
    后期真实数据库接口预留：

    永久删除帖子：
    DELETE /api/resource/posts/{id}
  */

  const database = getResourceDatabase().filter(item => String(item.id) !== String(id))
  saveResourceDatabase(database)
}

const initResourceDatabase = () => {
  const database = getResourceDatabase()

  if (database.length === 0) {
    const initPosts = defaultPosts.map(item => normalizePost(item, '已发表'))
    saveResourceDatabase(initPosts)
  }
}

const loadPublishedPosts = () => {
  posts.value = getResourceDatabase()
    .filter(item => item.status === '已发表')
    .sort((a, b) => {
      const timeA = Date.parse(a.createTime)
      const timeB = Date.parse(b.createTime)

      if (!Number.isNaN(timeA) && !Number.isNaN(timeB)) {
        return timeA - timeB
      }

      return Number(a.id) - Number(b.id)
    })
}

const savePosts = () => {
  posts.value.forEach(item => {
    upsertPostToDatabase(item, '已发表')
  })
}

const loadDrafts = () => {
  const localDrafts = readLocalArray(`resourceDrafts_${userId}`)

  const databaseDrafts = getResourceDatabase().filter(item => {
    return item.status === '待审核' && String(item.author) === String(userId)
  })

  const map = new Map()

  databaseDrafts.forEach(item => {
    map.set(String(item.id), item)
  })

  localDrafts.forEach(item => {
    map.set(String(item.id), normalizePost(item, '待审核'))
  })

  drafts.value = Array.from(map.values())
  saveDrafts()
}

const saveDrafts = () => {
  localStorage.setItem(`resourceDrafts_${userId}`, JSON.stringify(drafts.value))
}

const loadRecycles = () => {
  const localRecycles = readLocalArray(`resourceRecycles_${userId}`)

  const databaseRecycles = getResourceDatabase().filter(item => {
    return item.status === '已删除' && String(item.author) === String(userId)
  })

  const map = new Map()

  databaseRecycles.forEach(item => {
    map.set(String(item.id), item)
  })

  localRecycles.forEach(item => {
    map.set(String(item.id), normalizePost(item, '已删除'))
  })

  recycles.value = Array.from(map.values())
  saveRecycles()
}

const saveRecycles = () => {
  localStorage.setItem(`resourceRecycles_${userId}`, JSON.stringify(recycles.value))
}

const openPost = (post) => {
  localStorage.setItem('currentPost', JSON.stringify(post))
  router.push(`/resource/${post.id}`)
}

const publishPost = () => {
  publishVisible.value = true
}

const submitPost = async () => {
  if (!newPost.value.title || !newPost.value.content) {
    ElMessage.warning('标题和内容不能为空')
    return
  }

  const post = {
    id: Date.now(),
    title: newPost.value.title,
    author: userId,
    content: newPost.value.content,
    likes: 0,
    comments: 0,
    status: '已发表',
    createTime: new Date().toISOString()
  }

  posts.value.unshift(post)
  await upsertPostToDatabase(post, '已发表')

  newPost.value = {
    title: '',
    content: ''
  }

  publishVisible.value = false
  ElMessage.success('发表成功')
}

const saveDraft = async () => {
  if (!newPost.value.title && !newPost.value.content) {
    ElMessage.warning('草稿内容不能为空')
    return
  }

  const draft = {
    id: Date.now(),
    title: newPost.value.title || '未命名草稿',
    author: userId,
    content: newPost.value.content,
    likes: 0,
    comments: 0,
    status: '待审核',
    createTime: new Date().toISOString()
  }

  drafts.value.unshift(draft)
  saveDrafts()

  await upsertPostToDatabase(draft, '待审核')

  newPost.value = {
    title: '',
    content: ''
  }

  publishVisible.value = false
  ElMessage.success('已保存到草稿箱')
}

const openDraftBox = () => {
  loadDrafts()
  draftVisible.value = true
}

const editDraft = (draft) => {
  currentDraft.value = { ...draft }
  editDraftVisible.value = true
}

const saveCurrentDraft = async () => {
  const index = drafts.value.findIndex(item => item.id === currentDraft.value.id)

  if (index !== -1) {
    drafts.value[index] = {
      ...currentDraft.value,
      author: currentDraft.value.author || userId,
      status: '待审核'
    }

    saveDrafts()
    await upsertPostToDatabase(drafts.value[index], '待审核')

    ElMessage.success('草稿已保存')
  }

  editDraftVisible.value = false
}

const publishDraft = async () => {
  if (!currentDraft.value.title || !currentDraft.value.content) {
    ElMessage.warning('标题和内容不能为空')
    return
  }

  const publishedPost = {
    ...currentDraft.value,
    author: currentDraft.value.author || userId,
    status: '已发表',
    publishTime: new Date().toISOString(),
    createTime: currentDraft.value.createTime || new Date().toISOString()
  }

  posts.value.unshift(publishedPost)
  await upsertPostToDatabase(publishedPost, '已发表')

  drafts.value = drafts.value.filter(item => item.id !== currentDraft.value.id)
  saveDrafts()

  loadPublishedPosts()

  editDraftVisible.value = false
  draftVisible.value = false

  ElMessage.success('草稿已发表')
}

const moveDraftToRecycle = async () => {
  drafts.value = drafts.value.filter(item => item.id !== currentDraft.value.id)
  saveDrafts()

  const deletedPost = {
    ...currentDraft.value,
    author: currentDraft.value.author || userId,
    status: '已删除',
    deleteTime: new Date().toISOString()
  }

  recycles.value.unshift(deletedPost)
  saveRecycles()

  await upsertPostToDatabase(deletedPost, '已删除')

  editDraftVisible.value = false
  ElMessage.success('已移入回收站')
}

const openRecycleBox = () => {
  loadRecycles()
  recycleVisible.value = true
}

const restoreDraft = async (item) => {
  const draft = {
    ...item,
    author: item.author || userId,
    status: '待审核'
  }

  drafts.value.unshift(draft)
  saveDrafts()

  recycles.value = recycles.value.filter(draftItem => draftItem.id !== item.id)
  saveRecycles()

  await upsertPostToDatabase(draft, '待审核')

  ElMessage.success('已恢复到草稿箱')
}

const deleteForever = async (item) => {
  recycles.value = recycles.value.filter(draft => draft.id !== item.id)
  saveRecycles()

  await removePostFromDatabase(item.id)

  ElMessage.success('已永久删除')
}

const openLikedPosts = () => {
  const likedIds = readLocalArray(`likedPosts_${userId}`)

  const publishedPosts = getResourceDatabase().filter(item => item.status === '已发表')

  likedPostList.value = publishedPosts.filter(item =>
    likedIds.includes(String(item.id)) || likedIds.includes(item.id)
  )

  likedVisible.value = true
}

const openCommentedPosts = () => {
  const commentedIds = readLocalArray(`commentedPosts_${userId}`)

  const publishedPosts = getResourceDatabase().filter(item => item.status === '已发表')

  commentedPostList.value = publishedPosts.filter(item =>
    commentedIds.includes(String(item.id)) || commentedIds.includes(item.id)
  )

  commentedVisible.value = true
}
</script>

<style scoped>
.resource-page {
  min-height: 100vh;
  background: white;
  padding: 20px 24px 120px;
  box-sizing: border-box;
}

.banner-box {
  border: none;
  overflow: hidden;
  margin-bottom: 35px;
  border-radius: 0;
}

.banner-item {
  width: 100%;
  height: 260px;
  overflow: hidden;
  background: #eaf8ff;
}

.banner-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
}

.post-list {
  margin-bottom: 120px;
}

.post-card {
  min-height: 78px;
  border: 2px solid #409eff;
  border-radius: 10px;
  margin-bottom: 18px;
  padding: 14px 26px;
  box-sizing: border-box;
  cursor: pointer;
  background: white;
}

.post-card:hover {
  background: #eef8ff;
}

.post-title {
  font-size: 20px;
  color: #409eff;
  font-weight: bold;
  margin-bottom: 8px;
}

.post-content {
  font-size: 15px;
  color: #666;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: 86px;
  background: white;
  border-top: 2px solid #409eff;
  display: flex;
  justify-content: space-around;
  align-items: center;
  z-index: 999;
}

.bottom-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #6d7c4f;
  font-size: 16px;
  cursor: pointer;
}

.circle {
  width: 34px;
  height: 34px;
  background: #409eff;
  border-radius: 50%;
  margin-bottom: 6px;
}

.publish-input {
  margin-bottom: 18px;
}

.empty-text {
  color: #999;
  font-size: 18px;
  text-align: center;
  padding: 30px;
}

.list-card {
  border: 2px solid #409eff;
  border-radius: 10px;
  padding: 14px 18px;
  margin-bottom: 14px;
  cursor: pointer;
}

.list-card:hover {
  background: #eef8ff;
}

.list-title {
  color: #409eff;
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 8px;
}

.list-content {
  color: #666;
  font-size: 15px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.list-actions {
  margin-top: 12px;
}
</style>