import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'
import { setOnExpired } from './api/client'
import { useSession } from './stores/session'
import './styles/prototype.css'
import './styles/app.css'

const app = createApp(App).use(createPinia()).use(router)
setOnExpired(() => {
  useSession().expire()
  router.push({ name: 'login' })
})
app.mount('#app')
