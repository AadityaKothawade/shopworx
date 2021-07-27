import Vue from 'vue';
import OasHome from '@shopworx/oas-home';
import store from './store';
import router from './router';
import i18n from './i18n';

Vue.use(OasHome, {
  router,
  store,
  i18n,
});
