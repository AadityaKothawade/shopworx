<template>
  <v-card flat class="transparent" style="height: 100%">
    <v-progress-linear indeterminate v-show="loading"></v-progress-linear>
    <ag-grid-vue
      v-show="!loading"
      :rowData="rowData"
      :class="agGridTheme"
      :statusBar="statusBar"
      rowSelection="multiple"
      :columnDefs="columnDefs"
      :gridOptions="gridOptions"
      :enableRangeSelection="true"
      :defaultColDef="defaultColDef"
      :rowClassRules="rowClassRules"
      :localeText="agGridLocaleText"
      :suppressRowClickSelection="true"
      :suppressDragLeaveHidesColumns="true"
      style="width: 100%; height: 500px"
    />
  </v-card>
</template>

<script>
import { mapState, mapActions, mapGetters } from 'vuex';
// eslint-disable-next-line import/no-unresolved
import { AgGridVue } from 'ag-grid-vue';
// eslint-disable-next-line import/no-unresolved
import 'ag-grid-community/dist/styles/ag-grid.css';
// eslint-disable-next-line import/no-unresolved
import 'ag-grid-community/dist/styles/ag-theme-balham.css';
// eslint-disable-next-line import/no-unresolved
import 'ag-grid-community/dist/styles/ag-theme-balham-dark.css';

export default {
  name: 'BomTable',
  inject: ['theme'],
  components: {
    AgGridVue,
  },
  data() {
    return {
      loading: false,
      statusBar: null,
      rowData: null,
      newData: [],
      updateData: [],
      columnDefs: [],
      filteredTags: [],
      isValid: true,
      rowsSelected: false,
      showUpdateBtn: false,
      gridApi: null,
      gridOptions: null,
      gridColumnApi: null,
      defaultColDef: null,
      rowClassRules: null,
    };
  },
  beforeMount() {
    this.gridOptions = {
      stopEditingWhenGridLosesFocus: true,
    };
    this.statusBar = {
      statusPanels: [
        {
          statusPanel: 'agTotalAndFilteredRowCountComponent',
          align: 'left',
        },
        { statusPanel: 'agSelectedRowCountComponent' },
      ],
    };
    this.defaultColDef = {
      filter: true,
      editable: true,
      resizable: true,
      floatingFilter: true,
      checkboxSelection: this.isFirstColumn,
      headerCheckboxSelection: this.isFirstColumn,
      headerCheckboxSelectionFilteredOnly: this.isFirstColumn,
    };
    this.setRowData();
    this.setColumnDefs();
    this.rowClassRules = {
      yellow: 'data.edited',
    };
  },
  watch: {
    records() {
      this.setRowData();
      this.setColumnDefs();
    },
  },
  async created() {
    this.gridOptions = {};
    this.defaultColDef = {
      filter: true,
      editable: true,
      resizable: true,
      checkboxSelection: this.isFirstColumn,
      headerCheckboxSelection: this.isFirstColumn,
      headerCheckboxSelectionFilteredOnly: this.isFirstColumn,
    };
    await this.getBomRecords();
  },
  mounted() {
    this.gridApi = this.gridOptions.api;
    this.gridColumnApi = this.gridOptions.columnApi;
    this.getBomRecords();
    this.gridApi.sizeColumnsToFit();
  },
  computed: {
    ...mapState('bomdisplay', ['records']),
    ...mapGetters('helper', ['agGridLocaleText', 'agGridTheme']),
  },
  methods: {
    ...mapActions('helper', ['getServerTime']),
    ...mapActions('bomdisplay', ['fetchBOMRecords']),
    async getBomRecords() {
      this.loading = true;
      await this.fetchBOMRecords();
      this.loading = false;
    },
    setRowData() {
      this.rowData = this.records;
    },
    setColumnDefs() {
      this.columnDefs = [{
        headerName: this.$t('bomDisplay.sequence'),
        field: 'sequence',
        sortable: true,
      },
      {
        headerName: this.$t('bomDisplay.part'),
        field: 'partname',
        sortable: true,
      },
      {
        headerName: this.$t('bomDisplay.childPartName'),
        field: 'childpartname',
        sortable: true,
      },
      {
        headerName: this.$t('bomDisplay.childPartNumber'),
        field: 'childpartnumber',
        sortable: true,
      },
      {
        headerName: this.$t('bomDisplay.quantity'),
        field: 'quantity',
        sortable: true,
      },
      {
        headerName: this.$t('bomDisplay.unit'),
        field: 'unit',
        sortable: true,
      },
      ];
    },
  },
};
</script>
