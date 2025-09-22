<template>
  <CylinderChartBase
    :theme="theme"
    :actual="actualValues"
    :target="targetsValues"
    :machines="machineValues"
  />
</template>

<script>
import { mapState } from 'vuex';
import CylinderChartBase from './CylinderChartBase.vue';

export default {
  components: { CylinderChartBase },
  props: { theme: { type: String, default: 'light' } },
  computed: {
    ...mapState('cylinderblockdashboard', ['targetsValues', 'machineValues', 'actualValues']),
  },
};
</script>
