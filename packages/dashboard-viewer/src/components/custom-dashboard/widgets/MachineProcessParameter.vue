<template>
  <div style="position: relative">
    <h1 :style="`font-size: calc(${scale} * 1rem);`">
      {{ substationName }}
    </h1>

    <widget-loading :scale="scale" v-if="loading" />
    <div
      class="d-flex"
      style="height: 100%; align-items: center; justify-content: center;"
      v-if="error"
    >Failed to fetch chart data.</div>

    <highcharts
      ref="chart"
      :key="uuid"
      :options="options"
      :style="data.config.dataType === 'selected' ?
      `height: 100%; padding-bottom: calc(${scale} * 2.2rem);` :
      `height: 100%; padding-bottom: calc(${scale} * 0.7rem);`"
      v-else
    ></highcharts>
    <div
      :style="
      `display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: calc(${scale} * -3.4rem);
      border-top: 1px solid #ccc;`
      "
      v-if="data.config.dataType === 'selected'"
      @mousedown.prevent.stop
    >
      <div class="d-flex">
        <date-range-selector
          @selected="fetchReport"
          :scale="scale"
          :config="data.config"
        />
        <v-menu class="ml-5">
          <template v-slot:activator="{ on, attrs }">
            <div
              v-bind="attrs"
              v-on="on"
              class="d-flex align-center"
              :style="`font-size: calc(${scale} * 0.9rem); margin-top: 0.2rem;`"
            >
              {{ selectedReport.title }}
                <v-icon>mdi-menu-down</v-icon>
              </div>
          </template>
          <v-list-item-group>
            <v-list>
              <v-list-item
                link
                :key="index"
                @click="selectType(item)"
                v-for="(item, index) in reportType"
              >
                <v-list-item-title v-text="item.title"></v-list-item-title>
              </v-list-item>
            </v-list>
          </v-list-item-group>
        </v-menu>
      </div>
      <div
        :style="
          `font-size: calc(${scale} * 0.9rem);
          display: flex;
          align-item: center;
          margin-top: 0.4rem;`"
        >
        <v-tooltip top>
          <template v-slot:activator="{ on, attrs }">
          <v-icon
            :size="scale * 24"
            style="cursor: pointer;"
            v-bind="attrs"
            v-on="on"
            @click="downloadFile"
          >mdi-download-circle-outline</v-icon>
        </template>
        <span>Download</span>
      </v-tooltip>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions, mapMutations } from 'vuex';
import CSVParser from '@shopworx/services/util/csv.service';
import DateRangeSelector from '@/components/custom-dashboard/other/DateRangeSelector.vue';
import WidgetLoading from '@/components/custom-dashboard/other/WidgetLoading.vue';

