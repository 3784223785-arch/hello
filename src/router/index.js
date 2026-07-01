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

  { path: '/aichat', component: AIChat }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router