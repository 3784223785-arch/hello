<template>
  <div class="ai-page">

    <div class="top-bar">
        <div class="logo" @click="goHome">
            SmartEdu
        </div>
    </div>

    <div class="page-header">
      <h1>AI辅助学习</h1>
      <p>智能答疑、知识点讲解、学习规划生成</p >
    </div>

    <div class="ai-container">

      <div class="chat-box">
        
        <div class="chat-history" ref="chatHistoryRef">
          
          <div v-for="(msg, index) in messages" :key="index" 
               :class="['msg-wrapper', msg.role === 'user' ? 'user-msg-wrapper' : 'ai-msg-wrapper']">
            <div class="msg-bubble" :class="msg.role === 'user' ? 'user-bubble' : 'ai-bubble'">
              {{ msg.content }}
            </div>
          </div>
          
          
          <div v-if="loading" class="msg-wrapper ai-msg-wrapper">
            <div class="msg-bubble ai-bubble typing-indicator">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>

        
        <div class="input-area">
          <textarea
            v-model="question"
            @keyup.ctrl.enter="sendQuestion"
            placeholder="输入学习问题，按 Ctrl+Enter 发送"
            :disabled="loading"
          ></textarea>

          <button @click="sendQuestion" :disabled="loading">
            {{ loading ? '思考中...' : '发送' }}
          </button>
        </div>
      </div>

    </div>

  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import OpenAI from 'openai'


const router = useRouter()
const goHome = () => {
  router.push('/')
}


const question = ref('')
const loading = ref(false)
const messages = ref([
  { role: 'assistant', content: '你好，我是 SmartEdu AI 助手，请输入你的学习问题。' }
])
const chatHistoryRef = ref(null)


const client = new OpenAI({
  apiKey: 'sk-vxkvkixqfbyxqsmewuflhzwmgwqagpnakfiyoplrtijcdlnx', 
  baseURL: 'https://api.siliconflow.cn/v1',
  dangerouslyAllowBrowser: true  
})


const scrollToBottom = async () => {
  await nextTick()
  if (chatHistoryRef.value) {
    chatHistoryRef.value.scrollTop = chatHistoryRef.value.scrollHeight
  }
}


const sendQuestion = async () => {
  
  if (!question.value.trim() || loading.value) return

  
  const userContent = question.value.trim()
  
  
  messages.value.push({ role: 'user', content: userContent })
  question.value = '' 
  
  
  loading.value = true
  
  
  await scrollToBottom()

  try {
    
    const completion = await client.chat.completions.create({
      model: 'deepseek-ai/DeepSeek-V3', 
      messages: messages.value.map(m => ({ role: m.role, content: m.content })),
      stream: false
    })

    
    const aiReply = completion.choices[0].message.content
    
    
    messages.value.push({ role: 'assistant', content: aiReply })

  } catch (error) {
    console.error('硅基流动 API 调用失败:', error)
    
    
    let errorMsg = 'AI 服务暂时不可用，请稍后重试。'
    if (error.status === 401) {
      errorMsg = 'API Key 无效，请检查硅基流动的密钥配置。'
    } else if (error.status === 429) {
      errorMsg = '请求过于频繁，请稍后再试。'
    }
    messages.value.push({ role: 'assistant', content: '⚠️ ' + errorMsg })
  } finally {
    
    loading.value = false
    
    await scrollToBottom()
  }
}
</script>

<style scoped>


.ai-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 40px;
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
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}


.chat-history {
  height: 500px;
  border: 1px solid #eee;
  border-radius: 12px;
  padding: 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: #fafbfc;
}


.msg-wrapper {
  display: flex;
  width: 100%;
}
.user-msg-wrapper {
  justify-content: flex-end;
}
.ai-msg-wrapper {
  justify-content: flex-start;
}


.msg-bubble {
  max-width: 70%;
  padding: 12px 18px;
  border-radius: 18px;
  line-height: 1.6;
  word-break: break-word;
  white-space: pre-wrap; 
  font-size: 15px;
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
}


.user-bubble {
  background: #409eff;
  color: white;
  border-bottom-right-radius: 4px;
}


.ai-bubble {
  background: white;
  color: #2c3e50;
  border: 1px solid #e4e7ed;
  border-bottom-left-radius: 4px;
}


.typing-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 20px;
  min-width: 60px;
}
.typing-indicator span {
  width: 8px;
  height: 8px;
  background: #909399;
  border-radius: 50%;
  display: inline-block;
  animation: typing-bounce 1.2s infinite ease-in-out;
}
.typing-indicator span:nth-child(2) { animation-delay: 0.2s; }
.typing-indicator span:nth-child(3) { animation-delay: 0.4s; }

@keyframes typing-bounce {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
  30% { transform: translateY(-10px); opacity: 1; }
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
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  font-size: 15px;
  transition: 0.2s;
}
textarea:focus {
  outline: none;
  border-color: #409eff;
  box-shadow: 0 0 0 3px rgba(64, 158, 255, 0.2);
}
button {
  width: 120px;
  border: none;
  background: #409eff;
  color: white;
  border-radius: 10px;
  cursor: pointer;
  font-size: 16px;
  font-weight: bold;
  transition: 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}
button:hover:not(:disabled) {
  background: #66b1ff;
  transform: scale(1.02);
}
button:disabled {
  background: #a8c8e8;
  cursor: not-allowed;
  transform: none;
}
</style>