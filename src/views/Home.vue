<template>
  <div>
    <Header />

    <div class="main">
      <div class="top">
        <div class="intro">
          <h2>平台介绍</h2>
          <p>
            SmartEdu 是一个智慧学习平台，提供课程学习、资源推荐、学习数据分析等功能。
          </p>

          <div class="notice">
            <h3>公告栏</h3>
            <p>新增 Vue3 项目实战课程</p>
            <p>小助手功能正在开发中</p>
          </div>
        </div>

        <el-carousel class="banner" height="610px">
          <el-carousel-item v-for="item in banners" :key="item.title">
            <div class="banner-item">
              <img class="banner-img" :src="item.img" :alt="item.title" />
            </div>
          </el-carousel-item>
        </el-carousel>
      </div>

      <h2 class="section-title">热门课程</h2>
      <div class="course-list">
        <CourseCard
          v-for="item in courses"
          :key="item.id"
          :title="item.title"
          :desc="item.desc"
          :teacher="item.teacher"
          :count="item.count"
        />
      </div>

      <h2 class="section-title">推荐资源</h2>
      <div class="resource-list">
        <el-card
          v-for="item in resources"
          :key="item.id"
          class="resource-card"
        >
          {{ item.name }}
        </el-card>
      </div>

      <div class="version-info">
        SmartEdu 1.0
      </div>

      <div class="software-section">
        <div class="software-list">
          <div
            v-for="item in softwares"
            :key="item.name"
            class="software-item"
          >
            <img :src="item.img" :alt="item.name" />
            <p>{{ item.name }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import Header from '../components/Header.vue'
import CourseCard from '../components/CourseCard.vue'

const banners = [
  {
    title: '智慧学习平台',
    img: '/platform.png'
  },
  {
    title: '热门课程推荐',
    img: '/course.png'
  },
  {
    title: '学习资源一站获取',
    img: '/resource.png'
  }
]

const softwares = [
  {
    name: 'Visual Studio Code',
    img: '/vscode.png'
  },
  {
    name: 'Vue3',
    img: '/vue3.svg'
  },
  {
    name: 'Vite',
    img: '/vite.svg'
  },
  {
    name: 'Spring Boot',
    img: '/springboot.svg'
  },
  {
    name: 'MySQL',
    img: '/mysql.svg'
  }
]

const courses = [
  {
    id: 1,
    title: 'Vue3 项目实战',
    desc: '学习前端项目开发流程',
    teacher: '李老师',
    count: 1200
  },
  {
    id: 2,
    title: 'Python 数据分析',
    desc: '掌握数据处理与可视化',
    teacher: '王老师',
    count: 980
  },
  {
    id: 3,
    title: 'Java 基础入门',
    desc: '后端开发基础课程',
    teacher: '张老师',
    count: 1500
  },
  {
    id: 4,
    title: '人工智能导论',
    desc: '了解 AI 基础知识',
    teacher: '陈老师',
    count: 860
  }
]

const resources = [
  {
    id: 1,
    name: 'Vue3 官方学习资料'
  },
  {
    id: 2,
    name: 'SpringBoot 开发文档'
  },
  {
    id: 3,
    name: 'MySQL 数据库教程'
  },
  {
    id: 4,
    name: 'AI 学习路线图'
  }
]
</script>

<style scoped>
.main {
  width: 1200px;
  margin: 30px auto;
}

.top {
  display: flex;
  gap: 30px;
  align-items: stretch;
}

.intro {
  width: 330px;
  padding: 25px;
  border: 1px solid #e5e5e5;
  border-radius: 10px;
}

.intro p {
  line-height: 1.8;
  color: #666;
}

.notice {
  margin-top: 30px;
  padding: 15px;
  background: #f5f9ff;
  border-radius: 8px;
}

.banner {
  flex: 1;
  border-radius: 10px;
  overflow: hidden;
}

.banner-item {
  width: 100%;
  height: 610px;
  overflow: hidden;
  background: #fff;
}

.banner-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.section-title {
  margin-top: 40px;
  margin-bottom: 20px;
}

.course-list,
.resource-list {
  display: flex;
  gap: 25px;
  flex-wrap: wrap;
}

.resource-card {
  width: 260px;
  height: 80px;
  display: flex;
  align-items: center;
}

.version-info {
  margin-top: 45px;
  text-align: center;
  color: #409eff;
  font-size: 32px;
  font-weight: bold;
}

.software-section {
  width: 100%;
  margin-top: 30px;
  padding: 35px 0;
  background: white;
  color: #409eff;
  text-align: center;
  box-sizing: border-box;
}

.software-list {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  gap: 70px;
  flex-wrap: wrap;
}

.software-item {
  width: 130px;
  text-align: center;
}

.software-item img {
  width: 90px;
  height: 90px;
  object-fit: contain;
  display: block;
  margin: 0 auto;
}

.software-item p {
  margin-top: 12px;
  font-size: 18px;
}
</style>