<template>
  <v-navigation-drawer
    app
    right
    clipped
    width="290"
    v-model="model"
  >
    <perfect-scrollbar style="height: 100%">
      <div class="mt-4 mx-2" >
        <date-selection />
        <machine-selection />
        <shift-selection />
      </div>
    </perfect-scrollbar>
  </v-navigation-drawer>
</template>

<script>
import { mapState, mapMutations } from 'vuex';
import DateSelection from './filters/DateSelection.vue';
import ShiftSelection from './filters/ShiftSelection.vue';
import MachineSelection from './filters/MachineSelection.vue';

export default {
  name: 'ManpowerDrawer',
  components: {
    DateSelection,
    ShiftSelection,
    MachineSelection,
  },
  computed: {
    ...mapState('machineManpower', ['drawer']),
    model: {
      get() {
        return this.drawer;
      },
      set(val) {
        this.setDrawer(val);
      },
    },
  },
  methods: {
    ...mapMutations('machineManpower', ['setDrawer']),
  },
};
</script>
