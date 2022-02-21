<template>
 <div style="height:100%">
   <portal to="app-header">
      {{ $t('shiftSummary') }}
      <v-btn
        small
        outlined
        class="text-none ml-2"
        @click="drawer = !drawer"
      >
        <v-icon small left>mdi-filter-variant</v-icon>
        Filters
      </v-btn>
    </portal>
    <config-drawer v-model="drawer" />
    <v-data-table
      :headers="headers"
      :items="filteredMachines"
      :loading="fetchingMachines"
      disable-pagination
      hide-default-footer
      fixed-header
    >
  <!-- eslint-disable-next-line -->
    <template #item.machinestatus="{ item }">
      <v-tooltip bottom>
        <template #activator="{ on, attrs }">
          <v-avatar
            size="16"
            v-on="on"
            v-bind="attrs"
            :color="getStatusColor(item.machinestatus)"
          ></v-avatar>
        </template>
        <span>{{ getStatusTooltip(item.machinestatus) }}</span>
      </v-tooltip>
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.partname="{ item }">
      <span v-if="item.production.length">
        {{ item.production[0].partname || '-' }}
      </span>
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.produced="{ item }">
      <span v-if="item.production.length">
        {{ item.production[0].produced || '-' }}
      </span>
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.timeTarget="{ item }">
      <span v-if="item.production.length">
        {{ item.production[0].timeTarget || '-' }}
      </span>
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.avgCycletime="{ item }">
      <span v-if="item.production.length">
        {{ item.production[0].avgCycletime || '-' }}
      </span>
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.stdCycletime="{ item }">
      <span v-if="item.production.length">
        {{ item.production[0].stdCycletime || '-' }}
      </span>
    </template>
    </v-data-table>
 </div>
</template>

<script>
import {
  mapState, mapActions, mapMutations, mapGetters,
} from 'vuex';
import ConfigDrawer from './ConfigDrawer.vue';

export default {
  name: 'MachineDashboard',
  data() {
    return {
      loading: false,
      drawer: false,
      fetchingMachines: false,
      headers: [
        { text: 'Cell', value: 'machinecell', sortable: false },
        { text: 'Operation', value: 'machineoperation', sortable: false },
        { text: 'Machine', value: 'machinename', sortable: false },
        { text: 'Part', value: 'partname', sortable: false },
        { text: 'Produced Qty', value: 'produced', sortable: false },
        { text: 'Target Qty', value: 'timeTarget', sortable: false },
        { text: 'Average Cycle Time (secs)', value: 'avgCycletime', sortable: false },
        { text: 'Standard Cycle Time (secs)', value: 'stdCycletime', sortable: false },
        {
          text: 'Machine Status',
          value: 'machinestatus',
          align: 'center',
        },
        { text: 'Performance (%)', value: 'performance' },
      ],
    };
  },
  components: {
    ConfigDrawer,
  },
  computed: {
    ...mapGetters('userDashboard', ['filteredMachines']),
    ...mapState('webApp', ['config', 'storageLocation']),
    toggleDrawer: {
      get() {
        return this.configDrawer;
      },
      set(val) {
        this.setConfigDrawer(val);
      },
    },
  },
  async created() {
    this.fetchingMachines = true;
    await this.getBusinessTime();
    await this.getMachines();
    this.fetchingMachines = false;
    const config = localStorage.getItem(this.storageLocation.machineDashboard);
    if (config) {
      this.setConfig(JSON.parse(config));
    } else {
      this.resetConfig();
    }
  },
  watch: {
    config: {
      deep: true,
      handler(val) {
        localStorage.setItem(this.storageLocation.machineDashboard, JSON.stringify(val));
      },
    },
  },
  methods: {
    ...mapMutations('webApp', ['setConfig', 'resetConfig']),
    ...mapActions('userDashboard', [
      'getMachines', 'getBusinessTime',
    ]),
    getStatusColor(val) {
      if (val === 'UP') {
        return 'success';
      }
      if (val === 'DOWN') {
        return 'error';
      }
      if (val === 'NOPLAN') {
        return 'info';
      }
      return '';
    },
    getStatusTooltip(val) {
      if (val === 'UP') {
        return 'Operational';
      }
      if (val === 'DOWN') {
        return 'Stopped';
      }
      if (val === 'NOPLAN') {
        return 'Idle';
      }
      return '';
    },
  },
  setQueryParams() {
    const { query } = this.$route;
    let { config } = query;
    if (!config) {
      config = JSON.stringify(this.config);
    }
    const payload = {
      ...query,
      config,
    };
    this.$router.replace({ query: payload }).catch(() => {});
    this.setConfig(JSON.parse(config));
  },
};
</script>
