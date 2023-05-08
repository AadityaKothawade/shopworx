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
        <!-- <calendar-date-selection v-if="isCalendarView" /> -->
        <date-selection />
        <!-- <line-selection /> -->
        <!-- <part-selection /> -->
        <status-selection />
        <!-- <group-selection v-if="!isCalendarView" /> -->
        <!-- <star-selection /> -->
        <!-- <trial-selection /> -->
      </div>
    </perfect-scrollbar>
  </v-navigation-drawer>
</template>

<script>
import { mapState, mapMutations } from 'vuex';
// import CalendarDateSelection from './filters/CalendarDateSelection.vue';
import DateSelection from './filters/DateSelection.vue';
// import LineSelection from './filters/LineSelection.vue';
// import PartSelection from './filters/PartSelection.vue';
import StatusSelection from './filters/StatusSelection.vue';
// import GroupSelection from './filters/GroupSelection.vue';
// import StarSelection from './filters/StarSelection.vue';
// import TrialSelection from './filters/TrialSelection.vue';

export default {
  name: 'AlertDrawer',
  components: {
    // CalendarDateSelection,
    DateSelection,
    // LineSelection,
    // PartSelection,
    StatusSelection,
    // GroupSelection,
    // StarSelection,
    // TrialSelection,
  },
  computed: {
    ...mapState('alerts', ['drawer']),
    // ...mapGetters('alerts', ['isCalendarView']),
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
    ...mapMutations('alerts', ['setDrawer']),
  },
};
</script>
