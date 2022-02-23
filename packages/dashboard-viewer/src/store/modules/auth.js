import ApiService from '@shopworx/services/api/api.service';
import AuthService from '@shopworx/services/api/auth.service';
import IdapService from '@shopworx/services/api/idap.service';
import SessionService from '@shopworx/services/util/session.service';
import { set } from '@shopworx/services/util/store.helper';
import router from '../../router';

export default ({
  state: {
    loginType: 'INFINITY',
    sessionId: null,
  },
  mutations: {
    setSessionId: set('sessionId'),
  },
  actions: {
    initAuth: async ({ state, commit, dispatch }, to = {}) => {
      const { loginType } = state;
      const sessionId = SessionService.getSession();
      commit('setSessionId', sessionId);
      ApiService.setLoginTypeHeader(loginType);
      ApiService.setSessionHeader(sessionId);
      /** IDAP login integration start */
      const src = to?.query?.src_url;
      if (typeof src === 'string' && src.toLowerCase() === 'idap') {
        const token = SessionService.getIdapToken();
        try {
          const { data } = await IdapService.isLoggedIn(token);
          if (data && data.email) {
            const payload = { identifier: data.email, password: data.email };
            const success = await dispatch('authenticate', payload);
            if (success) {
              console.log(to);
              router.replace({
                name: to.name,
              });
              return true;
            }
          }
          router.replace({
            name: 'login',
            query: { redirect: to.fullPath },
          });
        } catch (e) {
          router.replace({
            name: 'login',
            query: { redirect: to.fullPath },
          });
        }
      }
      return false;
      /** IDAP login integration end */
    },

    authenticate: async ({ state, commit, dispatch }, payload) => {
      try {
        const { loginType } = state;
        ApiService.setLoginTypeHeader(loginType);
        const { data } = await AuthService.authenticate(payload);
        if (data && data.sessionId) {
          commit('setSessionId', data.sessionId);
          SessionService.setSession(data.sessionId);
          ApiService.setSessionHeader(data.sessionId);
          const success = await dispatch('user/getMe', null, { root: true });
          if (success) {
            return true;
          }
          commit('setSessionId', null);
          SessionService.removeSession();
          ApiService.removeHeader();
        } else if (data && data.errors) {
          commit('helper/setAlert', {
            show: true,
            type: 'error',
            message: data.errors.errorCode,
          }, {
            root: true,
          });
        }
      } catch (e) {
        return false;
      }
      return false;
    },

    logoutUser: async ({ commit }) => {
      try {
        const { data } = await AuthService.logout();
        if (data && data.results) {
          SessionService.removeSession();
          commit('setSessionId', null);
          commit('user/setMe', null, { root: true });
          commit('user/setMySolutions', [], { root: true });
        } else if (data && data.errors) {
          commit('helper/setAlert', {
            show: true,
            type: 'error',
            message: data.errors.errorCode,
          }, {
            root: true,
          });
          return false;
        }
      } catch (e) {
        return false;
      }
      return true;
    },
  },
  getters: {
    isLoggedIn: ({ sessionId }) => !!sessionId,
  },
});
