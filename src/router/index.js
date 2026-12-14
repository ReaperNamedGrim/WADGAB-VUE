import { createRouter, createWebHashHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import LoginView from '../views/LoginView.vue';
import SignupView from '../views/SignupView.vue';
import AddPostView from '../views/AddPostView.vue';
import APostView from '@/views/APostView.vue';
import auth from '@/auth'

export const requireLogin = async () => { return (await auth.authenticated() ? true : '/login') }
export const requireUnauth = async () => { return (await auth.authenticated() ? '/' : true) }

const routes = [
    {path: '/', name: 'home', component: HomeView, beforeEnter: requireLogin},
    {path: '/login', name: 'login', component: LoginView, beforeEnter: requireUnauth},
    {path: '/signup', name: 'signup', component: SignupView, beforeEnter: requireUnauth},
    {path: '/add-post', name: 'add-post', component: AddPostView, beforeEnter: requireLogin},
    {path: "/posts/:id",name: "a-post",component: APostView,beforeEnter: requireLogin,},
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router