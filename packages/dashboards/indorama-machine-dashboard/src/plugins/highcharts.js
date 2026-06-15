import Vue from 'vue';
import Highcharts from 'highcharts';
import HighchartsVue from 'highcharts-vue';
import solidGauge from 'highcharts/modules/solid-gauge';

Vue.use(HighchartsVue);
solidGauge(Highcharts);
