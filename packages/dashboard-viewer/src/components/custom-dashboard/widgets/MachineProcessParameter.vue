<template>
  <div style="position: relative">
    <h1 :style="`font-size: calc(${scale} * 1rem);`">
      {{ data.title }} {{ substationName }} ({{ data.config.parameter.description }})
    </h1>

    <widget-loading :scale="scale" v-if="loading" />

    <highcharts
      ref="chart"
      :key="uuid"
      :options="options"
      :style="`height: 100%; padding-bottom: calc(${scale} * 2.2rem);`"
      v-else
    ></highcharts>
    <div
      :style="`display: flex; margin-top: calc(${scale} * -3.4rem); border-top: 1px solid #ccc;`"
      v-if="data.config.dataType === 'selected'"
      @mousedown.prevent.stop
    >
      <date-range-selector
        @selected="fetchReport"
        :scale="scale"
        :config="data.config"
      />
      <v-menu class="ml-5">
        <template v-slot:activator="{ on, attrs }">
          <div
      <div
        :style="
          `font-size: calc(${scale} * 0.9rem);
          display: flex;
          align-item: center;
          margin-top: 0.4rem;`"
        >
        <v-tooltip top>
          <template v-slot:activator="{ on, attrs }">
        <!-- <v-btn
          text
          :style="`height: calc(${scale} * 1.2rem); display: flex; align-item: center;`"
          v-bind="attrs"
          v-on="on"
        > -->
          <v-icon
            :size="scale * 24"
            style="cursor: pointer;"
            v-bind="attrs"
            v-on="on"
            @click="downloadFile"
          >mdi-download-circle-outline</v-icon>
        <!-- </v-btn> -->
        </template>
        <span>Download</span>
      </v-tooltip>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';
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
      uuid: null,
      options: {},
      loading: false,
      sseClient: null,
      interval: null,
      // reportType: [{
      //     title: 'Hourly',
      //     value: 'hourlyprocessparameterwidget'
      //   }, {
      //     title: 'Shiftwise',
      //     value: 'shiftwiseprocessparameterwidget'
      //   }, {
      //     title: 'Daywise',
      //     value: 'daywiseprocessparameterwidget'
      // }],
      selectedReport: {
        title: 'Hourly',
        value: 'hourlyprocessparameterwidget'
      },
      selectedDate: null,
      timeout: null,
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
    ...mapState('user', ['activeSite']),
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
    substationName() {
      if(this.$route.query.substationname) {
        return this.$route.query.substationname;
      }
      return this.data.config.substation.name;
    },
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
  },
  methods: {
    ...mapActions('dashboard', ['getParameter']),
    ...mapActions('element', ['getRecords']),
    ...mapActions('report', ['executeReport']),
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
        }
      }
    },
    async fetchParameterValues() {
      this.loading = true;
      const substationid = this.substationid;
      const parametername = this.data.config.parameter.name;
      const pagesize = 100;
      const query = `?query=substationid=="${substationid}"%26%26parametername=="${parametername}"&pagenumber=1&pagesize=${pagesize}&sortquery=createdTimestamp==-1"`;

      // shift start, datefrom, step = 300 
      let res = [];
      if (this.data.config.chartType === 'line') {
        res = await this.getRecords({elementName: 'processdata', query });
      }
      // const arrayUniqueByKey = [...new Map(res.map(item => [item['createdTimestamp'], item])).values()];
      this.loading = false;
      this.setOptions(res.reverse());
    },
    setOptions(val) {
      if (this.data.config.chartType === 'gauge') {
        let min = 0;
        let max = 12;
        let valueSuffix = '';
        let cmin = 8.9;
        let cmax = 9.2;
        if (this.data.config.parameter.name === 'concentration') {
          max = 10;
          valueSuffix = '%';
          cmin = 4.9;
          cmax = 5.5;
        }
        this.options = {
          title: {
            text: '',
          },
          chart: {
            type: 'gauge',
            alignTicks: false,
            plotBackgroundColor: null,
            plotBackgroundImage: null,
            plotBorderWidth: 0,
            plotShadow: false,
          },
          pane: {
            startAngle: -160,
            endAngle: 160,
            background: [{
              backgroundColor: {
                linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
                stops: [
                  [0, '#FFF'],
                  [1, '#333']
                ]
              },
              borderWidth: 0,
              outerRadius: '109%'
            }, {
              backgroundColor: {
                linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
                stops: [
                  [0, '#333'],
                  [1, '#FFF']
                ]
              },
              borderWidth: 1,
              outerRadius: '107%'
            }, {
              // default background
            }, {
              backgroundColor: '#DDD',
              borderWidth: 0,
              outerRadius: '105%',
              innerRadius: '103%'
            }]
          },
          yAxis: {
            min: min,
            max: max,
            minorTickInterval: 'auto',
            minorTickWidth: 1,
            minorTickLength: 10,
            minorTickPosition: 'inside',
            minorTickColor: '#666',
            tickPixelInterval: 20,
            tickWidth: 2,
            tickPosition: 'inside',
            tickLength: 10,
            tickColor: '#666',
            labels: {
              step: 1,
              rotation: 'auto',
            },
            title: {
              // text: `${this.data.config.parameter.description}`,
            },
            plotBands: [{
              from: min,
              to: cmin,
              color: '#DF5353' // green
            }, {
              from: cmin,
              to: cmax,
              color: '#55BF3B' // yellow
            }, {
              from: cmax,
              to: max,
              color: '#DF5353' // red
            }]
          },
          series: [{
            name: 'Value',
            data: [0],
            // dataLables: {
            //   style: {
            //     fontSize: 20,
            //   },
            // },
            tooltip: {
              valueSuffix: valueSuffix,
            }
          }]
        };
      } else {
        const averages = val.map((e) => (
          [e.createdTimestamp.substring(11, 19), e.value]
        ));

        const range = val.map((e) => (
          [e.createdTimestamp.substring(11, 19), e.criticalmin, e.criticalmax]
        ));

        const criticalData = val.map((e) => {
          const criticalMin = e.criticalmin - (e.criticalmin - e.min);
          const criticalMax = e.criticalmax + (e.max - e.criticalmax);
          return [e.createdTimestamp.substring(11, 19), criticalMin, criticalMax];
        });

        // const minMax = val.map((e) => {
        //   const maxScale = e.max ? e.max + (e.max * 0.10) : 100;
        //   const minScale = e.min >= 0 ? e.min - (maxScale - e.max) : 0;
        //   return [e.createdTimestamp.substring(11, 19), minScale, maxScale];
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
              text: `Unit (${this.data.config.parameter.unit})`,
            },
          },
          tooltip: {
            /* eslint-disable */
            formatter: function () {
              return [
                `${this.points[0].series.name}: ${this.points[0].point.y}<br/>`,
                `Critical Range: ${this.points[1].point.low} - ${this.points[1].point.high}<br/>`,
                `Min-Max: ${this.points[2].point.low} - ${this.points[2].point.high}`
              ];
            },
            shared: true,
          },
          series: [
            {
              name: 'Value',
              data: averages,
              zIndex: 4,
              color: '#333333',
              marker: {
                fillColor: 'white',
                lineWidth: 1,
                lineColor: '#ccc',
              },
            },
            {
              name: 'Range',
              data: range,
              type: 'arearange',
              lineWidth: 0,
              color: '#A4FF8C',
              fillOpacity: 1,
              zIndex: 2,
              marker: {
                enabled: false,
              },
            },
            {
              name: 'Critical Range',
              data: criticalData,
              type: 'arearange',
              lineWidth: 0,
              // color: '#F1FF67',
              color: '#FFA6A6',
              fillOpacity: 1,
              zIndex: 1,
              marker: {
                enabled: false,
              },
            },
            // {
            //   name: 'Min - Max',
            //   data: minMax,
            //   type: 'arearange',
            //   lineWidth: 0,
            //   color: '#FFA6A6',
            //   fillOpacity: 1,
            //   zIndex: 0,
            //   marker: {
            //     enabled: false,
            //   },
            // },
          ],
        };
      }
    },
    async fetchReport(value) {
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
          })

          this.options = JSON.parse(response).chartOptions;
        }
      }
    },

    downloadFile() {
      const newData = this.options.series[0].data.map((s) => ({
        date: s[0],
        value: s[1],
      }));
      const withRange = [];
      this.options.series[1].data.forEach((a) => {
        a[0]
        newData.forEach((n) => {
          if (n.date === a[0]) {
            withRange.push({...n, range: `${a[1]} - ${a[2]}`});
          }
        });
      });
      const withMinMax = [];
      this.options.series[2].data.forEach((minmax) => {
        withRange.forEach((r) => {
          if (minmax[0] === r.date) {
            withMinMax.push({ ...r, min: minmax[1], max: minmax[2] });
          }
        });
      });
      const csvParser = new CSVParser();
      const column = [
        'date',
        'value',
        'range',
        'min',
        'max',
      ];
      const csvContent = withMinMax;
      const content = csvParser.unparse({
        fields: column,
        data: csvContent,
      });
      const csvData = new Blob([content], { type: 'text/csv;charset=utf-8;' });
      const csvURL = window.URL.createObjectURL(csvData);
      const tempLink = document.createElement('a');
      tempLink.href = csvURL;
      tempLink.setAttribute('download', 'process-prameter');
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
