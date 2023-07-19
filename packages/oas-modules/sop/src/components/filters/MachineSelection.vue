<template>
  <v-select
    dense
    outlined
    :label="$t('sopView.machine')"
    v-model="selectedMachine"
    :items="machines"
    :loading="loading"
    prepend-inner-icon="mdi-crosshairs"
    :disabled="!machineList && !machineList.length"
  ></v-select>
</template>

<script>
import {
  mapState,
  mapGetters,
  mapMutations,
  mapActions,
} from 'vuex';

export default {
  name: 'MachineSelection',
  data() {
    return {
      loading: false,
    };
  },
  computed: {
    ...mapState('sop', ['machine', 'type']),
    ...mapGetters('sop', ['machineList', 'machinewiseParts']),
    machines() {
      let machines = [];
      if (this.machineList && this.machineList.length) {
        machines = [...this.machineList];
      }
      return machines;
    },
    selectedMachine: {
      get() {
        return this.machine;
      },
      set(machineVal) {
        this.setMachine(machineVal);
      },
    },
  },
  async mounted() {
    this.getMachines();
  },
  methods: {
    ...mapMutations('sop', ['setMachine']),
    ...mapActions('sop', ['fetchMachines', 'fetchPartMatrix', 'fetchSubMachines']),
    async getMachines() {
      this.loading = true;
      if (this.type === 'machine-wise-parts') {
        await this.fetchPartMatrix();
      }
      if (this.type === 'machines') {
        await this.fetchMachines();
      }
      if (this.type === 'machines-sub-machines') {
        await this.fetchSubMachines();
      }
      this.loading = false;
    },
  },
  watch: {
    type() {
      this.getMachines();
      this.setMachine(null);
    },
  },
  beforeDestroy() {
    this.setMachine(null);
  },
};
</script>
