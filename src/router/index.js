import './../asset/style.css'
import { createApp } from "vue"
import { createRouter, createWebHashHistory } from "vue-router"
import App from '../App.vue'
import Main from '../layout/Main.vue'
import Home from '../pages/Home.vue'
import Login from '../pages/Login.vue'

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
        },
        {
            path: '/login',
            name: 'Login',
            component: Login
        }
    ],
    history: createWebHashHistory()
})

createApp(App).use(router).mount('#app')