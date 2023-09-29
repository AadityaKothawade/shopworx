<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card>
      <v-card-text>
        <v-row>
          <v-col cols="3" md="2" sm="4">
            <v-row>
              <v-col cols="12">
                <v-menu v-model="startDateMenu" :close-on-content-click="false"
                  transition="scale-transition" offset-y
                  max-width="290px" min-width="290px">
                  <template v-slot:activator="{ on, attrs }">
                    <v-text-field v-model="computedStartDateFormatted" label="Start Date"
                      persistent-hint
                      prepend-icon="mdi-calendar" readonly v-bind="attrs" v-on="on">
                    </v-text-field>
                  </template>
                  <v-date-picker v-model="startDate"
                  no-title @input="startDateMenu = false">
                  </v-date-picker>
                </v-menu>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-menu v-model="endDateMenu" :close-on-content-click="false"
                transition="scale-transition" offset-y
                  max-width="290px" min-width="290px">
                  <template v-slot:activator="{ on, attrs }">
                    <v-text-field v-model="computedEndDateFormatted" label="End Date"
                    persistent-hint
                      prepend-icon="mdi-calendar" readonly v-bind="attrs" v-on="on">
                      </v-text-field>
                  </template>
                  <v-date-picker
                    v-model="endDate"
                    :max="maxdate"
                    :min="startDate"
                    no-title
                    @input="endDateMenu = false"
                  >
                  </v-date-picker>
                </v-menu>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-btn
                  block
                  class="text-none"
                  color="secondary"
                  @click="reset"
                  :disabled="loading"
                >
                  {{ $t('applyFilter') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="10" sm="8">
              <v-card-title>
                  <v-spacer></v-spacer>
                  <v-btn
                    color="primary"
                    outlined
                    x-small
                    class="mr-2"
                    @click="reset()"
                    :disabled="loading"
                  >
                    <v-icon small color="darken-2">mdi mdi-refresh</v-icon>
                  </v-btn>
                  <v-btn
                    color="primary" outlined x-small class="mr-2"
                    @click="handleButtonClick('import_ocv_sort_file_input')"
                    :disabled="loading"
                  >
                    {{ $t('import') }}
                  </v-btn>
                  <input
                    type="file" class="d-none"
                    accept=".csv" ref="import_ocv_sort_file_input"
                    @change="onFileSelected"
                    @click="resetFileUploader"
                  >
                  <v-btn
                    color="primary" outlined x-small class="mr-2"
                    @click="exportReport(true)"
                    :disabled="loading"
                  >
                    {{ $t('export') }}
                  </v-btn>
                  <v-btn color="primary" outlined x-small @click="exportReport(false)">
                    {{ $t('export-sample') }}
                  </v-btn>
                </v-card-title>
            <v-card-text>
              <v-data-table :items="cellProductionList" :headers="headers"
              :items-per-page="5" fixed-header :height=400>
                <!-- eslint-disable-next-line -->
                <template #item.actions="{ item, index }">
                  <v-btn small color="secondary">
                    <v-icon left small>mdi-cancel</v-icon>
                    {{ $t('remove') }}
                  </v-btn>
                </template>
              </v-data-table>
            </v-card-text>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-flex>
</template>

<script>
import {
  mapState,
  mapActions,
  mapMutations,
} from 'vuex';
import Constants from '../constant/ConstantString';

export default {
  name: 'ocvCellShorting',
  components: {
  },
  data() {
    return {
      perpagerecord: 1000,
      linename: null,
      assetid: null,
      endDate: (new Date(Date.now() - (new Date())
        .getTimezoneOffset() * 60000))
        .toISOString().substr(0, 10),
      startDate: (new Date(Date.now() - (new Date())
        .getTimezoneOffset() * 60000))
        .toISOString().substr(0, 10),
      startDateMenu: false,
      endDateMenu: false,
      headers: [],
      cellProductionList: [],
      currentDate: new Date().toISOString().substr(0, 10),
    };
  },
  async created() {
    this.linename = localStorage.getItem('linename');
    this.assetid = localStorage.getItem('selectedAssetId');
    this.machinename = localStorage.getItem('selectedSubAsset');
    await this.fetchCellGear({ machinename: this.machinename });
    await this.reset();
    this.headers = [{
      text: 'Cell Barcode',
      value: 'cellbarcode',
      sortable: true,
      width: '120px',
    }, {
      text: 'Voltage',
      value: 'voltage',
      sortable: true,
      width: '120px',
    }, {
      text: 'Resistance',
      value: 'resistance',
      sortable: true,
      width: '120px',
    }, {
      text: 'NCVoltage',
      value: 'ncvoltage',
      sortable: false,
      width: '120px',
    }, {
      text: 'KValue',
      value: 'kvalue',
      sortable: false,
      width: '120px',
    }, {
      text: 'Gear',
      value: 'gear',
      sortable: true,
      width: '120px',
    }, {
      text: 'Gear Range',
      value: 'gearrange',
      sortable: false,
      width: '120px',
    }, {
      text: 'Judgement Result',
      value: 'judgementresult',
      sortable: false,
      width: '160px',
    }, {
      text: 'GearNgType',
      value: 'gearngtype',
      sortable: false,
      width: '130px',
    }, {
      text: 'DateTime',
      value: 'datetime',
      sortable: true,
      width: '120px',
    }, {
      text: 'Machine Name',
      value: 'machinename',
      sortable: false,
      width: '120px',
    }, {
      text: 'Manual Mode',
      value: 'ismanual',
      sortable: false,
      width: '120px',
    }];
    this.cellProductionList = this.cellSortingList
      .map((cellItem) => ({
        ...cellItem, // Association, same as Object.assign
        date: this.geStrDate(cellItem.date),
      }));
  },
  computed: {
    ...mapState('ocvCellSorting', ['loading', 'cellSortingList', 'cellGear']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator']),
    computedStartDateFormatted() {
      return this.formatDate(this.startDate);
    },
    computedEndDateFormatted() {
      return this.formatDate(this.endDate);
    },
    maxdate() {
      const strdate = new Date(this.startDate);
      strdate.setDate(strdate.getDate() + 7);
      return new Date(strdate).toISOString().substr(0, 10);
    },
  },
  watch: {
    startDate(val) {
      this.endDate = val;
    },
  },
  methods: {
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('ocvCellSorting', ['fetchCellSortingList', 'saveOcvRecordsData', 'fetchCellGear']),
    ...mapMutations('ocvCellSorting', ['setLoading']),

    async reset() {
      this.cellProductionList = [];
      const startDate = this.startDate.replaceAll('-', '');
      const endDate = this.endDate.replaceAll('-', '');
      const queryParam = `?query=machinename=="${this.machinename}"%26%26date>=${startDate}%26%26date<=${endDate}&sortquery=createdTimestamp==1&pagenumber=1&pagesize=${this.perpagerecord}`;
      const response = await this.fetchCellSortingList({ queryParam });
      if (response) {
        this.cellProductionList = response.results.map((cellItem) => ({
          ...cellItem, // Association, same as Object.assign
          date: this.geStrDate(cellItem.date),
        }));
        await this.fetchPaginationRecords(response.totalCount);
        this.setLoading(false);
      }
    },

    async fetchPaginationRecords(totalCount) {
      this.setLoading(true);
      let pages = Math.floor(totalCount / this.perpagerecord);
      const remaining = totalCount % this.perpagerecord;
      if (remaining > 0 && pages > 0) {
        pages += 1;
      }
      pages -= 1;
      const arr = [];
      for (let index = 0; index < pages; index += 1) {
        arr.push({ pagenumber: index + 2, pagesize: this.perpagerecord });
      }
      const startDate = this.startDate.replaceAll('-', '');
      const endDate = this.endDate.replaceAll('-', '');
      await Promise.all(arr.map(async (a) => {
        this.setLoading(true);
        const queryParam = `?query=machinename=="${this.machinename}"%26%26date>=${startDate}%26%26date<=${endDate}&sortquery=createdTimestamp==1&pagenumber=${a.pagenumber}&pagesize=${this.perpagerecord}`;
        const data = await this.fetchCellSortingList({ queryParam });
        const cellProductionList = data.results.map((cellItem) => ({
          ...cellItem, // Association, same as Object.assign
          date: this.geStrDate(cellItem.date),
        }));
        this.cellProductionList.push(...cellProductionList);
      }));
      this.setLoading(false);
    },

    // async reset() {
    //   const startDate = this.startDate.replaceAll('-', '');
    //   const endDate = this.endDate.replaceAll('-', '');
    //   const machinename = this.machinename;
    //   await this.fetchCellSortingList({ machinename, startDate, endDate });
    //   this.cellProductionList = this.cellSortingList
    //     .map((cellItem) => ({
    //       ...cellItem, // Association, same as Object.assign
    //       date: this.geStrDate(cellItem.date),
    //     }));
    // },
    geStrDate(date) {
      const dateStr = JSON.stringify(date);
      return `${dateStr.substring(6, 8)}-${dateStr.substring(4, 6)}-${dateStr.substring(0, 4)}`;
    },
    formatDate(date) {
      if (!date) return null;
      const [year, month, day] = date.split('-');
      return `${year}-${month}-${day}`;
    },
    handleButtonClick(inputRef) {
      const element = this.$refs[inputRef];
      element.click();
    },
    onFileSelected(uploadedFile) {
      const file = uploadedFile.target.files[0];
      const fileName = file.name;
      const fileNameArray = fileName.split('.');
      if (fileNameArray[fileNameArray.length - 1] !== 'csv') {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'ERROR_INVALID_FILEs',
        });
        return;
      }
      const reader = new FileReader();
      reader.readAsText(file);
      reader.onload = (e) => this.convertCSVtoJSON(
        e.target.result,
      );
    },
    resetFileUploader() {
      this.$refs.import_ocv_sort_file_input.value = '';
    },
    convertCSVtoJSON(input) {
      const lines = input.split('\n');
      const header = lines[0].replaceAll('\r', '').split(',');
      const payload = lines.slice(1).map((line) => {
        line = line.replaceAll('\r', '');
        const fields = line.split(',');
        return Object.fromEntries(header.map((h, i) => [h, fields[i]]));
      });
      for (let payloadIndex = 0; payloadIndex < payload.length; payloadIndex += 1) {
        payload[payloadIndex].voltage = +payload[payloadIndex].voltage;
        payload[payloadIndex].resistance = +payload[payloadIndex].resistance;
        const item = payload[0];
        item.assetid = this.assetid;
        item.operatorname = this.selectedOperator.operatorname;
        item.operatorcode = this.selectedOperator.operatorcode;
        item.linename = this.linename;
        item.machinename = this.machinename;
        for (let cellGearIndex = 0; cellGearIndex < this.cellGear.length; cellGearIndex += 1) {
          const cell = this.cellGear[cellGearIndex];
          let { voltage } = item;
          voltage = +voltage;
          if (voltage > cell.minvoltage && voltage <= cell.maxvoltage) {
            item.gear = cell.gear;
            item.judgementresult = Constants.OK;
            item.gearrange = ''.concat(cell.minvoltage.toString(), ' ~ ', cell.maxvoltage.toString());
          }
        }
      }
      this.saveOcvRecordsData({ payload });
    },
    exportReport(isData) {
      const cellRecords = [];
      for (let index = 0; index < this.cellProductionList.length; index += 1) {
        const cellRow = this.cellProductionList[index];
        const cellRecord = {};
        this.headers.forEach((element) => {
          cellRecord[element.text] = '';
          if (cellRow[element.value] !== undefined) {
            cellRecord[element.text] = cellRow[element.value];
          }
        });
        cellRecords.push(cellRecord);
      }
      if (cellRecords.length === 0) {
        const cellRecord = {};
        this.headers.forEach((element) => {
          cellRecord[element.value] = '';
        });
        cellRecords.push(cellRecord);
      }
      this.exportJSONToCSV(cellRecords, isData);
    },
    exportJSONToCSV(cellRecords, isData) {
      const arr = typeof cellRecords !== 'object' ? JSON.parse(cellRecords) : cellRecords;
      const str = `${Object.keys(arr[0])
        .map((value) => `${value}`)
        .join(',')}\r\n`;
      const csvContent = arr.reduce((st, next) => {
        st += `${Object.values(next).map((value) => `${value}`).join(',')}\r\n`;
        return st;
      }, str);
      const csvData = isData ? csvContent : str;
      const element = document.createElement('a');
      element.href = `data:text/csv;charset=utf-8,${encodeURI(csvData)}`;
      element.target = '_blank';
      const date = new Date();
      const fileName = isData ? `ocv-${date.getDate()}-${String(date.getMonth() + 1).padStart(2, '0')}-${new Date().getFullYear()}.csv` : 'ocv-sample.csv';
      element.download = fileName;
      element.click();
    },
  },
};
</script>