/* eslint-disable */
export default {
  name: 'process-parameter-widget',
  props: ['data', 'scale', 'render'],
  components: {
    DateRangeSelector,
    WidgetLoading,
  },
  data() {
    return {
      downloadData: {},
      uuid: null,
      options: {},
      loading: false,
      sseClient: null,
      interval: null,
      error: false,
      selectedReport: {
        title: 'Hourly',
        value: 'hourlyprocessparameterwidget'
      },
      selectedDate: null,
      timeout: null,
      substationName: 'loading...',
    };
  },
  watch: {
    render() {
      if (this.render && this.checkData !== JSON.stringify(this.data)) {
        this.createUUID();
      }
    },
    isMobile() {
      this.createUUID();
    },
    selectedReport() {
      this.fetchReport();
    },
  },
  computed: {
    // ...mapState('helper', ['isDark']),
    ...mapState('user', ['activeSite', 'me']),
    ...mapState('dashboard', ['parameter']),
    isMobile() {
      return this.$vuetify.breakpoint.smAndDown;
    },
    substationid() {
      if(this.$route.query.substationid) {
        return this.$route.query.substationid;
      }
      return this.data.config.substation.id;
    },
    parameter() {
      return this.data.config.parameter.description;
    },
    // substationName() {
    //   if(this.$route.query.substationname) {
    //     return this.$route.query.substationname;
    //   }
    //   return this.data.config.substation.name;
    // },
    reportType() {
      if(this.selectedDate?.object?.aggregate === 'HOURLY') {
        this.selectedReport = {
          title: 'Hourly',
          value: 'hourlyprocessparameterwidget'
        }
        return [{
          title: 'Hourly',
          value: 'hourlyprocessparameterwidget'
        }];
      }
      if(this.selectedReport.title === 'Hourly') {
        this.selectedReport = {
          title: 'Shiftwise',
          value: 'shiftwiseprocessparameterwidget'
        }
      }
      return [{
        title: 'Shiftwise',
        value: 'shiftwiseprocessparameterwidget'
      }, {
        title: 'Daywise',
        value: 'daywiseprocessparameterwidget'
      }];
    },
    dataFetch() {
      if(this.selectedReport.title === 'Hourly' &&
      this.selectedDate?.object?.aggregate === 'HOURLY') {
        return true;
      }
      if(this.selectedReport.title !== 'Hourly' &&
      this.selectedDate?.object?.aggregate === 'HOURLY') {
        return false;
      }
      return true;
    },
  },
  beforeDestroy() {
    if (this.sseClient) {
      this.sseClient.close();
    }
  },
  created() {
    this.fetchWidgetTitle();
  },
  async mounted() {
    this.createUUID();
    this.checkData = JSON.stringify({ ...this.data });
    if (this.data.config.dataType === 'live') {
      await this.fetchParameterValues();
      this.sseInit();
    }
    if (this.data.config.hasOwnProperty('reportType')) {
      this.selectedReport = this.selectedReport || this.data.config.reportType;
    }
    if (this.$route.query.substationid) {
      this.setShowHomeButton(false);
      this.setShowBackButton(true);
    } else {
      this.setShowHomeButton(true);
      this.setShowBackButton(false);
    }
  },
  methods: {
    ...mapActions('dashboard', ['getParameter']),
    ...mapActions('element', ['getRecords']),
    ...mapActions('report', ['executeReport']),
    ...mapMutations('helper', ['setShowHomeButton', 'setShowBackButton']),
    async fetchWidgetTitle() {
      const query = `?query=substationid=="${this.substationid}`;
      const [substation] = await this.getRecords({elementName: 'substation', query });
      if (substation) {
        this.substationName = `${this.data.title} ${substation.name} (${this.parameter})`;
      } else {
        this.substationName = `${this.data.title} ${this.parameter}`;
      }
    },
    selectType(val) {
      this.selectedReport = val;
      // this.fetchReport();
    },
    sseInit() {
      this.sseClient = new EventSource('/sse/process');
      // this.sseClient = new EventSource('http://localhost:3000/sse/process');
      this.readyState = this.sseClient.readyState;
      this.sseClient.onopen = () => {
        if (this.timeout != null) {
          clearTimeout(this.timeout);
        }
      };
      const substationid = this.substationid;
      this.sseClient.addEventListener(substationid, (e) => {
        this.readyState = e.target.readyState;
        const eventData = JSON.parse(JSON.parse(e.data));
        if (
          this.data.config.parameter.name === eventData.parametername
          ) {
          this.setEventData(eventData);
        }
      });

      this.sseClient.onerror = (event) => {
        this.readyState = event.target.readyState;
        this.sseClient.close();
        this.reconnectSse();
      };
    },

    reconnectSse() {
      let sseOK = false;
      if (this.sseClient === null) {
        sseOK = false;
      } else {
        sseOK = (this.sseClient.readyState !== EventSource.CLOSED);
      }
      this.readyState = this.sseClient.readyState;
      if (!sseOK) {
        this.sseInit();
      }
    },
    setEventData(data) {
      const { chart } = this.$refs.chart;
      if (this.data.config.chartType === 'line') {
        const averages = chart.series[0];
        const range = chart.series[1];
        const criticalData = chart.series[2];
        const minMax = chart.series[3];
        const time = data.currentdata.createdTimestamp.substring(11, 19);

        const criticalMin = data.criticalmin - (data.criticalmin - data.min);
        const criticalMax = data.criticalmax + (data.max - data.criticalmax);

        const maxScale = data.max ? data.max + (data.max * 0.10) : 100;
        const minScale = data.min >= 0 ? data.min - (maxScale - data.max) : 0;

        criticalData.addPoint([time, criticalMin, criticalMax], true, true);
        range.addPoint([time, data.criticalmin, data.criticalmax], true, true);
        averages.addPoint([time, data.currentdata.value], true, true);
        // minMax.addPoint([time, minScale, maxScale], true, true);
      } else {
        const newVal = data.currentdata.value;
        const point = chart.series[0].points[0];
        if (this.data.config.parameter.name === data.parametername) {
          point.update(newVal);
          this.options.yAxis.plotBands[0].from = data.currentdata.min;
          this.options.yAxis.plotBands[0].to = data.currentdata.criticalmin;
          this.options.yAxis.plotBands[1].from = data.currentdata.criticalmin;
          this.options.yAxis.plotBands[1].to = data.currentdata.criticalmax;
          this.options.yAxis.plotBands[2].from = data.currentdata.criticalmax;
          this.options.yAxis.plotBands[2].to = data.currentdata.max;
        }
      }
    },
    async fetchParameterValues() {
      this.loading = true;
      const substationid = this.substationid;
      const parametername = this.data.config.parameter.name;
      const pagesize = 100;
      let query = `?query=substationid=="${substationid}"%26%26parametername=="${parametername}"&pagenumber=1&pagesize=${pagesize}&sortquery=createdTimestamp==-1"`;

      // shift start, datefrom, step = 300 
      let res = [];
      if (this.data.config.chartType === 'line') {
        res = await this.getRecords({elementName: 'processdata', query });
      } else {
        query = `?query=substationid=="${substationid}"%26%26parametername=="${parametername}"&pagenumber=1&pagesize=${1}&sortquery=createdTimestamp==-1"`;
        res = await this.getRecords({elementName: 'processdata', query });
      }
      this.loading = false;
      this.setOptions(res.reverse());
    },
    setOptions(val) {
      if (this.data.config.chartType === 'gauge') {
        let obj = val.find(o => o.parametername === this.data.config.parameter.name);
        let min = obj.min;
        let max = obj.max;
        let valueSuffix = obj.unit ? obj.unit : '';
        let cmin = obj.criticalmin;
        let cmax = obj.criticalmax;
        this.options = {
          title: {
            text: '',
          },
          chart: {
            type: 'gauge',
            plotBackgroundColor: null,
            plotBackgroundImage: null,
            plotBorderWidth: 0,
            plotShadow: false,
            height: '70%',
          },
          pane: {
            startAngle: -90,
            endAngle: 90,
            background: null,
            center: ['50%', '50%'],
            size: '90%'
          },
          yAxis: {
            min: min,
            max: max,
            tickPixelInterval: 50,
            tickPosition: 'inside',
            tickColor: '#FFFFFF',
            tickLength: 20,
            tickWidth: 2,
            minorTickInterval: null,
            labels: {
              distance: 10,
            },
            plotBands: [{
              from: min,
              to: cmin,
              color: '#ea5252', // green
              thickness: 20
            }, {
              from: cmin,
              to: cmax,
              color: '#009343', // yellow
              thickness: 20
            }, {
              from: cmax,
              to: max,
              color: '#ea5252', // red
              thickness: 20
            }]
          },
          series: [{
            name: 'Value',
            data: [obj.value],
            tooltip: {
              valueSuffix: valueSuffix,
            },
            dataLabels: {
              format: `{y}${valueSuffix}`,
              borderWidth: 0,
              color: '#333333',
              style: {
                fontSize: '14px',
              },
            },
            dial: {
              radius: '80%',
              backgroundColor: '#333333',
              baseWidth: 12,
              baseLength: '0%',
              rearLength: '0%'
            },
            pivot: {
              backgroundColor: '#333333',
              radius: 6
            }
          }]
        }
      } else {
        const averages = val.map((e) => (
          [e.createdTimestamp.substring(11, 19), e.value]
        ));

        const criticalMin = [];
        const criticalMax = [];
        const minData = [];
        const maxData = [];
        const range = val.map((e) => {
          criticalMin.push([e.createdTimestamp.substring(11, 19), e.criticalmin]);
          criticalMax.push([e.createdTimestamp.substring(11, 19), e.criticalmax]);
          minData.push([e.createdTimestamp.substring(11, 19), e.min]);
          maxData.push([e.createdTimestamp.substring(11, 19), e.max]);
        });

        // const criticalData = val.map((e) => {
        //   const criticalMin = e.criticalmin - (e.criticalmin - e.min);
        //   const criticalMax = e.criticalmax + (e.max - e.criticalmax);
        //   return [e.createdTimestamp.substring(11, 19), criticalMin, criticalMax];
        // });
        this.options = {
          title: {
            text: '',
          },
          xAxis: {
            type: 'category',
          },
          yAxis: {
            endOnTick: false,
            title: {
              text: this.data.config.parameter.unit,
            },
            showEmpty: true,
          },
          tooltip: {
            /* eslint-disable */
            formatter: function () {
              return [
                `Time: ${this.points[0].series.data[this.x].options.name}<br/>`,
                `${this.points[0].series.name}: ${this.points[0].point.y}<br/>`,
                `Critical Range: ${this.points[1].point.y} - ${this.points[2].point.y}<br/>`,
                `Min-Max: ${this.points[3].point.y} - ${this.points[4].point.y}`
              ];
            },
            enabled: true,
            shared: true,
          },
          series: [
            {
              findNearestPointBy: 'xy',
              name: 'Value',
              data: averages,
              zIndex: 4,
              color: '#333333',
              marker: {
                fillColor: '#333333',
                lineColor: '#333333',
              },
            },
            {
              name: "Critical min",
              dashStyle: "longdash",
              showInLegend: false,
              color: "#009343",
              marker: {
                enabled: false,
                symbol: "circle"
              },
              data: criticalMin,
            },
            {
              name: "Critical max",
              dashStyle: "longdash",
              showInLegend: false,
              color: "#009343",
              marker: {
                enabled: false,
                symbol: "circle"
              },
              data: criticalMax,
            },
            {
              name: "Min",
              dashStyle: "longdash",
              showInLegend: false,
              color: "#ea5252",
              marker: {
                enabled: false,
                symbol: "square"
              },
              data: minData,
            },
            {
              name: "Max",
              dashStyle: "longdash",
              showInLegend: false,
              color: "#ea5252",
              marker: {
                enabled: false,
                symbol: "square"
              },
              data: maxData,
            },
            {
              showInLegend: true,
              name: "Critical Range",
              color: "#009343",
            },
            {
              showInLegend: true,
              name: "Min Max",
              color: "#ea5252",
            },
          ],
        };
      }
    },
    async fetchReport(value) {
      this.loading = true;
      let newObj = {};
      if (value) {
        newObj = { reportType: this.selectedReport, ...value.config }
      } else {
        newObj = {
          reportType: this.selectedReport,
          time: this.data.config.time,
          selected: this.data.config.selected
        }
      }
      this.selectedDate = value ? value : this.selectedDate;
      this.$emit('updateConfig', newObj);
      const aggregate = this.selectedDate?.object?.aggregate;
      const reportTitle = this.selectedReport.title;
      if (
        aggregate === 'HOURLY' && reportTitle === 'Hourly'
        || aggregate === 'WEEKLY' && reportTitle !== 'Hourly'
        || aggregate === 'MONTHLY' && reportTitle !== 'Hourly'
        || aggregate === 'DAILY' && reportTitle !== 'Hourly'
        || aggregate === 'SHIFTWISE' && reportTitle !== 'Hourly'
      ) {
        if (this.data.config.dataType === 'selected') {
          let obj = value ? value.object : this.selectedDate.object;
          this.selectedDate = value ? value : this.selectedDate;

          const payload = {
            siteid: this.activeSite,
            start: parseInt(obj.start),
            end: parseInt(obj.end),
            substationVal: this.data.config.substation.id,
            parameterVal: this.data.config.parameter.name,
          };
          const response = await this.executeReport({
            reportName: this.selectedReport.value,
            payload,
          });
          if (response) {
            this.error = false;
            this.options = JSON.parse(response).chartOptions;
            this.createUUID();
            this.downloadData = JSON.parse(response).downloadData;
            this.options.yAxis.title.text = this.data.config.parameter.unit;
          } else {
            this.error = true;
          }
        }
      }
      this.loading = false;
    },
    downloadFile() {
      const csvParser = new CSVParser();
      const content = csvParser.unparse(this.downloadData);
      const csvData = new Blob([content], { type: 'text/csv;charset=utf-8;' });
      const csvURL = window.URL.createObjectURL(csvData);
      const tempLink = document.createElement('a');
      tempLink.href = csvURL;
      tempLink.setAttribute('download', `${this.data.config.parameter.name} - ${this.me.site[0].siteName}`);
      tempLink.click();
    },
    createUUID() {
      var dt = new Date().getTime();
      var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(
        /[xy]/g,
        function (c) {
          var r = (dt + Math.random() * 16) % 16 | 0;
          dt = Math.floor(dt / 16);
          return (c == 'x' ? r : (r & 0x3) | 0x8).toString(16);
        }
      );
      this.uuid = uuid;
      this.checkData = JSON.stringify({ ...this.data });
    },
  },
};
</script>
