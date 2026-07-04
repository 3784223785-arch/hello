import { createRouter, createWebHistory } from 'vue-router'

import Home from '../views/Home.vue'
import Login from '../views/Login.vue'
import Profile from '../views/Profile.vue'
import Search from '../views/Search.vue'
import Course from '../views/Course.vue'
import CourseDetail from '../views/CourseDetail.vue'
import CourseExam from '../views/CourseExam.vue'
import Resource from '../views/Resource.vue'
import ResourceDetail from '../views/ResourceDetail.vue'
import AIChat from '../views/AIChat.vue'

// 管理员端页面
import AdminLayout from '../views/admin/AdminLayout.vue'
import AdminLogin from '../views/admin/AdminLogin.vue'
import AdminDashboard from '../views/admin/AdminDashboard.vue'
import AdminCourse from '../views/admin/AdminCourse.vue'
import AdminUser from '../views/admin/AdminUser.vue'
import AdminResource from '../views/admin/AdminResource.vue'
import AdminExam from '../views/admin/AdminExam.vue'

const routes = [
  { path: '/', component: Home },
  { path: '/login', component: Login },
  { path: '/profile', component: Profile },
  { path: '/search', component: Search },
  { path: '/course', component: Course },
  { path: '/course/:id', component: CourseDetail },
  { path: '/course/:id/exam', component: CourseExam },
  { path: '/resource', component: Resource },
  { path: '/resource/:id', component: ResourceDetail },
  { path: '/aichat', component: AIChat },

  // 管理员登录页
  // 登录页单独放，不经过 AdminLayout
  {
    path: '/admin/login',
    component: AdminLogin
  },

  // 管理员端公共布局
  // 左侧固定菜单栏写在 AdminLayout.vue 里
  // 右侧页面内容通过 children 切换
  {
    path: '/admin',
    component: AdminLayout,
    redirect: '/admin/dashboard',
    children: [
      {path: 'dashboard',component: AdminDashboard},
      {path: 'course',component: AdminCourse},
      {path: 'user',component: AdminUser},
      {path: 'resource',component: AdminResource},
      {path: 'exam',component: AdminExam}
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router