import { createApp } from 'vue'
import { create, NButton, NConfigProvider } from 'naive-ui'
import App from './App.vue'
import './assets/main.css'

const naive = create({
  components: [
    NButton,
    NConfigProvider,
  ],
})

createApp(App)
  .use(naive)
  .mount('#app')