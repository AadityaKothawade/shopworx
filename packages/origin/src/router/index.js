import Vue from 'vue';
import VueRouter from 'vue-router';

import NProgress from 'nprogress';
import 'nprogress/nprogress.css';

import PageTracker from '@shopworx/services/api/pagetracker.service';

import routes from './routes';
import store from '../store';

PageTracker.setAppName('origin');

NProgress.configure({
  showSpinner: false,
  easing: 'ease',
  speed: 400,
});

Vue.use(VueRouter);

const router = new VueRouter({
  routes,
});

router.beforeEach(async (to, from, next) => {
  NProgress.start();
  if (from.name) PageTracker.onRouteLeave();
  if (!store.state.auth.sessionId) {
    store.dispatch('auth/initAuth');
  }
  const isPublic = to.matched.some((record) => record.meta.public);
  const onlyWhenLoggedOut = to.matched.some((record) => record.meta.onlyWhenLoggedOut);
  const loggedIn = store.getters['auth/isLoggedIn'];
  if (!isPublic && !loggedIn) {
    next({
      name: 'login',
      query: { redirect: to.fullPath },
    });
  } else if (loggedIn && onlyWhenLoggedOut) {
    next({ path: '/' });
  } else {
    next();
  }
});

router.afterEach((to) => {
  NProgress.done();
  if (to.name) PageTracker.onRouteEnter(to);
});

export default router;
