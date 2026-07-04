<template>
  <div class="detail-page">
    <div class="top-bar">
      <div class="user-info">
        <div class="avatar"></div>
        <span class="username">{{ post.author || '用户' }}</span>
      </div>

      <button class="back-btn" @click="goBack">
        返回学习资源
      </button>
    </div>

    <div class="post-box">
      <div class="post-title">{{ post.title }}</div>

      <div class="post-content">
        {{ post.content }}
      </div>

      <div class="action-area">
        <div class="action-btn" @click="likePost">
          {{ isLiked ? '取消点赞' : '点赞' }} {{ post.likes || 0 }}
        </div>

        <div class="action-btn" @click="showCommentInput = true">
          评论 {{ comments.length }}
        </div>
      </div>
    </div>

    <div class="comment-box">
      <div
        v-for="item in comments"
        :key="item.id"
        class="comment-item"
      >
        <div class="comment-user">{{ item.user }}</div>
        <div class="comment-content">{{ item.content }}</div>
      </div>

      <div class="comment-input-area">
        <textarea
          v-model="newComment"
          placeholder="请留言，在这里写下的发言会作为评论出现在帖子的评论中"
        ></textarea>

        <button class="send-btn" @click="submitComment">
          发表评论
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const route = useRoute()

const userId = localStorage.getItem('userId') || '12345'
const postId = String(route.params.id)

const post = ref({})
const comments = ref([])
const newComment = ref('')
const showCommentInput = ref(false)
const isLiked = ref(false)

onMounted(() => {
  const savedPost = localStorage.getItem('currentPost')

  if (savedPost) {
    post.value = JSON.parse(savedPost)
  }

  const savedComments = localStorage.getItem(`comments_${postId}`)
  comments.value = savedComments ? JSON.parse(savedComments) : []

  const likedPosts = JSON.parse(localStorage.getItem(`likedPosts_${userId}`)) || []
  isLiked.value = likedPosts.includes(postId)
})

const goBack = () => {
  router.push('/resource')
}

const updatePostStorage = () => {
  const posts = JSON.parse(localStorage.getItem('resourcePosts')) || []

  const target = posts.find(item => String(item.id) === String(post.value.id))

  if (target) {
    target.likes = post.value.likes
    target.comments = comments.value.length
    localStorage.setItem('resourcePosts', JSON.stringify(posts))
  }

  localStorage.setItem('currentPost', JSON.stringify(post.value))
}

const likePost = () => {
  const likeKey = `likedPosts_${userId}`
  let likedPosts = JSON.parse(localStorage.getItem(likeKey)) || []

  if (isLiked.value) {
    post.value.likes = Math.max(Number(post.value.likes || 0) - 1, 0)
    likedPosts = likedPosts.filter(id => id !== postId)
    isLiked.value = false
    ElMessage.info('已取消点赞')
  } else {
    post.value.likes = Number(post.value.likes || 0) + 1
    likedPosts.push(postId)
    isLiked.value = true
    ElMessage.success('点赞成功')
  }

  localStorage.setItem(likeKey, JSON.stringify(likedPosts))
  updatePostStorage()
}

const submitComment = () => {
  if (!newComment.value.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }

  comments.value.push({
    id: Date.now(),
    user: userId,
    content: newComment.value
  })

  localStorage.setItem(
    `comments_${postId}`,
    JSON.stringify(comments.value)
  )

  const commentedKey = `commentedPosts_${userId}`
  const commentedPosts = JSON.parse(localStorage.getItem(commentedKey)) || []

  if (!commentedPosts.includes(postId)) {
    commentedPosts.push(postId)
  }

  localStorage.setItem(commentedKey, JSON.stringify(commentedPosts))

  post.value.comments = comments.value.length
  updatePostStorage()

  newComment.value = ''
  showCommentInput.value = false

  ElMessage.success('评论成功')
}
</script>

<style scoped>
.detail-page {
  min-height: 100vh;
  background: white;
  padding: 30px 45px;
  box-sizing: border-box;
}

.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 35px;
}

.user-info {
  display: flex;
  align-items: center;
}

.avatar {
  width: 75px;
  height: 75px;
  border-radius: 50%;
  background: #409eff;
}

.username {
  margin-left: 18px;
  font-size: 26px;
  color: #409eff;
}

.back-btn {
  width: 180px;
  height: 60px;
  border: 2px solid #409eff;
  background: white;
  color: #0a0006a9;
  border-radius: 8px;
  font-size: 18px;
  cursor: pointer;
}

.post-box {
  border: 2px solid #409eff;
  border-radius: 35px;
  min-height: 470px;
  padding: 40px 50px;
  position: relative;
  box-sizing: border-box;
}

.post-title {
  color: #409eff;
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 25px;
}

.post-content {
  font-size: 22px;
  color: #666;
  line-height: 1.8;
}

.action-area {
  position: absolute;
  right: 55px;
  bottom: 35px;
  display: flex;
  gap: 35px;
}

.action-btn {
  color: #409eff;
  font-size: 22px;
  cursor: pointer;
}

.comment-box {
  margin-top: 25px;
  border: 2px solid #409eff;
  border-radius: 16px;
  padding: 20px 28px;
  box-sizing: border-box;
}

.comment-item {
  padding: 12px 0;
  border-bottom: 1px solid #eee;
}

.comment-user {
  color: #409eff;
  font-weight: bold;
  margin-bottom: 6px;
}

.comment-content {
  color: #666;
  font-size: 16px;
}

.comment-input-area {
  margin-top: 18px;
}

.comment-input-area textarea {
  width: 100%;
  height: 60px;
  border: 2px solid #409eff;
  border-radius: 6px;
  padding: 10px;
  resize: none;
  outline: none;
  box-sizing: border-box;
}

.send-btn {
  margin-top: 12px;
  background: #409eff;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 9px 22px;
  cursor: pointer;
}
</style>