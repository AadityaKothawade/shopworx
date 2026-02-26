<template>
  <div class="h-full">
    <portal to="app-header">
      <span>Equipment Stop &#38; Breakdown Analysis</span>
    </portal>
    <v-container fluid>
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
            item-value="description"
            :items="stations"
            :loading="loading"
            label="Select Line"
            @blur="fetchData"
            :disabled="loading"
            item-text="description"
            v-model="selectedStations"
            multiple
          >
            <template v-slot:selection="{ item, index }">
              <v-chip v-if="index === 0">
                <span>{{ item.name }}</span>
              </v-chip>
              <span v-if="index === 1" class="grey--text text-caption">
                (+{{ selectedStations.length - 1 }} others)
              </span>
            </template></v-select
          >
        </v-col>
        <v-col cols="3" class="text-center">
          <date-range-selector @update="fetchData" />
        </v-col>
      </v-row>
    </v-container>
    <v-container fluid><!-- body -->
      <div class="pa-4 border">
        <v-row dense>
          <v-col cols="8" class="border-r">
            <h3 class="primary--text">Equipment Stop & Breakdown Analysis</h3>
            <highcharts ref="chart" :options="paretoOptions"></highcharts>
          </v-col>
          <v-col cols="4">
            <h3 class="text-center primary--text">Worst 1</h3>
            <highcharts ref="chart" :options="firstWorst"></highcharts>
          </v-col>
        </v-row>
        <v-row class="border-t pt-2 pb-1">
          <v-col cols="3" class="border-r" v-for="(options, i) in worstData" :key="i">
            <h3 class="text-center primary--text">Worst {{ i + 2}}</h3>
            <highcharts ref="chart" :options="options"></highcharts>
          </v-col>
        </v-row>
      </div>
    </v-container>
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex';
import DateRangeSelector from '../components/DateRangeSelector';

export default {
  name: 'EquipmentStopBreakdown',
  components: {
    DateRangeSelector,
  },
  data() {
    return {
      lines: [],
      stations: [],
      sublines: [],
      startTime: '',
      loading: false,
      machineData: {},
      substations: [],
      selectedLine: '',
      selectedSubLine: '',
      selectedStations: [],
      paretoOptions: {},
      donutsOptions: [],
      firstWorst: {},
      worstData: [],
    };
  },
  created() {
    this.fetchLines();
  },
  computed: {
    ...mapState('user', ['activeSite']),
    ...mapState('equipmentStopBreakdown', ['dateRange']),
  },
  methods: {
    ...mapActions('equipmentStopBreakdown', ['fetchRecords']),
    ...mapActions('report', ['executeReport']),
    async fetchLines() {
      this.loading = true;
      this.lines = await this.fetchRecords({ elementName: 'line' });
      this.loading = false;
    },
    async fetchSubLines() {
      this.selectedSubLine = '';
      this.selectedStations = [];
      this.loading = true;
      const query = `?query=lineid==${this.selectedLine}`;
      this.sublines = await this.fetchRecords({ elementName: 'subline', query });
      this.loading = false;
    },
    async fetchStation() {
      this.selectedStations = [];
      this.loading = true;
      const query = `?query=sublineid=="${this.selectedSubLine}"`;
      this.stations = await this.fetchRecords({ elementName: 'station', query });
      this.loading = false;
    },
    async fetchData() {
      if (this.selectedStations.length && this.dateRange.length === 2) {
        this.loading = true;
        const [start, end] = this.dateRange;
        const stationVal = `{${this.selectedStations}}`;
        const payload = {
          siteid: this.activeSite,
          start: parseInt(start.replace(/-/g, ''), 10),
          end: parseInt(end.replace(/-/g, ''), 10),
          stationVal,
        };
        const response = await this.executeReport({
          reportName: 'equipmentdowntimebreakdown',
          payload,
        });
        if (response) {
          const data = JSON.parse(response);
          this.paretoOptions = this.setOptions(data.chartOptionsPareto);
          [this.firstWorst] = data.worstlist;
          const dataCp = [...data.worstlist];
          dataCp.shift();
          this.worstData = dataCp;
        }
        this.loading = false;
      }
    },
    setOptions(options) {
      const opt = { ...options };
      opt.title.style = {};
      opt.title.text = this.$t(`${options.title.text}`);
      opt.title.style.color = this.isDark ? '#FFFFFF' : '#333333';
      opt.yAxis = options.yAxis.map((axis) => {
        const labels = {
          style: { color: this.isDark ? '#FFFFFF' : '#666666' },
        };
        if (axis.labels) {
          return { ...axis, labels: { ...axis.labels, ...labels } };
        }
        return {
          ...axis,
          labels,
        };
      });
      opt.xAxis.labels = {};
      opt.xAxis.labels.style = {};
      opt.xAxis.labels.style.color = this.isDark ? '#FFFFFF' : '#666666';
      return opt;
    },
  },
};
</script>
<style lang="scss">
.h-full {
    height: 100%;
    .border {
      border: 1px solid #cccccc;
    }
    .border-t {
      border-top: 1px solid #cccccc;
    }
    .border-r {
      border-right: 1px solid #cccccc;
    }
    .border-l {
      border-left: 1px solid #cccccc;
    }
  }
</style>
