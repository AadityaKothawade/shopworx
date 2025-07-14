<template>
  <div class='dashboard'>
    <h1>{{ displayType }}</h1>
    <div class="grid-container">
      <div class="first-row">
        <CylinderChartMinMax :theme="selectedTheme" class="chart-20" />
        <CylinderChart :theme="selectedTheme" class="chart-80" />
      </div>
      <div class="second-row">
        <CylinderChartSplit :theme="selectedTheme" class="chart-full" />
      </div>
    </div>
  </div>
</template>
<script>
import {
  mapState, mapActions, mapGetters,
} from 'vuex';
import CylinderChart from '../widgets/CylinderChart.vue';
import CylinderChartSplit from '../widgets/CylinderChartSplit.vue';
import CylinderChartMinMax from '../widgets/CylinderChartMinMax.vue';

export default {
  computed: {
    ...mapState('cylinderblockdashboard', [
      'selectedTheme',
      'displayHour',
      'selectedView',
      'currentShift',
    ]),
    ...mapState('helper', ['isFullscreen', 'isTV']),
    ...mapGetters('cylinderblockdashboard', ['getJPHData']),
    displayType() {
      if (this.selectedView === 'hour') {
        return this.displayHour ? `${this.displayHour}` : '';
      }
      return this.currentShift ? `${this.currentShift}` : '';
    },
  },
  components: {
    CylinderChart,
    CylinderChartSplit,
    CylinderChartMinMax,
  },
  data() {
    return {
      isFetching: false,
      intervalId: null,
    };
  },
  async mounted() {
    await this.fetchDashboardData();
    this.intervalId = setInterval(() => {
      this.fetchDashboardData();
    }, 30000);
  },
  beforeDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  },
  watch: {
  },
  methods: {
    ...mapActions('cylinderblockdashboard', ['fetchDashboardData']),
  },
};
</script>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  /* overflow: hidden; */
}
.grid-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
  width: 100%;
  height: 100%;
}

.first-row {
  display: grid;
  grid-template-columns: 20% 80%;
  height: 50%;
  gap: 10px;
  width: 100%;
}

.second-row {
  display: grid;
  width: 100%;
  height: 51%;
}
.chart-80 {
  width: 100%;
}

.chart-20 {
  width: 100%;
}

.chart-full {
  width: 100%;
}

h1 {
  font-size: 2.5vw;
  font-weight: bold;
}

.chart {
  height: 100%;
  max-height: 30vh;
  width: 100%;
}

.chart-title {
  font-size: 2vw; /* Titles on widgets */
}

.axis-labels, .legend-text {
  font-size: 1.5vw; /* Axis labels and legend */
}

.data-labels {
  font-size: 2vw; /* Numbers inside charts */
}
.dark-theme {
  background-color: #0a1931;
  color: white;
}
.light-theme {
  background-color: #ffffff;
  color: black;
}
/* 📱 Mobile adjustments */
@media (max-width: 768px) {
  .first-row {
    flex-direction: column;
  }

  .chart-20,
  .chart-80,
  .chart-full {
    flex: 1 1 100%;
    width: 100%;
    min-width: unset;
  }

  .dashboard h1 {
    font-size: 5vw;
    text-align: center;
  }
}
</style>
