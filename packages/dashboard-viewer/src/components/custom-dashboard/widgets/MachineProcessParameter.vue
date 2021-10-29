<template>
  <div style="position: relative">
    <h1 :style="`font-size: calc(${scale} * 1rem);`">
      {{ data.title }}
    </h1>

    <widget-loading :scale="scale" v-if="loading" />

    <highcharts
      ref="chart"
      :key="uuid"
      :options="options"
      :style="`height: 100%; padding-bottom: calc(${scale} * 2.8rem);`"
      v-else
    ></highcharts>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';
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
    // 'data.config.tag.name': {
    //   deep: true,
    //   handler(val){
    //     console.log(val);
    //  },
    // }
  },
  computed: {
    ...mapState('helper', ['isDark']),
    ...mapState('dashboard', ['parameter']),
    isMobile() {
      return this.$vuetify.breakpoint.smAndDown;
    },
  },

  beforeMount() {
    this.sseInit();
  },

  beforeDestroy() {
    if (this.sseClient) {
      this.sseClient.close();
    }
  },

  mounted() {
    this.createUUID();
    this.checkData = JSON.stringify({ ...this.data });
    this.fetchParameter();
  },

  methods: {
    ...mapActions('dashboard', ['getParameter']),
    ...mapActions('element', ['getRecordsByTags']),

    sseInit() {
      this.sseClient = new EventSource('/sse/process');
      this.readyState = this.sseClient.readyState;
      this.sseClient.onopen = () => {
        if (this.timeout != null) {
          clearTimeout(this.timeout);
        }
      };
      const substationid = this.data.config.substation.name.replace('process_', '');
      this.sseClient.addEventListener(substationid, (e) => {
        this.readyState = e.target.readyState;
        const eventData = JSON.parse(JSON.parse(e.data));
        this.setEventData(eventData);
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
      const [series] = chart.series;
      const time = data.createdTimestamp.substring(11, 19);
      if (this.data.config.chart_type.value === 'line') {
        series.addPoint([time, data[this.data.config.tag.name]], true, true);
      } else {
        this.$set(this.options.series[0], 'data', [data[this.data.config.tag.name]]);
      }
    },

    async fetchParameter() {
      this.loading = true;
      const substationid = this.data.config.substation.name.replace('process_', '');
      const tagName = this.data.config.tag.name;
      const query = `?query=name=="${tagName}"&substationid=="${substationid}"`;
      console.log(query);
      await this.getParameter({ query });
      await this.fetchParameterValues();
      this.loading = false;
    },

    async fetchParameterValues() {
      const elementName = this.data.config.substation.name;
      const pagesize = this.data.config.pagesize;
      const queryParam = `?pagenumber=1&pagesize=${pagesize}&sortquery=createdTimestamp==-1`;
      const request = {
        "tags": [this.data.config.tag.name]
      };
      const res = await this.getRecordsByTags({ elementName, queryParam, payload: request });
      this.setOptions(res);
    },

    setOptions(val) {
      console.log(this.parameter[0]);
      const min = this.parameter?.[0]?.min || 0;
      const max = this.parameter?.[0]?.max || 0;
      const criticalmax = this.parameter?.[0]?.criticalmax || 0;
      const criticalmin = this.parameter?.[0]?.criticalmin || 0;
      const maxScale = max ? max + (max * 0.10) : 100;
      const minScale = min >= 0 ? min - (maxScale - max) : 0;
      if (this.data.config.chart_type.value === 'line') {
        const reverseData = val.reverse();
        const seriesData = reverseData.map((e) => (
            [e.createdTimestamp.substring(11, 19), e[this.data.config.tag.name]]
          ));
        this.options = {
          chart: {
            type: 'line',
          },
          title: {
            text: this.data.config.tag.description,
          },
          xAxis: {
            type: 'category',
          },
          yAxis: [{
            min: minScale,
            max: maxScale,
            labels: {
              format: '{value}',
            },
            title: {
              text: '',
            },
            plotBands: [
              {
                from: criticalmin,
                to: criticalmax,
                color: 'rgba(143, 255, 146, 0.5)',
                label: {
                  text: '',
                  style: {
                    color: '#606060',
                  }
                }
              },
              {
                from: criticalmin,
                to: min,
                color: 'rgba(251, 255, 0, 0.5)',
                label: {
                  text: `Critical min - ${criticalmin}`,
                  style: {
                    color: '#606060'
                  }
                }
              },
              {
                from: criticalmax,
                to: max,
                color: 'rgba(251, 255, 0, 0.5)',
                label: {
                  text: `Critical max - ${criticalmax}`,
                  style: {
                    color: '#606060'
                  }
                }
              },
              {
                from: max,
                to: maxScale,
                color: 'rgba(255, 123, 123, 0.5)',
                label: {
                  text: `Max - ${max}`,
                  style: {
                    color: '#606060'
                  }
                }
              },
              {
                from: min,
                to: minScale,
                color: 'rgba(255, 123, 123, 0.5)',
                label: {
                  text: `Min - ${min}`,
                  style: {
                    color: '#606060'
                  }
                }
              },
            ],
          }],
          tooltip: {
            shared: true,
            crosshairs: true,
          },
          series: [
            {
              name: '',
              data: seriesData,
            },
          ],
        };
      } else {
        this.options = {
          chart: {
            type: 'gauge',
          },
          title: {
            text: this.data.config.tag.name,
          },
          pane: {
            startAngle: -150,
            endAngle: 150,
          },
          yAxis: {
            min: minScale,
            max: maxScale,
          },
          series: [
            {
              name: 'Speed',
              dial: {
                backgroundColor: 'orange',
              },
              data: [0],
            },
          ],
        };
      }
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
