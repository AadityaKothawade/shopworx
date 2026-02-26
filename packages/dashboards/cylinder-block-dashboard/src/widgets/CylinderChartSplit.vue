<template>
  <CylinderChartBase
    :theme="theme"
    :actual="actualValuessplit"
    :target="targetsValuessplit"
    :machines="machineValuessplit"
  />
</template>

<script>
import { mapState } from 'vuex';
import CylinderChartBase from './CylinderChartBase.vue';

export default {
  components: { CylinderChartBase },
  props: { theme: { type: String, default: 'light' } },
  computed: {
    ...mapState('cylinderblockdashboard', ['targetsValuessplit', 'machineValuessplit', 'actualValuessplit']),
  },
};
</script>
