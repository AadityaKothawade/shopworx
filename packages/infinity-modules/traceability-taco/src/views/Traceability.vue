<template>
  <v-container fluid style="height:100%" id="app-container">
    <portal to="app-header">
      {{ $t('modules.traceabilityTaco') }}
    </portal>
    <div class="d-flex justify-space-between">
      <span class="title">Search</span>
      <span>
        <v-btn
          small
          color="primary"
          class="text-none ml-4"
          @click="exportData"
          :disabled="rowData.length < 1"
        >
          Download
        </v-btn>
        <v-btn
          small
          color="primary"
          class="text-none ml-4"
          @click="fetchReport"
          :disabled="rowData.length < 1"
          :loading="loading"
        >
          Refresh
        </v-btn>
      </span>
    </div>
    <v-row style="height:100%">
      <v-col cols="12" sm="4" lg="3" xl="2">
        <v-form ref="form" v-model="isValid" @submit.prevent="fetchReport">
          <v-text-field
            label="Barcode"
            v-model="barcode"
            outlined
            dense
            :rules="[(v) => !!v || 'Field is required']"
          ></v-text-field>
          <v-btn
            block
            color="primary"
            type="submit"
            :loading="loading"
            :disabled="!isValid || loading"
          >
            Search
          </v-btn>
        </v-form>
      </v-col>
      <v-col cols="12" sm="8" lg="9" xl="10">
        <ag-grid
          ref="grid"
          :rowData="rowData"
          :columnDefs="columnDefs"
          :rowGroupPanelShow="'false'"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { mapActions } from 'vuex';
import AgGrid from '@shopworx/ui-components/grid/AgGrid.vue';

