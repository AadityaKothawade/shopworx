<template>
  <v-select
    dense
    outlined
    :label="$t('sopView.sub-machines')"
    v-model="selectedSubMachine"
    :items="submachineList"
    item-text="submachine"
    item-value="submachine"
    prepend-inner-icon="mdi-crosshairs"
    :loading="loading"
  ></v-select>
</template>

<script>
import {
  mapState,
  mapMutations,
  mapGetters,
} from 'vuex';

export default {
  name: 'SubMachineSelection',
  data() {
    return {
      loading: false,
    };
  },
  computed: {
    ...mapGetters('sop', ['submachineList']),
    ...mapState('sop', ['type', 'machine']),
    selectedSubMachine: {
      get() {
        return this.submachine;
      },
      set(submachine) {
        this.setSubMachine(submachine);
      },
    },
  },
  methods: {
    ...mapMutations('sop', ['setSubMachine']),
  },
  watch: {
    type() {
      this.setSubMachine(null);
    },
    machine() {
      this.setSubMachine(null);
    },
  },
  beforeDestroy() {
    this.setSubMachine(null);
  },
};
</script>
