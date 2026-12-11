import { createRouter, createWebHistory } from 'vue-router'
import { useSession } from './stores/session'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: () => import('./views/LoginView.vue'), meta: { public: true } },
    {
      path: '/',
      component: () => import('./components/AppShell.vue'),
      children: [
        { path: '', name: 'overview', component: () => import('./views/OverviewView.vue') },
        { path: 'projects', name: 'projects', component: () => import('./views/ProjectsView.vue') },
        { path: 'projects/:id/:tab?', name: 'project', component: () => import('./views/ProjectView.vue') },
        { path: 'invoices', name: 'invoices', component: () => import('./views/InvoicesView.vue') },
        { path: 'build', name: 'build', component: () => import('./views/RoadmapView.vue'), props: { feature: 'build' } },
        { path: 'directory', name: 'directory', component: () => import('./views/RoadmapView.vue'), props: { feature: 'directory' } },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  const session = useSession()
  if (!to.meta.public && !session.session) return { name: 'login', query: to.fullPath !== '/' ? { next: to.fullPath } : {} }
  if (to.name === 'login' && session.session) return { name: 'overview' }
})
