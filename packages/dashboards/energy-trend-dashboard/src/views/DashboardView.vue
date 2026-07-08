<template>
  <div>
    <portal to="dashboard-title">
      Energy Trend Dashboard
    </portal>
    <Dashboard />
  </div>
</template>

<script>
import Dashboard from '../components/Dashboard.vue';

export default {
  name: 'DashboardView',
  components: {
    Dashboard,
  },
};
</script>
