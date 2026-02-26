<template>
  <div class="h-full">
    <portal to="app-header">
      <span>Gantt Analysis</span>
       <v-tooltip bottom>
        <template #activator="{ on, attrs }">
          <v-btn
            icon
            small
            v-on="on"
            v-bind="attrs"
            class="ml-2 mb-1"
            @click="fetchData"
            :disabled="btnDisabled"
          >
            <v-icon>mdi-refresh</v-icon>
          </v-btn>
        </template>
        Last refreshed at: <strong>{{ lastRefreshedAt }}</strong>
      </v-tooltip>
       <v-tooltip bottom>
        <template #activator="{ on, attrs }">
          <v-btn
            icon
            small
            v-on="on"
            v-bind="attrs"
            class="ml-2 mb-1"
            @click="downloadFile"
            :disabled="btnDisabled"
          >
            <v-icon>mdi-cloud-download-outline</v-icon>
          </v-btn>
        </template>
        Download CSV
      </v-tooltip>
    </portal>
    <v-container fluid v-resize="onResize">
      <v-row>
        <v-col cols="3" class="text-center">
          <v-select
            :items="lines"
            item-value="id"
            :loading="loading"
            label="Select Step"
            :disabled="loading"
            v-model="selectedLine"
            @change="fetchSubLines"
            item-text="description"
          ></v-select>
        </v-col>
        <v-col cols="3" class="text-center">
          <v-select
            item-value="id"
            :items="sublines"
            :loading="loading"
            :disabled="loading"
            label="Select Shop"
            @change="fetchStation"
            item-text="description"
            v-model="selectedSubLine"
          ></v-select>
        </v-col>
        <v-col cols="3" class="text-center">
          <v-select
            item-value="id"
            :items="stations"
            :loading="loading"
            label="Select Line"
            @change="fetchData"
            :disabled="loading"
            item-text="description"
            v-model="selectedStation"
          ></v-select>
        </v-col>
        <v-col cols="3" class="text-center">
          <v-menu
            offset-y
            v-model="menu"
            :nudge-right="-36"
            min-width="auto"
            transition="scale-transition"
            :close-on-content-click="false"
          >
            <template v-slot:activator="{ on, attrs }">
              <v-text-field
                readonly
                v-on="on"
                v-bind="attrs"
                v-model="date"
                label="Select date"
                prepend-icon="mdi-calendar"
              ></v-text-field>
            </template>
            <v-date-picker
              v-model="date"
              @input="fetchData"
            ></v-date-picker>
          </v-menu>
        </v-col>
      </v-row>
      <!-- table headings -->
      <div class="rounded-t-lg overflow-hidden">
        <v-row
          class="pt-1 indigo text-h6 darken-4 text-center white--text font-weight-medium"
          dense
        >
          <v-col cols="2">Machine</v-col>
          <v-col cols="2">Status</v-col>
          <v-col cols="8">Event</v-col>
        </v-row>
        <!-- table content  -->
        <div class="pa-3" style="border: 1px solid #1a237e">
          <!-- timeline -->
          <v-row dense>
            <v-col cols="4"></v-col>
            <v-col cols="8">
              <div
                class="d-flex justify-space-between text-center"
                ref="timeline"
              >
                <span
                  style="
                    line-height: 2;
                    font-size: 10px;
                    display: inline-block;
                    border: 1px solid #ccc;
                  "
                  :style="`
                    width: ${timelineWidth / 19}px;
                    font-size: calc(${timelineWidth / 1200} * 1rem);
                  `"
                  v-for="(i, n) in timeline"
                  :key="n"
                  >{{ i }}</span>
              </div>
            </v-col>
          </v-row>
          <v-row dense v-for="(machine, i) in machineData" :key="i">
            <v-col cols="2">
              <span class="pa-1" :style="
              `${machine.machinestatus === 'Fault' ? 'background: #D32F2F; color: white;' : ''}`
              ">
                {{ machine.name }}
              </span>
            </v-col>
            <v-col cols="2" class="d-flex">
              <v-row
                dense
                :style="`font-size: calc(${timelineWidth / 1200} * 1.4rem);`"
              >
                <!-- Status color code -->
                <v-col>
                  <div class="green h-full d-flex darken-2 white--text align-center justify-center">
                    {{ statusInPer(machine.status.autocycle) }}
                  </div>
                </v-col>
                <v-col>
                  <div class="h-full d-flex yellow darken-2 align-center justify-center">
                    {{ statusInPer(machine.status.waiting) }}
                  </div>
                </v-col>
                <v-col>
                  <div class="red h-full d-flex darken-2 white--text align-center justify-center">
                    {{ statusInPer(machine.status.fault) }}
                  </div>
                </v-col>
                <v-col>
                  <div class="grey h-full d-flex lighten-2 align-center justify-center">
                    {{ statusInPer(machine.status.poweroff) }}
                  </div>
                </v-col>
              </v-row>
            </v-col>
            <v-col cols="8">
              <div
                class="lighten-2 text-center d-flex"
                style="height: 100%; border: 1px solid #cccccc;"
              >
                <!-- Progress line -->
                <div
                  v-for="(data, i) in machine.progressline"
                  :key="i"
                  :style="`
                    width: ${getTimeDiffInPer(data.from, data.to)}%;
                    background: ${colorCode(data.status)};
                  `"
                ></div>
              </div>
            </v-col>
          </v-row>
          <v-row dense>
            <v-col cols="4"></v-col>
            <v-col cols="8">
              <v-row class="text-overline font-weight-bold text-center">
                <v-col cols="3">
                  <div class="green darken-2 white--text">
                    auto-cycle
                  </div>
                </v-col>
                <v-col cols="3">
                  <div class="yellow darken-2 text-uppercase">
                    waiting
                  </div>
                </v-col>
                <v-col cols="3">
                  <div class="red darken-2 text-uppercase white--text">
                    fault
                  </div>
                </v-col>
                <v-col cols="3">
                  <div class="grey lighten-2 text-uppercase">
                    power off
                  </div>
                </v-col>
              </v-row>
            </v-col>
          </v-row>
        </div>
      </div>
    </v-container>
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex';
import CSVParser from '@shopworx/services/util/csv.service';

export default {
  name: 'GanttAnalysis',
  data() {
    return {
      date: '',
      lines: [],
      alerts: [],
      menu: false,
      stations: [],
      sublines: [],
      timeline: [],
      startTime: '',
      loading: false,
      machineData: {},
      substations: [],
      selectedLine: '',
      timelineWidth: 600,
      selectedStation: '',
      selectedSubLine: '',
      lastRefreshedAt: '',
    };
  },
  created() {
    this.getBusinessHours();
    this.fetchLines();
  },
  computed: {
    ...mapState('ganttAnalysis', ['currentTime']),
    btnDisabled() {
      if (this.selectedStation && this.selectedLine && this.selectedSubLine) {
        return false;
      }
      return true;
    },
  },
  mounted() {
    this.date = this.dateFormat(new Date());
    this.$nextTick(() => this.onResize());
    this.lastRefreshedAt = new Date().toLocaleTimeString('en-GB');
  },
  methods: {
    ...mapActions('ganttAnalysis', ['fetchRecords', 'getServerTime']),
    async getBusinessHours() {
      const businessHours = await this.fetchRecords({ elementName: 'businesshours', query: '?sortquery=sortindex==1' });
      this.startTime = businessHours[0].starttime;
      const time = businessHours[0].starttime.replace(':', '.');
      const startTime = parseInt(time, 10);
      for (let index = startTime; index <= startTime + 24; index += 1) {
        const num = (index % 24).toFixed(2);
        this.timeline.push(`${('0' + num).slice(-5).replace('.', ':')}`); // eslint-disable-line
      }
    },
    async fetchLines() {
      this.loading = true;
      this.lines = await this.fetchRecords({ elementName: 'line' });
      this.loading = false;
    },
    async fetchSubLines() {
      this.loading = true;
      const query = `?query=lineid==${this.selectedLine}`;
      this.sublines = await this.fetchRecords({ elementName: 'subline', query });
      this.loading = false;
    },
    async fetchStation() {
      this.loading = true;
      const query = `?query=sublineid=="${this.selectedSubLine}"`;
      this.stations = await this.fetchRecords({ elementName: 'station', query });
      this.loading = false;
    },
    async fetchData() {
      this.loading = true;
      this.menu = false;

      const dateVal = this.date.replace(/-/g, '');
      const alertQuery = `?query=date==${parseInt(dateVal, 10)}%26%26agroup=="Gantt Chart"%26%26stationid=="${this.selectedStation}"&sortquery=ontime==1`;
      this.alerts = await this.fetchRecords({ elementName: 'alert', query: alertQuery });

      const substationQuery = `?query=stationid=="${this.selectedStation}"`;
      this.substations = await this.fetchRecords({ elementName: 'substation', query: substationQuery });

      await this.getServerTime();
      this.filterData();
      this.lastRefreshedAt = new Date().toLocaleTimeString('en-GB');
      this.loading = false;
    },
    filterData() {
      const startTimeInMillis = new Date(`${this.date} ${this.startTime}`).getTime();
      const endTimeInMillis = startTimeInMillis + 86400000;

      if (this.alerts) {
        this.machineData = this.substations.map((machine) => {
          const filteredAlerts = this.alerts.filter((a) => machine.id === a.substationid);
          const availableData = filteredAlerts.map((alert) => ({
            id: alert._id,
            from: alert.ontime,
            to: alert.offtime,
            status: alert.alertdescription.split('_')[1],
          }));

          const machinestatus = filteredAlerts.map((alert) => {
            if (alert.alertdescription.split('_')[1] === 'Fault') {
              if (
                this.currentTime > alert.ontime
                && (this.currentTime < alert.offtime || alert.offtime === undefined)
              ) {
                return 'Fault';
              }
            }
            return '';
          });

          const missingData = [];
          for (let i = 0; i <= filteredAlerts.length; i += 1) {
            const offtime = i === 0 ? startTimeInMillis : filteredAlerts[i - 1].offtime;
            const ontime = i === filteredAlerts.length ? endTimeInMillis : filteredAlerts[i].ontime;
            const diff = ontime - offtime;
            if (diff > 0) {
              missingData.push({
                id: '',
                status: '',
                to: ontime,
                from: offtime,
              });
            }
          }
          const progressline = [
            ...availableData,
            ...missingData,
          ].sort((a, b) => a.from - b.from);

          return {
            id: machine.id,
            name: machine.name,
            machinestatus: machinestatus[0],
            status: {
              fault: this.getStatusCount(machine, 'Fault'),
              waiting: this.getStatusCount(machine, 'Waiting'),
              poweroff: this.getStatusCount(machine, 'Power Off'),
              autocycle: this.getStatusCount(machine, 'Auto Cycle'),
            },
            progressline,
          };
        });
        this.loading = false;
      }
    },
    colorCode(status) {
      if (status === 'autocycle') {
        return 'green';
      }
      if (status === 'waiting') {
        return '#fbc02d';
      }
      if (status === 'Fault') {
        return '#d32f2f';
      }
      return 'transparent';
    },
    getTimeDiffInPer(from, to) {
      const fromTime = new Date(from);
      const toTime = new Date(to);
      const diffInHours = (toTime - fromTime) / 3600000;
      return (diffInHours / 24) * 100;
    },
    statusInPer(val) {
      const time = val / 3600000;
      return `${Math.round((time / 24) * 100)}%`;
    },
    getStatusCount(machine, status) {
      const d = this.alerts.map((alert) => {
        if (machine.id === alert.substationid && alert.alertdescription.split('_')[1] === status) {
          return alert.offtime - alert.ontime;
        }
        return 0;
      }).reduce((prev, curr) => prev + curr, 0);
      return d;
    },
    onResize() {
      this.timelineWidth = this.$refs.timeline.clientWidth;
    },
    dateFormat(time) {
      const date = new Date(time);
      const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      const month = new Intl.DateTimeFormat('en', { month: '2-digit' }).format(date);

      return `${year}-${month}-${day}`;
    },
    toDateTime(time) {
      const date = new Date(time);
      console.log(time);
      const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      const month = new Intl.DateTimeFormat('en', { month: '2-digit' }).format(date);
      const hour = date.getHours();
      const minute = date.getMinutes();
      const second = date.getSeconds();

      return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
    },
    downloadFile() {
      const csvParser = new CSVParser();
      const column = [
        'linename',
        'sublinename',
        'stationname',
        'substationname',
        'alertdescription',
        'atyped',
        'agroup',
        'alertduration',
        'ontime',
        'offtime',
      ];
      const csvContent = this.alerts.map((alert) => { // eslint-disable-line
        return {
          ...alert,
          ontime: this.toDateTime(alert.ontime),
          offtime: this.toDateTime(alert.offtime),
          alertduration: new Date(alert.alertduration).toLocaleTimeString('en-GB'),
        };
      });
      const content = csvParser.unparse({
        fields: column,
        data: csvContent,
      });
      const csvData = new Blob([content], { type: 'text/csv;charset=utf-8;' });
      const csvURL = window.URL.createObjectURL(csvData);
      const tempLink = document.createElement('a');
      tempLink.href = csvURL;
      tempLink.setAttribute('download', 'fileName');
      tempLink.click();
      console.log('download file');
    },
  },
};
</script>
<style scoped>
.h-full {
  height: 100%;
}
</style>
