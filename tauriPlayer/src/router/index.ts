import { createWebHistory, createRouter } from 'vue-router'
import home from './home/home'


const router = createRouter({
  history: createWebHistory(),
  routes: [
    home,
  ]
})


export default router