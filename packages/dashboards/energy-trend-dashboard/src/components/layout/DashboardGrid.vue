<template>
  <div
    class="dashboard-responsive-grid"
    :class="{ 'dashboard-responsive-grid--full-height': fullHeight }"
    :style="gridStyle"
  >
    <slot />
  </div>
</template>

<script>
export default {
  name: 'DashboardGrid',
  props: {
    columns: {
      type: String,
      default: 'repeat(12, minmax(0, 1fr))',
    },
    tabletColumns: {
      type: String,
      default: '',
    },
    mobileColumns: {
      type: String,
      default: '',
    },
    gap: {
      type: String,
      default: '12px',
    },
    tabletGap: {
      type: String,
      default: '',
    },
    mobileGap: {
      type: String,
      default: '',
    },
    fullHeight: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    gridStyle() {
      return {
        '--dashboard-grid-columns': this.columns,
        '--dashboard-grid-tablet-columns': this.tabletColumns || this.columns,
        '--dashboard-grid-mobile-columns': this.mobileColumns
          || this.tabletColumns
          || this.columns,
        '--dashboard-grid-gap': this.gap,
        '--dashboard-grid-tablet-gap': this.tabletGap || this.gap,
        '--dashboard-grid-mobile-gap': this.mobileGap || this.tabletGap || this.gap,
      };
    },
  },
};
</script>

<style scoped>
.dashboard-responsive-grid {
  display: grid;
  grid-template-columns: var(--dashboard-grid-columns);
  gap: var(--dashboard-grid-gap);
  min-width: 0;
}

.dashboard-responsive-grid--full-height {
  height: 100%;
  min-height: 0;
}

@media (max-width: 992px) {
  .dashboard-responsive-grid {
    grid-template-columns: var(--dashboard-grid-tablet-columns);
    gap: var(--dashboard-grid-tablet-gap);
  }
}

@media (max-width: 768px) {
  .dashboard-responsive-grid {
    grid-template-columns: var(--dashboard-grid-mobile-columns);
    gap: var(--dashboard-grid-mobile-gap);
  }
}
</style>
