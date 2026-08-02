import './../asset/style.css'
import { createApp } from "vue"
import { createRouter, createWebHashHistory } from "vue-router"
import App from '../App.vue'
import Main from '../layout/Main.vue'
import Home from '../pages/Home.vue'
import Login from '../pages/Login.vue'
import Register from '../pages/Register.vue'
import Profile from '../pages/Profile.vue'
import Categories from '../pages/Categories.vue'

const router = createRouter({
    routes: [
        {
            path: '/',
            component: Main,
            meta: { requiresAuth: true },
            children: [
                {
                    path: '/',
                    component: Home
                },
                {
                    path: 'profile',
                    component: Profile
                },
                {
                    path: 'categories',
                    component: Categories
                },
                {
                    path: 'transactions',
                    component: () => import('../pages/Transactions.vue')
                },
                {
                    path: 'reports',
                    component: () => import('../pages/Reports.vue')
                },
                {
                    path: 'reports/detail/:periodId',
                    component: () => import('../pages/TransactionDetailByPeriod.vue'),
                    props: true
                },
                {
                    path: 'reports/detail-category/:code',
                    component: () => import('../pages/TransactionDetailByCategory.vue'),
                    props: true
                },
                {
                    path: 'reports/detail-date/:date',
                    component: () => import('../pages/TransactionDetailByDate.vue'),
                    props: true
                },
                {
                    path: 'import-export',
                    component: () => import('../pages/ImportExport.vue')
                }
            ]
        },
        {
            path: '/login',
            name: 'Login',
            component: Login,
            meta: { guestOnly: true }
        },
        {
            path: '/register',
            name: 'Register',
            component: Register,
            meta: { guestOnly: true }
        }
    ],
    history: createWebHashHistory()
})

router.beforeEach((to, from, next) => {
    const isAuthenticated = localStorage.getItem('api_token')

    if (to.meta.requiresAuth && !isAuthenticated) {
        // Jika butuh auth tapi belum login, lempar ke login
        next('/login')
    } else if (to.meta.guestOnly && isAuthenticated) {
        // Jika sudah login tapi coba akses login/register, lempar ke home
        next('/')
    } else {
        next()
    }
})

createApp(App).use(router).mount('#app')