import Vue from 'vue';
import Vuetify from 'vuetify';
import 'vuetify/dist/vuetify.min.css';

Vue.use(Vuetify);

export default new Vuetify({
  theme: {
    dark: true,
    themes: {
      dark: {
        cardbg: '#15191E',
        subtitlecolor: '#A1A3A5',
        titlecolor: '#FFFFFF',
        error: '#ED5353',
        success: '#21C77C',
      },
      light: {
        primary: '#295692',
        secondary: '#21C77C',
        accent: '#01C1E2',
        error: '#FF5252',
        info: '#607D8B',
        success: '#21C77C',
        warning: '#FFC107',
        cardbg: '#FFFFFF',
        subtitlecolor: '#333333',
        titlecolor: '#15191E',
      },
    },
  },
});
