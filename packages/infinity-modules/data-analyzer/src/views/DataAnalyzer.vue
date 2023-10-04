<template>
  <v-container fluid style="height:100%" id="app-container">
    <portal to="app-header">
      {{ $t('modules.dataAnalyzer') }}
    </portal>
    <div class="d-flex justify-space-between">
      <span class="title">Filters</span>
      <span class="title">Refresh</span>
    </div>
    <v-row style="height:100%">
      <v-col cols="12" sm="4" lg="3" xl="2">
        <v-select
          dense
          outlined
          class="mt-1"
          label="Report"
          v-model="selectedReport"
          :items="appreport"
          item-value="value"
          item-text="description"
          :loading="loading"
        ></v-select>
        <v-text-field
          label="Date from"
          dense
          v-model="dateFrom"
          type="date"
          :disabled="fetching"
          outlined
          :rules="dateFromRules"
        ></v-text-field>
        <v-text-field
          label="Date to"
          dense
          v-model="dateTo"
          type="date"
          :disabled="fetching"
          outlined
          :rules="dateToRules"
        ></v-text-field>
        <v-select
          dense
          outlined
          class="mt-1"
          label="Machine"
          v-model="selectedMachine"
          :items="machines"
          item-value="value"
          item-text="description"
          :loading="loading"
        ></v-select>
      </v-col>
      <v-col cols="12" sm="8" lg="9" xl="10">
        <ag-grid
          ref="grid"
          :rowData="rowData"
          :columnDefs="columnDefs"
          :rowGroupPanelShow="false"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { mapActions } from 'vuex';
import AgGrid from '@shopworx/ui-components/grid/AgGrid.vue';

export default {
  name: 'DataAnalyzer',
  components: {
    AgGrid,
  },
  data() {
    return {
      loading: false,
      dateRange: [],
      rowData: [],
      columnDefs: [],
      selectedMachine: '',
      machines: [],
      dateFrom: '',
      selectedReport: '',
      appreport: [{
        value: 'reportname',
        description: 'Report',
      }],
    };
  },
  methods: {
    ...mapActions('dataAnalyzer', [
      'getElements',
    ]),
    fetchRecords(e) {
      this.$refs.grid[0].setRowData(e);
    },
    exportRecords(e) {
      this.dialog = true;
      this.exportPayload = e;
    },
  },
  async created() {
    this.loading = true;
    this.loading = false;
  },
};
</script>

<style>
.v-window__container {
  height: 100%;
}
</style>
