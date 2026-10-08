import { createRouter, createWebHistory } from 'vue-router';
import TournamentView from '../views/TournamentView.vue';
import TeamView from '../views/TeamView.vue';
import AdminLoginView from '../views/admin/AdminLoginView.vue';
import DashboardView from '../views/admin/DashboardView.vue';
import TeamsView from '../views/admin/TeamsView.vue';
import ScheduleView from '../views/admin/ScheduleView.vue';
import StandingsView from '../views/admin/StandingsView.vue';
import LiveMatchView from '../views/admin/LiveMatchView.vue';
import EditMatchResultView from '../views/admin/EditMatchResultView.vue';

import api from '../services/api.js';

const routes = [
  { path: '/', name: 'Tournament', component: TournamentView },
  { path: '/tournament', redirect: '/' },
  { path: '/team/:id', name: 'Team', component: TeamView },
  { path: '/admin/login', name: 'AdminLogin', component: AdminLoginView },
  {
    path: '/admin',
    component: DashboardView,
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/teams',
    component: TeamsView,
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/schedule',
    component: ScheduleView,
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/standings',
    component: StandingsView,
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/matches/:id/live',
    name: 'LiveMatch',
    component: LiveMatchView,
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/matches/:id/edit',
    name: 'EditMatchResult',
    component: EditMatchResultView,
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to, from, next) => {
  if (to.meta.requiresAuth) {
    try {
      const res = await api.get('/admin/check');
      if (res.data.authenticated) {
        next();
      } else {
        next({ name: 'AdminLogin' });
      }
    } catch (e) {
      next({ name: 'AdminLogin' });
    }
  } else {
    next();
  }
});

export default router;