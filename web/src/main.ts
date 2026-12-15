
import { createApp } from "vue"
import { create, NButton, NConfigProvider } from "naive-ui"
import { createPinia } from "pinia"
import App from "./App.vue"
import "./assets/main.css"
import router from "./router"
import { useAuthStore } from "./stores/auth.store"

const naive = create({
    components: [
        NButton,
        NConfigProvider,
    ],
})

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(naive)
app.use(router)

const authStore = useAuthStore(pinia)
authStore.initialize()

app.mount("#app")
