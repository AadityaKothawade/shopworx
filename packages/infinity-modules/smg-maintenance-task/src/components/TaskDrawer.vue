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
        <step-selection />
        <line-selection />
        <subline-selection />
        <machine-selection />
        <status-selection />
      </div>
    </perfect-scrollbar>
  </v-navigation-drawer>
</template>

<script>
import { mapState, mapMutations, mapGetters } from 'vuex';
import DateSelection from './filters/DateSelection.vue';
import MachineSelection from './filters/MachineSelection.vue';
import LineSelection from './filters/LineSelection.vue';
import SublineSelection from './filters/SublineSelection.vue';
import StepSelection from './filters/StepSelection.vue';
import StatusSelection from './filters/StatusSelection.vue';

export default {
  name: 'TaskDrawer',
  components: {
    DateSelection,
    MachineSelection,
    LineSelection,
    SublineSelection,
    StepSelection,
    StatusSelection,
  },
  computed: {
    ...mapState('smgMaintenanceStore', ['drawer']),
    ...mapGetters('smgMaintenanceStore', ['isCalendarView']),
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
    ...mapMutations('smgMaintenanceStore', ['setDrawer']),
  },
};
</script>
