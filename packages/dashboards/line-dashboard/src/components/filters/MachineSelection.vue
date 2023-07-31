<template>
  <v-select
    dense
    outlined
    item-value="machinename"
    item-text="machinename"
    :label="label"
    v-model="machine"
    :items="machinesByLine"
    multiple
  >
    <template v-slot:selection="{ item, index }">
      <span v-if="index === 0">
        <span>{{ item }}</span>
      </span>
      <span
        v-if="index === 1"
        class="text-caption"
      >
        (+{{ machine.length - 1 }})
      </span>
    </template>
  </v-select>
</template>

<script>
import {
  mapGetters,
  mapState,
  mapMutations,
} from 'vuex';

export default {
  name: 'MachineSelection',
  props: {
    value: {
      type: String,
    },
    label: {
      type: String,
    },
  },
  data() {
    return {
    };
  },
  computed: {
    ...mapGetters('lineDashboard', ['machinesByLine']),
    ...mapState('lineDashboard', ['selectedMachine']),
    machine: {
      get() {
        return this.selectedMachine;
      },
      set(line) {
        this.setSelectedMachine(line);
      },
    },
  },
  methods: {
    ...mapMutations('lineDashboard', ['setSelectedMachine']),
  },
};
</script>
