<template>
  <v-row
    no-gutters
    class="rowheight"
    style="margin: 0px -5px 0px; padding: 0px 0px 10px"
  >
    <v-col cols="2" style="padding: 0 5px;" v-for="mac in machineData" :key="mac.machinename">
      <machine-card :machine="mac" :scale="scale"/>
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
.rowheight {
  height: 33.3333333%;
}
.w-full {
  width: 100%;
}
.h-full {
  height: 100%;
}
</style>
