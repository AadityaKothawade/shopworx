<template>
  <v-row :style="`padding: calc(${scale} * 0.2rem) calc(${scale} * 0.4rem);`">
    <v-col cols="2" class="px-1" v-for="mac in machineData" :key="mac.machinename">
      <machine-card :machine="mac"/>
    </v-col>
  </v-row>
</template>

<script>
import { mapState } from 'vuex';
import MachineCard from './MachineCard.vue';

export default {
  name: 'MachineDetails',
  components: {
    MachineCard,
  },
  props: {
    scale: {
      type: Number,
      default: 1,
    },
  },
  data() {
    return {};
  },
  computed: {
    ...mapState('assemblyDashboard', ['machineData']),
  },
  watch: {},
  mounted() {},
  methods: {},
};
</script>
<style lang="scss" scoped>
.w-full {
  width: 100%;
}
.h-full {
  height: 100%;
}
</style>
