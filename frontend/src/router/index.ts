import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { title: '录制 - Hum2Song' }
    },
    {
      path: '/segments/:segmentId',
      name: 'segment',
      component: () => import('../views/SegmentView.vue'),
      meta: { title: '段落选择 - Hum2Song' }
    },
    {
      path: '/playback',
      name: 'playback',
      component: () => import('../views/PlaybackView.vue'),
      meta: { title: '回放与导出 - Hum2Song' }
    },
    {
      path: '/help',
      name: 'help',
      component: () => import('../views/HelpView.vue'),
      meta: { title: '帮助 - Hum2Song' }
    }
  ]
})

// 动态设置页面标题
router.beforeEach((to, from, next) => {
  document.title = to.meta.title as string || 'Hum2Song'
  next()
})

export default router
