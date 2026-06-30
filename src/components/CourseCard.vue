<template>
  <el-card class="course-card">
    <h3>{{ title }}</h3>
    <p>{{ desc }}</p>
    <div class="info">
      <span>{{ teacher }}</span>
      <span>{{ count }}人学习</span>
    </div>
  </el-card>
</template>

<script setup>
defineProps({
  title: String,
  desc: String,
  teacher: String,
  count: Number
})
</script>

<style scoped>
.course-card {
  width: 260px;
  height: 160px;
  margin-bottom: 20px;
}

.course-card h3 {
  color: #333;
}

.course-card p {
  color: #666;
  font-size: 14px;
}

.info {
  margin-top: 25px;
  display: flex;
  justify-content: space-between;
  color: #999;
  font-size: 13px;
}
</style>