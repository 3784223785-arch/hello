<template>
  <div>
    <Header />

    <div class="resource-page">
      <div class="resource-container">
        <div class="logo-box">
          <span class="logo-text">SmartEdu 学习资源</span>
        </div>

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
          <div class="bottom-item" @click="showDrafts">
            <div class="circle"></div>
            <span>草稿箱</span>
          </div>

          <div class="bottom-item" @click="showRecycle">
            <div class="circle"></div>
            <span>回收站</span>
          </div>

          <div class="bottom-item" @click="publishPost">
            <div class="circle"></div>
            <span>发表</span>
          </div>

          <div class="bottom-item" @click="likeCurrent">
            <div class="circle"></div>
            <span>点赞</span>
          </div>

          <div class="bottom-item" @click="commentPost">
            <div class="circle"></div>
            <span>评论</span>
          </div>
        </div>
      </div>

      <el-dialog v-model="dialogVisible" title="帖子详情" width="600px">
        <div v-if="currentPost" class="dialog-content">
          <h2>{{ currentPost.title }}</h2>
          <p class="dialog-author">作者：{{ currentPost.author }}</p>
          <p>{{ currentPost.content }}</p>
          <p class="dialog-info">
            👍 {{ currentPost.likes }}　💬 {{ currentPost.comments }}
          </p>
        </div>
      </el-dialog>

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
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import Header from '../components/Header.vue'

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

const posts = ref([])
const dialogVisible = ref(false)
const publishVisible = ref(false)
const currentPost = ref(null)

const newPost = ref({
  title: '',
  content: ''
})

onMounted(() => {
  const savedPosts = localStorage.getItem('resourcePosts')
  posts.value = savedPosts ? JSON.parse(savedPosts) : defaultPosts
  localStorage.setItem('resourcePosts', JSON.stringify(posts.value))
})

const savePosts = () => {
  localStorage.setItem('resourcePosts', JSON.stringify(posts.value))
}

import { useRouter } from 'vue-router'

const router = useRouter()

const openPost = (post) => {
  localStorage.setItem(
    'currentPost',
    JSON.stringify(post)
  )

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
    author: localStorage.getItem('userId') || '12345',
    content: newPost.value.content,
    likes: 0,
    comments: 0
  })

  savePosts()

  newPost.value.title = ''
  newPost.value.content = ''
  publishVisible.value = false

  ElMessage.success('发表成功')
}

const saveDraft = () => {
  if (!newPost.value.title && !newPost.value.content) {
    ElMessage.warning('草稿内容不能为空')
    return
  }

  const drafts = JSON.parse(localStorage.getItem('resourceDrafts')) || []

  drafts.unshift({
    id: Date.now(),
    title: newPost.value.title || '未命名草稿',
    content: newPost.value.content,
    createTime: new Date().toLocaleString()
  })

  localStorage.setItem('resourceDrafts', JSON.stringify(drafts))

  newPost.value.title = ''
  newPost.value.content = ''
  publishVisible.value = false

  ElMessage.success('已保存到草稿箱')
}

const showDrafts = () => {
  const drafts = JSON.parse(localStorage.getItem('resourceDrafts')) || []

  if (drafts.length === 0) {
    ElMessage.info('暂无草稿')
    return
  }

  ElMessage.success(`当前共有 ${drafts.length} 条草稿`)
}

const showRecycle = () => {
  ElMessage.info('回收站功能后续可连接后端实现')
}

const likeCurrent = () => {
  if (!currentPost.value) {
    ElMessage.warning('请先点击一条帖子')
    return
  }

  currentPost.value.likes++
  savePosts()
  ElMessage.success('点赞成功')
}

const commentPost = () => {
  if (!currentPost.value) {
    ElMessage.warning('请先点击一条帖子')
    return
  }

  currentPost.value.comments++
  savePosts()
  ElMessage.success('评论成功')
}
</script>

<style scoped>
.resource-page {
  min-height: 100vh;
  background: white;
  padding: 0 0 120px;
  box-sizing: border-box;
}

.resource-container {
  width: 100%;
  margin: 0 auto;
  background: white;
  padding: 30px 20px 0;
  box-sizing: border-box;
}

.logo-box {
  display: none;
}

.banner-box {
  border: none;
  border-radius: 0;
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
  min-height: 70px;
  border: 2px solid #409eff;
  border-radius: 10px;
  margin-bottom: 18px;
  padding: 12px 26px;
  box-sizing: border-box;
  cursor: pointer;
  overflow: hidden;
  background: white;
}

.post-card:hover {
  background: #eef8ff;
}

.post-title {
  font-size: 20px;
  color: #409eff;
  font-weight: bold;
  line-height: 28px;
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

.dialog-content h2 {
  color: #409eff;
}

.dialog-author {
  color: #888;
  margin-bottom: 20px;
}

.dialog-info {
  margin-top: 20px;
  color: #409eff;
}

.publish-input {
  margin-bottom: 18px;
}

</style>