<template>
  <v-select
    dense
    outlined
    :label="$t('checklist.machine')"
    v-model="machine"
    :items="machines"
    prepend-inner-icon="mdi-crosshairs"
  ></v-select>
</template>

<script>
import {
  mapGetters,
  mapMutations,
  mapActions,
  mapState,
} from 'vuex';

const FIELD_NAME = 'machinename';

export default {
  name: 'MachineSelection',
  computed: {
    // ...mapGetters('webApp', ['filters']),
    ...mapState('helper', ['selectedSubAsset']),
    ...mapGetters('checklist', ['machineList']),
    isMachineFilterInactive() {
      return !Object
        .keys(this.filters)
        .includes(FIELD_NAME);
    },
    machines() {
      let machines = [];
      if (this.machineList && this.machineList.length) {
        machines = [...this.machineList];
      }
      return machines;
    },
    machine: {
      get() {
        // const machineFilter = this.filters && this.filters[FIELD_NAME];
        // if (machineFilter) {
        //   return machineFilter.value;
        // }
        // return this.machines && this.machines.length && this.machines[0].value;
        return this.selectedSubAsset;
      },
      async set(machineVal) {
        await this.setMachineFilter(machineVal);
        await this.fetchChecklist();
        await this.fetchSavedChecklist();
      },
    },
  },
  created() {
    if (this.machines && this.machines.length) {
      if (this.isMachineFilterInactive) {
        this.setMachineFilter(this.machines[0].value);
      }
    } else {
      this.fetchMachines();
    }
  },
  methods: {
    ...mapMutations('webApp', ['setFilter']),
    ...mapActions('checklist', ['fetchMachines', 'fetchSavedChecklist', 'fetchChecklist']),
    setMachineFilter(val) {
      this.setFilter({
        field: FIELD_NAME,
        value: {
          value: val,
          operation: 'eq',
        },
      });
    },
  },
  watch: {
    machines(val) {
      if (val && val.length) {
        if (this.isMachineFilterInactive) {
          this.setMachineFilter(val[0].value);
        }
      }
    },
  },
};
</script>
