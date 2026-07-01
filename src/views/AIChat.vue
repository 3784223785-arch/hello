<template>
  <div class="ai-page">

    <div class="top-bar">
        <div class="logo" @click="goHome">
            SmartEdu
        </div>
    </div>

    <div class="page-header">
      <h1>AI辅助学习</h1>
      <p>智能答疑、知识点讲解、学习规划生成</p>
    </div>

    <div class="ai-container">

      <div class="chat-box">
        <div class="chat-history">
          <div class="ai-msg">
            你好，我是 SmartEdu AI 助手，请输入你的问题。
          </div>
        </div>

        <div class="input-area">
          <textarea
            v-model="question"
            placeholder="请输入学习问题..."
          ></textarea>

          <button @click="sendQuestion">
            发送
          </button>
        </div>
      </div>

    </div>

  </div>
</template>

<script setup>
import { ref } from 'vue'

const question = ref('')
import { useRouter } from 'vue-router'

const router = useRouter()
const goHome = () => {
  router.push('/')
}

const sendQuestion = () => {
  if (!question.value.trim()) return

  alert('后期连接AI接口：' + question.value)

  question.value = ''
}
</script>

<style scoped>
.ai-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 40px;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-header h1 {
  color: #409eff;
  font-size: 40px;
}

.page-header p {
  color: #666;
  margin-top: 10px;
}

.chat-box {
  width: 80%;
  margin: auto;
  background: white;
  border-radius: 16px;
  padding: 20px;
}

.chat-history {
  height: 500px;
  border: 1px solid #eee;
  border-radius: 12px;
  padding: 20px;
  overflow-y: auto;
}

.ai-msg {
  background: #ecf5ff;
  padding: 15px;
  border-radius: 10px;
  width: fit-content;
}

.input-area {
  margin-top: 20px;
  display: flex;
  gap: 15px;
}

textarea {
  flex: 1;
  height: 100px;
  resize: none;
  padding: 12px;
}

button {
  width: 120px;
  border: none;
  background: #409eff;
  color: white;
  border-radius: 10px;
  cursor: pointer;
}

.top-bar {
  width: 100%;
  height: 70px;

  display: flex;
  align-items: center;

  margin-bottom: 20px;
}

.logo {
  font-size: 42px;
  font-weight: bold;

  color: #409eff;

  cursor: pointer;

  transition: 0.3s;
}

.logo:hover {
  transform: scale(1.05);
}
</style>