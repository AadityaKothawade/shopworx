import Vue from 'vue';
import Highcharts from 'highcharts';
import HighchartsVue from 'highcharts-vue';
import heatmap from 'highcharts/modules/heatmap';

Highcharts.theme = {
  chart: {
    backgroundColor: null,
    style: {
      fontFamily: 'Poppins',
    },
  },
  credits: {
    enabled: false,
  },
};

Highcharts.setOptions(Highcharts.theme);
heatmap(Highcharts);
Vue.use(HighchartsVue);
