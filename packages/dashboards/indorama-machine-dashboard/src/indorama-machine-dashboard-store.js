import auth from './store/modules/auth';
import dashboard from './store/modules/dashboard';
import machine from './store/modules/machine';

export default {
  namespaced: true,
  modules: {
    auth,
    dashboard,
    machine,
  },
};
