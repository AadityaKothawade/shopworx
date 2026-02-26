<template>
  <v-navigation-drawer
    app
    right
    width="290"
    v-if="!isTV && !isFullscreen"
    v-model="drawerInput"
  >
    <v-toolbar flat>
      <v-toolbar-title>
        Configure
      </v-toolbar-title>
      <v-spacer></v-spacer>
      <v-btn icon @click="toggleConfigDrawer">
        <v-icon>mdi-close</v-icon>
      </v-btn>
    </v-toolbar>
    <perfect-scrollbar style="height: calc(100% - 64px)">
      <v-card flat class="transparent">
        <v-card-text>
          <theme />
          <view-type class="mt-4" />
          <v-divider class="mt-4" />
          <availability-filter />
          <performance-filter />
          <quality-filter />
          <oee-filter />
          <status-filter />
          <custom-fields />
          <CellWiseFilter />
        </v-card-text>
      </v-card>
    </perfect-scrollbar>
  </v-navigation-drawer>
</template>

<script>
import { mapState, mapMutations, mapGetters } from 'vuex';
import Theme from './config/Theme.vue';
import ViewType from './config/ViewType.vue';
import AvailabilityFilter from './config/filters/AvailabilityFilter.vue';
import PerformanceFilter from './config/filters/PerformanceFilter.vue';
import QualityFilter from './config/filters/QualityFilter.vue';
import OeeFilter from './config/filters/OeeFilter.vue';
import StatusFilter from './config/filters/StatusFilter.vue';
import CustomFields from './config/CustomFields.vue';
import CellWiseFilter from './config/filters/CellWiseFilter.vue';

export default {
  name: 'ConfigDrawer',
  components: {
    Theme,
    ViewType,
    AvailabilityFilter,
    PerformanceFilter,
    QualityFilter,
    OeeFilter,
    StatusFilter,
    CustomFields,
    CellWiseFilter,
  },
  computed: {
    ...mapState('helper', ['configDrawer', 'isFullscreen']),
    ...mapGetters('helper', ['isTV']),
    drawerInput: {
      get() {
        return this.configDrawer;
      },
      set(val) {
        this.setConfigDrawer(val);
      },
    },
    currentWindow: {
      get() {
        return this.window;
      },
      set(val) {
        this.setWindow(val);
      },
    },
  },
  methods: {
    ...mapMutations('helper', ['setConfigDrawer', 'toggleConfigDrawer']),
  },
};
</script>
