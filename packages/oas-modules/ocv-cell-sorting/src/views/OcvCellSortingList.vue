<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card>
      <v-card-text>
        <v-row>
          <v-col cols="6" md="2" sm="6">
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
                      s</v-text-field>
                  </template>
                  <v-date-picker v-model="endDate"
                  :max="currentDate" no-title @input="endDateMenu = false">
                  </v-date-picker>
                </v-menu>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-btn block class="text-none" color="secondary" @click="reset">
                  {{ $t('applyFilter') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="10" sm="12">
              <v-card-title>
                  <v-spacer></v-spacer>
                  <v-btn color="primary" outlined x-small class="mr-2"
                  @click="reset()">
                  <v-icon small color="darken-2">mdi mdi-refresh</v-icon></v-btn>
                  <v-btn color="primary" outlined x-small class="mr-2"
                  @click="handleButtonClick('import_ocv_sort_file_input')">
                  {{ $t('import') }}</v-btn>
                  <input type="file" class="d-none" accept=".csv" ref="import_ocv_sort_file_input"
                  @change="onFileSelected" @click="resetFileUploader">
                  <v-btn color="primary" outlined x-small class="mr-2"
                  @click="exportReport(true)">
                    {{ $t('export') }}</v-btn>
                  <v-btn color="primary" outlined x-small @click="exportReport(false)">
                    {{ $t('export-sample') }}</v-btn>
                </v-card-title>
            <v-card-text>
              <v-data-table :items="cellProductionList" :headers="headers"
              :items-per-page="5" fixed-header>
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
      productCode: null,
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
      headers: [
      ],
      cellProductionList: [],
      currentDate: new Date().toISOString().substr(0, 10),
    };
  },
  async created() {
    this.linename = localStorage.getItem('linename');
    this.assetid = localStorage.getItem('selectedAssetId');
    this.machinename = localStorage.getItem('selectedSubAsset');
    await this.fetchCellGear(this.linename);
    await this.fetchCellSortingList({ machinename: this.machinename, startDate: this.endDate.replaceAll('-', ''), endDate: this.startDate.replaceAll('-', '') });
    this.headers = [{
      text: 'Date',
      value: 'date',
      sortable: true,
    }, {
      text: 'DateTime',
      value: 'datetime',
      sortable: true,
    }, {
      text: 'Machine Name',
      value: 'machinename',
      sortable: true,
    }, {
      text: 'Cell Barcode',
      value: 'cellbarcode',
      sortable: true,
    }, {
      text: 'Gear',
      value: 'gear',
      sortable: true,
    }, {
      text: 'Gear Range',
      value: 'gearrange',
      sortable: true,
    }, {
      text: 'Voltage',
      value: 'voltage',
      sortable: true,
    }, {
      text: 'Resistance',
      value: 'resistance',
      sortable: true,
    }, {
      text: 'Judgement Result',
      value: 'judgementresult',
      sortable: true,
    }];
    this.cellProductionList = this.cellSortingList
      .map((cellItem) => ({
        ...cellItem, // Association, same as Object.assign
        date: this.geStrDate(cellItem.date),
      }));
  },
  computed: {
    ...mapState('ocvCellSorting', ['loading', 'cellSortingList', 'cellGear']),
    computedStartDateFormatted() {
      return this.formatDate(this.startDate);
    },
    computedEndDateFormatted() {
      return this.formatDate(this.endDate);
    },
  },
  methods: {
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('ocvCellSorting', ['fetchCellSortingList', 'saveOcvRecordsData', 'fetchCellGear']),
    async reset() {
      await this.fetchCellSortingList({ machinename: this.machinename, startDate: this.startDate.replaceAll('-', ''), endDate: this.endDate.replaceAll('-', '') });
      // this.cellProductionList = this.cellSortingList;
      this.cellProductionList = this.cellSortingList
        .map((cellItem) => ({
          ...cellItem, // Association, same as Object.assign
          date: this.geStrDate(cellItem.date),
        }));
    },
    geStrDate(date) {
      const dateStr = JSON.stringify(date);
      return `${dateStr.substring(6, 8)}-${dateStr.substring(4, 6)}-${dateStr.substring(0, 4)}`;
    },
    formatDate(date) {
      if (!date) return null;
      const [year, month, day] = date.split('-');
      return `${year}-${month}-${day}`;
    },
    parseDate(date) {
      if (!date) return null;
      const [month, day, year] = date.split('/');
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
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
          cellRecord[element.value] = '';
          if (cellRow[element.value] !== undefined) {
            cellRecord[element.value] = cellRow[element.value];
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

<style scoped>
.checklistHeader {
  background: green;
  color: #fff;
  width: 100%;
  font-weight: bold;
}

.inputClass {
  height: 45px;
  margin: 0px;
}
</style>
