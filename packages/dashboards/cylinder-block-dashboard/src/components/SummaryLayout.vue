<template>
  <div class='dashboard'>
    <h1>{{ displayType }}</h1>
     <!-- ✅ Notification Banner -->
    <!-- ✅ End Notification Banner -->
    <div class="grid-container">
      <div class="first-row">
        <CylinderChartMinMax :theme="selectedTheme" class="chart-20" />
        <CylinderChart :theme="selectedTheme" class="chart-80" />
      </div>
      <div class="second-row">
        <CylinderChartSplit :theme="selectedTheme" class="chart-full" />
      </div>
    </div>
    <div class="banner-wrapper" v-if="doubledNotifications.length">
      <div class="banner" :style="{ animationDuration }">
        <span
          v-for="(msg, idx) in doubledNotifications"
          :key="idx"
          class="banner-item"
          :style="msg.style || { backgroundColor: 'yellow', color: '#000' }"
        >
          {{ msg }}
        </span>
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
      'notifications',
    ]),
    ...mapState('helper', ['isFullscreen', 'isTV']),
    ...mapGetters('cylinderblockdashboard', ['getJPHData']),
    displayType() {
      if (this.selectedView === 'hour') {
        return this.displayHour ? `${this.displayHour}` : '';
      }
      return this.currentShift ? `${this.currentShift}` : '';
    },

    doubledNotifications() {
      console.log('========= notifications ====123=====', this.notifications);
      return this.notifications && this.notifications.length
        ? [...this.notifications, ...this.notifications]
        : [];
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
      animationDuration: '50s', // ✅ Added for banner scroll
    };
  },
  async mounted() {
    await this.fetchDashboardData();
    this.intervalId = setInterval(() => {
      this.fetchDashboardData();
    }, 30000);
    this.setAnimationSpeed(); // ✅ calculate banner speed
  },
  beforeDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  },
  watch: {
    notifications() {
      this.$nextTick(() => {
        const banner = this.$el.querySelector('.banner');
        if (banner) {
          banner.style.animation = 'none'; // stop
          // eslint-disable-next-line
          void banner.offsetWidth; // trigger reflow
          banner.style.animation = ''; // restart
        }
        this.setAnimationSpeed();
      });
    },
  },
  methods: {
    ...mapActions('cylinderblockdashboard', ['fetchDashboardData']),
    setAnimationSpeed() {
      this.$nextTick(() => {
        const banner = this.$el.querySelector('.banner');
        const wrapper = this.$el.querySelector('.banner-wrapper');
        if (banner && wrapper) {
          const bannerWidth = banner.scrollWidth;
          const wrapperWidth = wrapper.clientWidth;

          if (bannerWidth > wrapperWidth) {
            const duration = bannerWidth / 100;
            this.animationDuration = `${Math.max(20, Math.min(duration, 150))}s`;
            // ✅ Pass banner width as CSS variable
            banner.style.setProperty('--scroll-width', `${bannerWidth}px`);
          } else {
            this.animationDuration = '50s';
            banner.style.setProperty('--scroll-width', `${wrapperWidth}px`);
          }
        }
      });
    },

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
/* ✅ Banner styles */
.banner-wrapper {
  overflow: hidden;
  white-space: nowrap;
  background-color: #f2f2f2;
  display: flex;
  align-items: center;
  height: 60px !important;
  margin-bottom: 8px;
}

.banner {
  display: inline-block;
  animation: scroll-left linear infinite;
  animation-duration: var(--duration, 50s);
}

.banner-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 2rem;
  font-size: 2.0rem;
  border-radius: 21px !important;
  margin-right: 10px;
}

@keyframes scroll-left {
  0%   { transform: translateX(0); }
  100% { transform: translateX(calc(-1 * var(--scroll-width))); }
}

</style>
