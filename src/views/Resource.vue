<template>
  <div>
    <Header />

    <div class="resource-page">
      <div class="banner-box">
        <el-carousel height="260px">
          <el-carousel-item v-for="item in banners" :key="item.id">
            <div class="banner-item">
              <h2>{{ item.title }}</h2>
              <p>{{ item.desc }}</p>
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
        <el-input v-model="newPost.title" placeholder="请输入标题" class="publish-input" />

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
        <el-input v-model="currentDraft.title" placeholder="请输入标题" class="publish-input" />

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
          <div class="list-actions">
            <el-button type="primary" @click="restoreDraft(item)">恢复</el-button>
            <el-button type="danger" @click="deleteForever(item)">永久删除</el-button>
          </div>
        </div>
      </el-dialog>

      <el-dialog v-model="likedVisible" title="点赞过的帖子" width="700px">
        <div v-if="likedPostList.length === 0" class="empty-text">暂无点赞过的帖子</div>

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
        <div v-if="commentedPostList.length === 0" class="empty-text">暂无评论过的帖子</div>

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
    title: 'SmartEdu 学习社区',
    desc: '分享、收藏、点赞、评论，让学习资源流动起来'
  },
  {
    id: 2,
    title: '高效学习资源共享',
    desc: '查看同学和老师发布的学习经验、资料和方法'
  },
  {
    id: 3,
    title: '学习经验交流',
    desc: '通过讨论和反思提升自己的学习效率'
  }
])

const defaultPosts = [
  {
    id: 1,
    title: '高一数学函数专题学习方法',
    author: '张同学',
    content: '函数学习时要重点掌握定义域、值域、单调性和图像变化，可以通过错题归类提升解题速度。',
    likes: 23,
    comments: 8
  },
  {
    id: 2,
    title: '英语阅读理解提分技巧',
    author: '李老师',
    content: '建议每天坚持限时阅读训练，先看题干再定位原文，注意转折词和关键词。',
    likes: 18,
    comments: 5
  },
  {
    id: 3,
    title: '物理力学题型总结',
    author: '王老师',
    content: '力学题要先进行受力分析，再建立运动模型，最后选择合适公式计算。',
    likes: 31,
    comments: 12
  },
  {
    id: 4,
    title: '语文文言文阅读经验分享',
    author: '赵同学',
    content: '文言文需要积累常见实词、虚词和特殊句式，平时可以整理成表格反复复习。',
    likes: 15,
    comments: 4
  },
  {
    id: 5,
    title: '化学方程式记忆方法',
    author: '陈老师',
    content: '化学方程式不要死记硬背，要理解反应原理，并结合实验现象进行记忆。',
    likes: 20,
    comments: 6
  }
]

onMounted(() => {
  const savedPosts = localStorage.getItem('resourcePosts')
  posts.value = savedPosts ? JSON.parse(savedPosts) : defaultPosts
  localStorage.setItem('resourcePosts', JSON.stringify(posts.value))

  loadDrafts()
  loadRecycles()
})

const savePosts = () => {
  localStorage.setItem('resourcePosts', JSON.stringify(posts.value))
}

const loadDrafts = () => {
  drafts.value = JSON.parse(localStorage.getItem(`resourceDrafts_${userId}`)) || []
}

const saveDrafts = () => {
  localStorage.setItem(`resourceDrafts_${userId}`, JSON.stringify(drafts.value))
}

const loadRecycles = () => {
  recycles.value = JSON.parse(localStorage.getItem(`resourceRecycles_${userId}`)) || []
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

const submitPost = () => {
  if (!newPost.value.title || !newPost.value.content) {
    ElMessage.warning('标题和内容不能为空')
    return
  }

  posts.value.unshift({
    id: Date.now(),
    title: newPost.value.title,
    author: userId,
    content: newPost.value.content,
    likes: 0,
    comments: 0
  })

  savePosts()

  newPost.value = {
    title: '',
    content: ''
  }

  publishVisible.value = false
  ElMessage.success('发表成功')
}

const saveDraft = () => {
  if (!newPost.value.title && !newPost.value.content) {
    ElMessage.warning('草稿内容不能为空')
    return
  }

  drafts.value.unshift({
    id: Date.now(),
    title: newPost.value.title || '未命名草稿',
    content: newPost.value.content,
    createTime: new Date().toLocaleString()
  })

  saveDrafts()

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

const saveCurrentDraft = () => {
  const index = drafts.value.findIndex(item => item.id === currentDraft.value.id)

  if (index !== -1) {
    drafts.value[index] = { ...currentDraft.value }
    saveDrafts()
    ElMessage.success('草稿已保存')
  }

  editDraftVisible.value = false
}

const publishDraft = () => {
  if (!currentDraft.value.title || !currentDraft.value.content) {
    ElMessage.warning('标题和内容不能为空')
    return
  }

  posts.value.unshift({
    id: Date.now(),
    title: currentDraft.value.title,
    author: userId,
    content: currentDraft.value.content,
    likes: 0,
    comments: 0
  })

  savePosts()

  drafts.value = drafts.value.filter(item => item.id !== currentDraft.value.id)
  saveDrafts()

  editDraftVisible.value = false
  draftVisible.value = false

  ElMessage.success('草稿已发表')
}

const moveDraftToRecycle = () => {
  drafts.value = drafts.value.filter(item => item.id !== currentDraft.value.id)
  saveDrafts()

  recycles.value.unshift({
    ...currentDraft.value,
    deleteTime: new Date().toLocaleString()
  })

  saveRecycles()

  editDraftVisible.value = false
  ElMessage.success('已移入回收站')
}

const openRecycleBox = () => {
  loadRecycles()
  recycleVisible.value = true
}

const restoreDraft = (item) => {
  drafts.value.unshift(item)
  saveDrafts()

  recycles.value = recycles.value.filter(draft => draft.id !== item.id)
  saveRecycles()

  ElMessage.success('已恢复到草稿箱')
}

const deleteForever = (item) => {
  recycles.value = recycles.value.filter(draft => draft.id !== item.id)
  saveRecycles()

  ElMessage.success('已永久删除')
}

const openLikedPosts = () => {
  const likedIds = JSON.parse(localStorage.getItem(`likedPosts_${userId}`)) || []

  likedPostList.value = posts.value.filter(item =>
    likedIds.includes(String(item.id)) || likedIds.includes(item.id)
  )

  likedVisible.value = true
}

const openCommentedPosts = () => {
  const commentedIds = JSON.parse(localStorage.getItem(`commentedPosts_${userId}`)) || []

  commentedPostList.value = posts.value.filter(item =>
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
}

.banner-item {
  height: 260px;
  background: #eaf8ff;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #409eff;
}

.banner-item h2 {
  font-size: 34px;
  margin-bottom: 18px;
}

.banner-item p {
  font-size: 20px;
  color: #666;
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
  background: #918df0;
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