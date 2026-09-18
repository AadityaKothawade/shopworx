<template>
  <div class="dashboard-card">
    <div class="dashboard-card__header">
      <h6 class="dashboard-card__title">
        <i v-if="icon" :class="[icon, 'mr-2']"></i>
        <slot name="title">
          {{ title }}
        </slot>
      </h6>
    </div>
    <div class="dashboard-card__body">
      <slot />
    </div>
  </div>
</template>

<script>
export default {
  name: 'DashboardCard',
  props: {
    title: {
      type: String,
      default: '',
    },
    icon: {
      type: String,
      default: '',
    },
  },
};
</script>

<style scoped>
.dashboard-card {
  background: var(--bg-card, #ffffff);
  border: 1px solid var(--border-color, rgba(53, 68, 147, 0.18));
  border-radius: 8px;
  box-shadow: 0 2px 10px var(--shadow-color, rgba(0, 0, 0, 0.12));
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.dashboard-card__header {
  background-color: var(--bg-tertiary, #f5f5f5);
  border-bottom: 1px solid var(--border-color, rgba(53, 68, 147, 0.18));
  border-radius: 8px 8px 0 0;
  flex-shrink: 0;
  padding: 6px 12px;
}

.dashboard-card__title {
  color: var(--text-primary, #333333);
  font-size: 0.82rem;
  font-weight: 600;
  line-height: 1.2;
  margin: 0;
}

.dashboard-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  padding: 10px;
}

@media (max-width: 1600px) and (min-width: 1400px) {
  .dashboard-card__header {
    padding: 6px 10px;
  }

  .dashboard-card__body {
    padding: 8px;
  }
}
</style>
