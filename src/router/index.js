import './../asset/style.css'
import { createApp } from "vue"
import { createRouter, createWebHashHistory } from "vue-router"
import App from '../App.vue'
import Main from '../layout/Main.vue'
import Home from '../pages/Home.vue'

const router = createRouter({
    routes: [
        {
            path: '/',
            component: Main,
            children: [
                {
                    path: '/',
                    component: Home
                }
            ]
        }
    ],
    history: createWebHashHistory()
})

createApp(App).use(router).mount('#app')