<template>
  <div>
  <v-row class="mb-6" no-gutters>
        <v-col align="right">
          <v-btn
          small
          color="black"
          outlined
          class="text-none ml-2"
          @click="toggleConfigDrawer"
          >
            <v-icon small left>mdi-filter-variant</v-icon>
            Filters
          </v-btn>
        </v-col>
      </v-row>
  <v-navigation-drawer
    app
    right
    width="290"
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
          <performance-filter />
          <v-divider class="mb-4" />
          <status-filter />
        </v-card-text>
      </v-card>
    </perfect-scrollbar>
  </v-navigation-drawer>
  </div>
</template>

<script>
import PerformanceFilter from './filters/PerformanceFilter.vue';
import StatusFilter from './filters/StatusFilter.vue';

export default {
  name: 'ConfigDrawer',
  components: {
    PerformanceFilter,
    StatusFilter,
  },
  data() {
    return {
      drawerInput: false,
    };
  },
  methods: {
    toggleConfigDrawer() {
      this.drawerInput = !this.drawerInput;
    },
  },
};
</script>
