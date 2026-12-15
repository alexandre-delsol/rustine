import { createApp } from 'vue'
import { create, NButton, NConfigProvider } from 'naive-ui'
import App from './App.vue'
import './assets/main.css'
import router from "./router"

const naive = create({
    components: [
        NButton,
        NConfigProvider,
    ],
})

createApp(App)
    .use(naive)
    .use(router)
    .mount("#app")