<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card>
      <v-card-text>
        <v-row>
          <v-col cols="2" md="2" sm="6">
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
                  <v-date-picker v-model="startDate" no-title @input="startDateMenu = false">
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
                  <v-date-picker v-model="endDate" no-title @input="endDateMenu = false">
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
          <v-col cols="10" md="10" sm="12">
              <v-card-title>
                  <v-spacer></v-spacer>
                  <v-btn color="primary" outlined x-small class="mr-2"> {{ $t('import') }}</v-btn>
                  <v-btn color="primary" outlined x-small @click="exportReport(index)">
                    {{ $t('Export') }}</v-btn>
                </v-card-title>
            <v-card-text>
              <v-data-table :items="cellProductionList" :headers="headers"
              :items-per-page="5" fixed-header>
                <!-- eslint-disable-next-line -->
                <template #item.actions="{ item, index }">
                  <v-btn small color="secondary" @click="deleteRow(index)">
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
} from 'vuex';

export default {
  name: 'ocvCellShorting',
  components: {
  },
  data() {
    return {
      productCode: null,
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
    };
  },
  async created() {
    await this.fetchCellSortingList({ startDate: this.endDate.replaceAll('-', ''), endDate: this.startDate.replaceAll('-', '') });
    this.headers = [{
      text: 'Date',
      value: 'date',
      sortable: true,
    }, {
      text: 'Line Name',
      value: 'linename',
      sortable: true,
    }, {
      text: 'Station Name',
      value: 'stationname',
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
    this.cellProductionList = this.cellSortingList;
  },
  computed: {
    ...mapState('ocvCellSorting', ['loading', 'cellSortingList']),
    computedStartDateFormatted() {
      return this.formatDate(this.startDate);
    },
    computedEndDateFormatted() {
      return this.formatDate(this.endDate);
    },
  },
  methods: {
    ...mapActions('ocvCellSorting', ['fetchCellSortingList']),
    async reset() {
      await this.fetchCellSortingList({ startDate: this.startDate.replaceAll('-', ''), endDate: this.endDate.replaceAll('-', '') });
      this.cellProductionList = this.cellSortingList;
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
    // arrayToCSV(objArray) {
    //   const array = typeof objArray !== 'object' ? JSON.parse(objArray) : objArray;
    //   const str = `${Object.keys(array[0]).map((value) => `${value}`).join(',')}` + '\r\n';

    //   return array.reduce((str, next) => {
    //     str += `${Object.values(next).map(value => `${value}`).join(',')}` + '\r\n';
    //     return str;
    //   }, str);
    // },
    exportReport() {
      const cellRecords = [];
      for (let index = 0; index < this.cellProductionList.length; index += 1) {
        const cellRow = this.cellProductionList[index];
        cellRecords.push(
          {
            Date: cellRow.date,
            'Line Name': cellRow.linename,
            'Station Name': cellRow.stationname,
            'Cell Barcode': cellRow.cellbarcode,
            Gear: cellRow.gear,
            'Gear Range': cellRow.gearrange,
            Voltage: cellRow.Voltage,
            Resistance: cellRow.resistance,
            'Judgement Result': cellRow.judgementresult,
          },
        );
      }
      this.exportJSONToCSV(cellRecords);
    },
    exportJSONToCSV(cellRecords) {
      const arr = typeof cellRecords !== 'object' ? JSON.parse(cellRecords) : cellRecords;
      const str = `${Object.keys(arr[0])
        .map((value) => `"${value}"`)
        .join(',')}\r\n`;
      const csvContent = arr.reduce((st, next) => {
        st += `${Object.values(next).map((value) => `'${value}'`).join(',')}\r\n`;
        return st;
      }, str);
      const element = document.createElement('a');
      element.href = `data:text/csv;charset=utf-8,${encodeURI(csvContent)}`;
      element.target = '_blank';
      element.download = 'export.csv';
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
