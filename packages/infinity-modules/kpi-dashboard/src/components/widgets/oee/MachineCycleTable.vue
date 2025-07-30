<!-- eslint-disable -->
<template>
  <div class="table-wrapper">
    <div
      :class="[
        'ag-theme-balham',
        isDark ? 'ag-theme-balham-dark' : '',
        'ag-grid-container'
      ]"
    >
      <ag-grid-vue
        style="width: 100%; height: 100%;"
        class="ag-grid"
        :columnDefs="columnDefs"
        :rowData="rowData"
        :defaultColDef="{ resizable: true }"
        :pagination="true"
        :paginationPageSize="8"
        :domLayout="'autoHeight'"
        @grid-ready="onGridReady"
      />
    </div>
  </div>
</template>
<!-- eslint-disable -->
<script>
import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-balham.css';
import 'ag-grid-community/dist/styles/ag-theme-balham-dark.css';
import { AgGridVue } from 'ag-grid-vue';
import { mapState } from 'vuex';

export default {
  name: 'MachineCycleTable',
  components: {
    AgGridVue,
  },
  computed: {
    ...mapState('helper', ['isDark']),
  },
  data() {
    return {
           gridApi: null, // ADD THIS
      columnApi: null, // ADD THIS
      columnDefs: [
        {
          headerName: 'Machine Name',
          field: 'machinename',
          sortable: true,
          filter: true,
          headerClass: 'ag-header-center',
          cellClass: 'ag-cell-center',
          flex: 1
        },
        {
          headerName: 'Cycle Start',
          field: 'start',
          sortable: true,
          filter: true,
          headerClass: 'ag-header-center',
          cellClass: 'ag-cell-center',
           flex: 1
        },
        {
          headerName: 'Cycle End',
          field: 'end',
          sortable: true,
          filter: true,
          headerClass: 'ag-header-center',
          cellClass: 'ag-cell-center',
           flex: 1
        },
        {
          headerName: 'Duration (sec)',
          field: 'duration',
          sortable: true,
          filter: true,
          headerClass: 'ag-header-center',
          cellClass: 'ag-cell-center',
           flex: 1
        },
      ],
      defaultColDef: {
        resizable: true,
      },
      rowData: [
        { machinename: 'IM-1-CLF-1200', start: '10:01:00', end: '10:03:30', duration: 150 },
        { machinename: 'IM-10-HT-530', start: '10:02:00', end: '10:05:00', duration: 180 },
        { machinename: 'IM-11-OMG-350', start: '10:05:00', end: '10:06:00', duration: 60 },
        { machinename: 'IM-12-CLF-285', start: '10:10:00', end: '10:12:45', duration: 165 },
        { machinename: 'IM-13-HT-250', start: '10:13:00', end: '10:15:30', duration: 150 },
        { machinename: 'IM-14-CLF-285', start: '10:16:00', end: '10:17:30', duration: 90 },
        { machinename: 'IM-15-CLF-180', start: '10:18:00', end: '10:20:00', duration: 120 },
        { machinename: 'IM-16-CLF-180', start: '10:21:00', end: '10:23:30', duration: 150 },
        { machinename: 'IM-17-HT-250', start: '10:24:00', end: '10:25:00', duration: 60 },
        { machinename: 'IM-18-HT-250', start: '10:26:00', end: '10:28:30', duration: 150 },
      ],
    };
  },
  methods: {
   onGridReady(params) {
  this.gridApi = params.api;
  this.columnApi = params.columnApi;
},
  },
};
</script>
<!-- eslint-disable -->
<style scoped>
/* Use ::v-deep to override deep AG Grid styles */
::v-deep .ag-header-cell-label {
  justify-content: center !important;
  text-align: center !important;
}
</style>