export default {
  name: 'Traceablity',
  components: {
    AgGrid,
    // FilterSidebar,
  },
  data() {
    return {
      loading: false,
      rowData: [],
      columnDefs: [{
        headerName: 'searchedbarcode',
        field: 'searchedbarcode',
        colId: 'searchedbarcode',
      }, {
        headerName: 'machinename',
        field: 'machinename',
        colId: 'machinename',
      }, {
        headerName: 'batterypackbarcode',
        field: 'batterypackbarcode',
        colId: 'batterypackbarcode',
      }, {
        headerName: 'barcode',
        field: 'barcode',
        colId: 'barcode',
      }, {
        headerName: 'packbarcode',
        field: 'packbarcode',
        colId: 'packbarcode',
      }, {
        headerName: 'modulebarcode',
        field: 'modulebarcode',
        colId: 'modulebarcode',
      }, {
        headerName: 'cellbarcode',
        field: 'cellbarcode',
        colId: 'cellbarcode',
      }, {
        headerName: 'gear',
        field: 'gear',
        colId: 'gear',
      }, {
        headerName: 'voltage',
        field: 'voltage',
        colId: 'voltage',
      }, {
        headerName: 'resistance',
        field: 'resistance',
        colId: 'resistance',
      }, {
        headerName: 'gunname',
        field: 'gunname',
        colId: 'gunname',
      }, {
        headerName: 'peaktorque',
        field: 'peaktorque',
        colId: 'peaktorque',
      }, {
        headerName: 'peakangle',
        field: 'peakangle',
        colId: 'peakangle',
      }, {
        headerName: 'nominaltorque',
        field: 'nominaltorque',
        colId: 'nominaltorque',
      }, {
        headerName: 'torquehighlimit',
        field: 'torquehighlimit',
        colId: 'torquehighlimit',
      }, {
        headerName: 'cycleresult',
        field: 'cycleresult',
        colId: 'cycleresult',
      }, {
        headerName: 'torquelowlimit',
        field: 'torquelowlimit',
        colId: 'torquelowlimit',
      }, {
        headerName: 'torquestatus',
        field: 'torquestatus',
        colId: 'torquestatus',
      }, {
        headerName: 'qualityresult',
        field: 'qualityresult',
        colId: 'qualityresult',
      }, {
        headerName: 'parameter',
        field: 'parameter',
        colId: 'parameter',
      }, {
        headerName: 'checklisttype',
        field: 'checklisttype',
        colId: 'checklisttype',
      }, {
        headerName: 'acceptancecriteria',
        field: 'acceptancecriteria',
        colId: 'acceptancecriteria',
      }, {
        headerName: 'value',
        field: 'value',
        colId: 'value',
      }, {
        headerName: 'savestatus',
        field: 'savestatus',
        colId: 'savestatus',
      }],
      barcode: '',
      isValid: false,
      gridApi: null,
    };
  },
  computed: {
    gridOptions() {
      return this.$refs.grid.gridOptions;
    },
  },
  beforeMount() {
    this.gridOptions = {
      stopEditingWhenGridLosesFocus: true,
    };
  },
  mounted() {
    this.gridApi = this.gridOptions.api;
    this.gridApi.sizeColumnsToFit();
  },
  methods: {
    ...mapActions('traceabilityTaco', ['getReport']),
    async fetchReport() {
      this.loading = true;
      const reportName = 'traceability';
      const payload = {
        packbarcodeVal: `{${this.barcode}}`,
      };
      const report = await this.getReport({ payload, reportName });
      console.log('report', report);
      const cellscanning = [];
      const torquedata = [];
      const checklistdata = [];
      const pdicantestparameterresult = [];
      const cantestparameterresult = [];
      const childparts = [];
      if (report.reportData.length) {
        report.reportData[0].cellscanning.forEach((r) => {
          cellscanning.push({ searchedbarcode: this.barcode, ...r });
        });
        report.reportData[0].machinedata.forEach((m) => {
          // torquedata
          if (report.reportData[0].torquedata) {
            const datawithtorque = report.reportData[0].torquedata
              .filter((t) => t.machinename === m.machinename);
            datawithtorque.forEach((d) => {
              torquedata.push({ searchedbarcode: this.barcode, ...d });
            });
          }
          // checklistdata
          if (report.reportData[0].checklistdata) {
            const datawithchecklist = report.reportData[0].checklistdata
              .filter((t) => t.machinename === m.machinename);
            datawithchecklist.forEach((d) => {
              checklistdata.push({ searchedbarcode: this.barcode, ...d });
            });
          }
          // pdicantestparameterresult
          if (report.reportData[0].pdicantestparameterresult) {
            const datawithpdicantestparameter = report.reportData[0].pdicantestparameterresult
              .filter((t) => t.machinename === m.machinename);
            datawithpdicantestparameter.forEach((d) => {
              pdicantestparameterresult.push({ searchedbarcode: this.barcode, ...d });
            });
          }
          // cantestparameterresult
          if (report.reportData[0].cantestparameterresult) {
            const datawithcantestparameter = report.reportData[0].cantestparameterresult
              .filter((t) => t.machinename === m.machinename);
            datawithcantestparameter.forEach((d) => {
              cantestparameterresult.push({ searchedbarcode: this.barcode, ...d });
            });
          }
          // childparts
          if (report.reportData[0].childparts) {
            const datawithchildparts = report.reportData[0].childparts
              .filter((t) => t.machinename === m.machinename);
            datawithchildparts.forEach((d) => {
              childparts.push({ searchedbarcode: this.barcode, ...d });
            });
          }
        });
      }
      this.rowData = [...cellscanning, ...torquedata, ...checklistdata,
        ...pdicantestparameterresult, ...cantestparameterresult,
        ...childparts];
      this.loading = false;
    },
    dateFormat(val) {
      const date = new Date(val);
      const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      const month = new Intl.DateTimeFormat('en', { month: '2-digit' }).format(date);

      return parseInt(`${year}${month}${day}`, 10);
    },
    fetchRecords(e) {
      this.$refs.grid[0].setRowData(e);
    },
    async exportData() {
      const fileName = 'Traceability';
      const params = {
        fileName,
        sheetName: 'Sheet1',
      };
      this.gridApi.exportDataAsExcel(params);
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
