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
                  <v-date-picker v-model="endDate"
                  :max="currentDate" no-title @input="endDateMenu = false">
                  </v-date-picker>
                </v-menu>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-autocomplete
                  label="Line Name"
                  v-model="selectedLine"
                  item-text="linename"
                  item-value="linename"
                  :items="lineList"
                  multiple
                ></v-autocomplete>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-btn block class="text-none" color="secondary" @click="fetchData">
                  {{ $t('applyFilter') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="10" sm="8">
            <v-text-field
              v-model="search"
              append-icon="mdi-magnify"
              label="Search by serial number"
              single-line
            ></v-text-field>
            <v-data-table
              :items="batterypackdata"
              :headers="headers"
              :items-per-page="5"
              :search="search"
              fixed-header
            >
              <!-- eslint-disable-next-line -->
              <template #item.etchingsend="{ item }">
                {{ item.etchingsend ? 'Done' : 'Pending' }}
              </template>
              <!-- eslint-disable-next-line -->
              <template #item.actions="{ item }">
                <v-btn
                  small
                  :color="item.etchingsend ? 'secondary' : 'primary'"
                  @click="sendtoetching(item)"
                  :disabled="loading"
                >
                  {{ $t('sendtoetching') }}
                </v-btn>
              </template>
            </v-data-table>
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

export default {
  name: 'EtchingMachine',
  components: {
  },
  data() {
    return {
      search: '',
      lineList: [],
      selectedLine: [],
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
      headers: [{
        text: 'Line Name',
        value: 'linename',
        sortable: true,
        filterable: false,
      }, {
        text: 'Date',
        value: 'date',
        sortable: true,
        filterable: false,
      }, {
        text: 'Serial No.',
        value: 'batterypackbarcode',
        sortable: true,
      }, {
        text: 'Type',
        value: 'moduledescription',
        sortable: true,
        filterable: false,
      }, {
        text: 'Pack No',
        value: 'packbarcode',
        sortable: true,
        filterable: false,
      }, {
        text: 'Etching Send',
        value: 'etchingsend',
        sortable: true,
        filterable: false,
      }, {
        text: 'Action',
        value: 'actions',
        sortable: true,
        filterable: false,
      }],
      batterypackdata: [],
      currentDate: new Date().toISOString().substr(0, 10),
    };
  },
  async created() {
    this.linename = localStorage.getItem('linename');
    this.assetid = localStorage.getItem('selectedAssetId');
    this.machinename = localStorage.getItem('selectedSubAsset');
    this.selectedLine = JSON.parse(localStorage.getItem('selectedLines')) || [];
    await this.fetchUniqueLines();
    this.fetchBarcodeInterval = setInterval(() => {
      this.fetchData();
    }, 30 * 1000);
    this.fetchData();
  },
  beforeDestroy() {
    if (this.fetchBarcodeInterval) {
      clearInterval(this.fetchBarcodeInterval);
    }
  },
  computed: {
    ...mapState('etchingMachine', ['loading']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator']),
    computedStartDateFormatted() {
      return this.formatDate(this.startDate);
    },
    computedEndDateFormatted() {
      return this.formatDate(this.endDate);
    },
  },
  methods: {
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('etchingMachine', ['fetchBatteryPackBarcodeData', 'sendToEtching', 'updateBatteryPackBarcode',
      'fetchLines']),
    async fetchData() {
      const startDate = this.startDate.replaceAll('-', '');
      const endDate = this.endDate.replaceAll('-', '');
      let query = '';
      if (this.selectedLine.length) {
        localStorage.setItem('selectedLines', JSON.stringify(this.selectedLine));
        let linequery = '';
        for (let i = 0; i < this.selectedLine.length; i += 1) {
          if (i === 0 && i === this.selectedLine.length - 1) {
            linequery += `%26%26linename=="${this.selectedLine[i]}"`;
            break;
          }
          if (i === 0) {
            linequery += `%26%26(linename=="${this.selectedLine[i]}"`;
          } else if (i === this.selectedLine.length - 1) {
            linequery += `%7C%7Clinename=="${this.selectedLine[i]}")`;
          } else {
            linequery += `%7C%7linename=="${this.selectedLine[i]}"`;
          }
        }
        query = `?query=date>=${startDate}%26%26date<=${endDate}${linequery}&sortquery=createdTimestamp==1`;
      } else {
        localStorage.setItem('selectedLines', JSON.stringify(this.selectedLine));
        query = `?query=date>=${startDate}%26%26date<=${endDate}&sortquery=createdTimestamp==1`;
      }
      const batterypackdata = await this.fetchBatteryPackBarcodeData({ query });
      if (batterypackdata) {
        for (let i = 0; i < batterypackdata.length; i += 1) {
          const dt = batterypackdata[i].date.toString();
          batterypackdata[i].date = `${dt.slice(6, 8)}-${dt.slice(4, 6)}-${dt.slice(0, 4)}`;
        }
        this.batterypackdata = batterypackdata;
      } else {
        this.batterypackdata = [];
      }
    },
    async fetchUniqueLines() {
      const lineData = await this.fetchLines();
      const lineList = [];
      const tempLineObj = {};
      lineData.forEach((element) => {
        if (!tempLineObj[element.linename] && element.linenumber != null) {
          tempLineObj[element.linename] = {};
          lineList.push({ linename: element.linename, linenumber: element.linenumber });
        }
      });
      this.lineList = lineList.sort((a, b) => a.linenumber - b.linenumber);
    },
    async sendtoetching(item) {
      const payload = {
        assetid: item.assetid,
        linename: this.linename,
        batterypackbarcode: item.batterypackbarcode,
        packbarcode: item.packbarcode,
        model: item.moduledescription,
        customer: item.customer,
        vendorname: item.vendorname,
        customercode: item.customercode,
        operatorname: this.selectedOperator.operatorname,
        operatorcode: this.selectedOperator.operatorcode,
      };
      const res = await this.sendToEtching({ payload });
      if (res) {
        const id = item._id;
        await this.updateBatteryPackBarcode(id);
        this.fetchData();
        this.setAlert({
          show: true,
          type: 'success',
          message: 'sendtoetching',
        });
      }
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
  },
};
</script>
