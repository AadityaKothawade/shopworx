<template>
  <div class="right-middle">
    <div class="sub-tittle px-2 d-flex justify-space-between">
      <span>{{'Task Execution Status'}}</span>
      <div>
        <i class="running"></i>
        <span>Complete</span>
        <i class="alarm"></i>
        <span>Incomplete</span>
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
  plotOptions: {
    column: {
      stacking: 'normal',
    },
  },
};
export default {
  name: 'RightMiddle',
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
    ...mapState('maintenanceDashboard', ['reportData3', 'reportData4']),
  },
  components: {
    VCharts,
  },
  watch: {
    reportData3: {
      handler(reportData3) {
        const reportdata3seven = [...reportData3]
          .splice(reportData3.length - 7, reportData3.length);
        this.chartsData1.xData.categories = reportdata3seven.map((item) => item.plandate.substr(5));
        this.chartsData1.series = [{
          name: 'Complete',
          data: reportdata3seven.map((item) => (item.value ? item.value.complete : 0)),
        }, {
          name: 'Incomplete',
          data: reportdata3seven.map((item) => (item.value ? item.value.incomplete : 0)),
        }];
        this.chartsData2.xData.categories = reportData3.map((item) => item.plandate.substr(5));
        this.chartsData2.series = [{
          name: 'Complete',
          data: reportData3.map((item) => (item.value ? item.value.complete : 0)),
        }, {
          name: 'Incomplete',
          data: reportData3.map((item) => (item.value ? item.value.incomplete : 0)),
        }];
      },
      immediate: true,
    },
    reportData4: {
      handler(reportData4) {
        this.chartsData3.xData.categories = reportData4.map((item) => item.month);
        this.chartsData3.series = [{
          name: 'Complete',
          data: reportData4.map((item) => (item.value ? item.value.complete : 0)),
        }, {
          name: 'Incomplete',
          data: reportData4.map((item) => (item.value ? item.value.incomplete : 0)),
        }];
      },
      immediate: true,
    },
  },
};
</script>
<style lang="scss" scoped>
.right-middle{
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
