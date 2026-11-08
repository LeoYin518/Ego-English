import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

import '@/assets/base.css'

import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

import piniaPersistPlugin from 'pinia-plugin-persistedstate'
const pinia = createPinia()
pinia.use(piniaPersistPlugin)

import directives from "@/directives/focus.ts"

const app = createApp(App)

app.use(router)
app.use(ElementPlus, { locale: zhCn })
app.use(pinia)
app.use(directives)

app.mount('#app')
