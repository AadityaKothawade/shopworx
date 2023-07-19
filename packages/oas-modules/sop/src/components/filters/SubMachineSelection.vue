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
      onload: true,
    };
  },
  computed: {
    ...mapGetters('sop', ['submachineList']),
    ...mapState('sop', ['type', 'machine', 'submachine']),
    selectedSubMachine: {
      get() {
        return this.submachine;
      },
      set(submachine) {
        this.setSubMachine(submachine);
      },
    },
  },
  mounted() {
    this.selectedSubMachine = localStorage.getItem('submachine');
  },
  methods: {
    ...mapMutations('sop', ['setSubMachine']),
  },
  watch: {
    machine() {
      if (!this.onload) {
        this.setSubMachine(null);
      }
      this.onload = false;
    },
    selectedSubMachine(val) {
      localStorage.setItem('submachine', val);
    },
  },
  beforeDestroy() {
    this.setSubMachine(null);
  },
};
</script>
