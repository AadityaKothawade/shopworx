<template>
  <v-container>
    <v-row>
      <v-col cols="3">
        <v-row>
          <v-col>
            {{ $t('parameters') }}
          </v-col>
          <v-col>
            <v-btn small color="primary" class="text-none"
            :disabled="!selectedParameters.length"
            @click="getProcessData">
            {{ $t('getData') }}
            </v-btn>
          </v-col>
        </v-row>
        <v-text-field
          label="Search"
          dense
          single-line
          v-model="search"
          autocomplete="off"
          clearable
          prepend-inner-icon="mdi-magnify"
          :disabled="!filteredParameters.length"
        ></v-text-field>
        <perfect-scrollbar style="height: calc(100vh - 380px)">
          <v-checkbox
            v-if="filteredParameters.length"
            hide-details
            class="ma-0 pb-0"
            v-model="selectAllParameters"
            :label="$t('selectAll')"
          ></v-checkbox>
          <v-divider v-if="filteredParameters.length"></v-divider>
          <v-checkbox
            hide-details
            class="ma-0 pa-0"
            :key="parameter.name"
            v-model="selectedParameters"
            :label="parameter.description"
            :value="parameter.name"
            v-for="parameter in filteredParameters"
          ></v-checkbox>
        </perfect-scrollbar>
      </v-col>
      <v-col>
        <ag-grid-vue
          :sideBar="sideBar"
          :animateRows="true"
          :enableCharts="true"
          :class="`${agGridTheme} mt-2`"
          :columnDefs="columnDefs"
          :rowData="rowData"
          :gridOptions="gridOptions"
          :enableRangeSelection="true"
          :defaultColDef="defaultColDef"
          :localeText="agGridLocaleText"
          :suppressDragLeaveHidesColumns="true"
          style="width: 100%; height: 100%;"
          :pagination="true"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex';
import { AgGridVue } from 'ag-grid-vue';
import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-balham.css';
import 'ag-grid-community/dist/styles/ag-theme-balham-dark.css';

export default {
  name: 'ProcessData',
  components: {
    AgGridVue,
  },
  data() {
    return {
      search: '',
      selectedParameters: [],
      // parameters: [],
      parametersLoading: false,
      selectAllParameters: false,
      columnDefs: [],
      gridOptions: null,
      defaultColDef: null,
      sideBar: null,
      rowData: [],
    };
  },
  beforeMount() {
    this.gridOptions = {};
    this.defaultColDef = {
      filter: false,
      sortable: false,
      resizable: true,
    };
    this.sideBar = {
      toolPanels: [
        {
          id: 'columns',
          labelDefault: 'Columns',
          labelKey: 'columns',
          iconKey: 'columns',
          toolPanel: 'agColumnsToolPanel',
          toolPanelParams: {
            syncLayoutWithGrid: true,
          },
        },
      ],
    };
  },
  mounted() {
    this.gridApi = this.gridOptions.api;
    this.gridColumnApi = this.gridOptions.columnApi;
  },
  computed: {
    ...mapGetters('helper', ['agGridLocaleText', 'agGridTheme']),
    ...mapState('processVisualizer', [
      'parameters',
      'processData',
    ]),
    filteredParameters() {
      if (this.search) {
        return this.parameters
          .filter((param) => param.description
            .trim()
            .toUpperCase()
            .includes(this.search.trim().toUpperCase()))
          .map(({ name, description }) => ({
            name,
            description,
          }));
      }
      return this.parameters
        .map(({ name, description }) => ({
          name,
          description,
        }));
    },
  },
  watch: {
    selectAllParameters(val) {
      if (val) {
        this.selectedParameters = [];
        this.filteredParameters.forEach((param) => {
          this.selectedParameters.push(param.name);
        });
      } else {
        this.selectedParameters = [];
      }
    },
    // columns() {
    //   this.setColumnDefs();
    // },
  },
  methods: {
    ...mapActions('processVisualizer', ['getData']),
    // setColumnDefs() {
    //   this.columnDefs = this.columns.map((c) => ({
    //     headerName: c.description,
    //     field: c.name,
    //     colId: c.name,
    //   }));
    // },
    async getProcessData() {
      const response = await this.getData();
      if (response) {
        const cols = [];
        this.filteredParameters.forEach((param) => {
          if (this.selectedParameters.includes(param.name)) {
            const headers = {
              headerName: param.description,
              field: param.name,
              colId: param.name,
              pinned: null,
              filter: true,
            };
            if (param.name === 'materialserialnumber') {
              headers.pinned = 'left';
            }
            cols.push(headers);
          }
        });
        this.columnDefs = cols;
        this.rowData = response;
      }
    },
  },
};
</script>
