<template>
  <div class="right-bottom">
    <div class="sub-tittle px-2 d-flex justify-space-between">
      <span>{{'Fault'}}</span>
      <div>
        <i class="running"></i>
        <span>Count</span>
        <i class="alarm"></i>
        <span>Time(mins)</span>
      </div>
    </div>
    <v-row no-gutters>
      <v-col cols="4" class="charts-container">
        <v-charts :chartsData="chartsData1"/>
      </v-col>
      <v-col cols="4" class="charts-container">
        <v-charts :chartsData="chartsData2"/>
      </v-col>
      <v-col cols="4" class="charts-container">
        <v-charts :chartsData="chartsData3"/>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { mapState } from 'vuex';
import VCharts from './VCharts.vue';

const chartsData = {
  chart: {
    height: '50%',
  },
  xData: {
    categories: [],
    labels: {
      rotation: -35,
    },
  },
  series: [{
    name: '',
    data: [],
  }],
  yAxis: {
  },
};
export default {
  name: 'RightBottom',
  data() {
    return {
      chartsData: {
        ...chartsData,
      },
      chartsData1: {
        ...chartsData,
        title: {
          style: {
            color: '#fff',
            fontSize: 12,
          },
          text: '7 Days',
        },
        xData: {
          categories: [],
          labels: {
            step: 1,
            rotation: -35,
          },
        },
      },
      chartsData2: {
        ...chartsData,
        title: {
          style: {
            color: '#fff',
            fontSize: 12,
          },
          text: '30 Days',
        },
        xData: {
          categories: [],
          labels: {
            rotation: -35,
          },
        },
      },
      chartsData3: {
        ...chartsData,
        title: {
          style: {
            color: '#fff',
            fontSize: 12,
          },
          text: '1 Year',
        },
        xData: {
          categories: [],
          labels: {
            step: 1,
            rotation: -35,
          },
        },
      },
    };
  },
  computed: {
    ...mapState('maintenanceDashboard', ['reportData6', 'reportData7']),
  },
  components: {
    VCharts,
  },
  watch: {
    reportData6: {
      handler(reportData6) {
        const reportdata6seven = ([...reportData6])
          .splice(reportData6.length - 7, reportData6.length);
        this.chartsData1.xData.categories = reportdata6seven.map((item) => item.date.substr(5));
        this.chartsData1.series = [{
          name: 'Total Count',
          data: reportdata6seven.map((item) => (item.value ? item.value.totalcount : 0)),
        }, {
          name: 'Total Time',
          type: 'line',
          data: reportdata6seven.map((item) => (item.value ? item.value.totaltime : 0)),
        }];
        this.chartsData2.xData.categories = reportData6.map((item) => item.date.substr(5));
        this.chartsData2.series = [{
          name: 'Total Count',
          data: reportData6.map((item) => (item.value ? item.value.totalcount : 0)),
        }, {
          name: 'Total Time',
          type: 'line',
          data: reportData6.map((item) => (item.value ? item.value.totaltime : 0)),
        }];
      },
      immediate: true,
    },
    reportData7: {
      handler(reportData7) {
        this.chartsData3.xData.categories = reportData7.map((item) => item.month);
        this.chartsData3.series = [{
          name: 'Total Count',
          data: reportData7.map((item) => (item.value ? item.value.totalcount : 0)),
        }, {
          name: 'Total Time',
          type: 'line',
          data: reportData7.map((item) => (item.value ? item.value.totaltime : 0)),
        }];
      },
      immediate: true,
    },
  },
};
</script>
<style lang="scss" scoped>
.right-bottom{
  height: 256px;
  .sub-tittle{
    i{
      display: inline-block;
      width: 20px;
      height: 10px;
      margin: 0 5px;
    }
    >div{
      span{
        font-size: 10px;
      }
    }
  }
}
</style>
