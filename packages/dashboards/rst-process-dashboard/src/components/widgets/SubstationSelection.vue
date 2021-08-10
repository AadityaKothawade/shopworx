<template>
  <div>
    <v-select
      dense
      outlined
      v-model="substation"
      :items="substations"
      label="Select Substation"
      prepend-inner-icon="mdi-select-group"
    ></v-select>
  </div>
</template>

<script>
import { mapMutations, mapState, mapActions } from 'vuex';

export default {
  name: 'SubstationSelection',
  data() {
    return {
    };
  },
  computed: {
    ...mapState('rstProcessDashboard', ['substations', 'selectedSubstation']),
    substation: {
      get() {
        return this.selectedSubstation;
      },
      set(ss) {
        const sseName = ss.split('_')[1];
        this.setSelectedSSESubstation(sseName);
        this.setSelectedSubstation(ss);
        this.getInitialData(ss);
      },
    },
  },
  created() {
  },
  methods: {
    ...mapMutations('rstProcessDashboard', ['setSelectedSubstation', 'setSelectedSSESubstation']),
    ...mapActions('rstProcessDashboard', ['getInitialData']),
  },
};
</script>
