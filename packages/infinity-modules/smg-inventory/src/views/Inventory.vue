<template>
  <div style="height:100%">
    <portal to="app-header">
      <span>{{ $t('inventoryKeys.title') }}</span>
      <v-btn icon small class="ml-4 mb-1">
        <v-icon
          v-text="'$info'"
        ></v-icon>
      </v-btn>
      <v-tooltip bottom>
        <template #activator="{ on, attrs }">
          <v-btn
            icon
            small
            v-on="on"
            v-bind="attrs"
            class="ml-2 mb-1"
            @click="refreshMaintenanceTasks"
          >
            <v-icon>mdi-refresh</v-icon>
          </v-btn>
        </template>
        {{ $t('inventoryKeys.lastRefreshed') }} <strong>{{ lastRefreshedAt }}</strong>
      </v-tooltip>
    </portal>
    <v-progress-linear
      :indeterminate="true"
      v-if="loading"
    ></v-progress-linear>
    <show-inventory />
  </div>
</template>

<script>
import {
  mapState,
  mapMutations,
  mapGetters,
} from 'vuex';
import ShowInventory from '../components/views/showInventory.vue';

export default {
  name: 'SmgInventory',
  components: {
    ShowInventory,
  },
  computed: {
    ...mapState('sparepartInventoryStore', ['loading', 'lastRefreshedAt']),
    ...mapGetters('sparepartInventoryStore', ['isCalendarView']),
    isMobile() {
      return this.$vuetify.breakpoint.xsOnly;
    },
  },
  created() {
    this.setExtendedHeader(true);
  },
  methods: {
    ...mapMutations('helper', ['setExtendedHeader']),
    // ...mapActions('maintenanceTask', ['fetchTaskList']),
    // refreshMaintenanceTasks() {
    //   this.fetchTaskList();
    // },
    // gotToSettings() {
    //   this.$router.push({ name: 'maintenanceTaskSettings' });
    // },
  },
};
</script>
