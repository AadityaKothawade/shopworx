<template>
  <div style="position: relative;">
    <div v-if="preview" class="d-flex justify-space-between">
      <h1 :style="`font-size: calc(${scale} * 1rem);`">
        {{ data.config.machine.name}} Downtime
      </h1>
      <v-dialog width="500" v-model="dialog">
        <template v-slot:activator="{ on, attrs }">
          <v-btn
            icon
            dark
            x-small
            v-on="on"
            v-bind="attrs"
          >
            <v-icon
              color="#333333"
              size="16"
            >
            mdi-cog
            </v-icon>
          </v-btn>
        </template>
        <v-card>
          <v-card-title>
            <span class="headline">
              Select {{ data.config.timeType.value }} range
            </span>
          </v-card-title>

          <v-card-text class="pb-0">
            <date-picker
              :type="data.config.timeType.value"
              format="YYYY-MM-DD"
              v-model="time"
              range
              @close="fetchData"
            />
          </v-card-text>

          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn text @click="closeForm" color="blue darken-1">
              Close
            </v-btn>
            <v-btn text @click="closeForm" color="blue darken-1">
              ok
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </div>
    <h1 :style="`font-size: calc(${scale} * 1rem);`" v-else>
      {{ data.config.machine.name }} Downtime
    </h1>
    <highcharts
      ref="chart"
      :key="uuid"
      :options="options"
      :style="`height: 100%; padding-bottom: calc(${scale} * 2.8rem);`"
    ></highcharts>
    <div
      :style="`display: flex; margin-top: calc(${scale} * -3.4rem); border-top: 1px solid #ccc;`"
    >
      <date-range-selector :scale="scale" />
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex';
// import { calendar } from '@shopworx/services/util/widget.calendar';
import DatePicker from 'vue2-datepicker';
import 'vue2-datepicker/index.css';
import DateRangeSelector from '@/components/new-dashboard/other/DateRangeSelector.vue';

/* eslint-disable */
export default {
  name: 'machine-downtime-widget',
  props: ['data', 'scale', 'render', 'preview'],
  components: {
    DatePicker,
    DateRangeSelector,
  },
  data() {
    return {
      uuid: null,
      time: null,
      dialog: false,
      selectedRange: 'Today',
      selectedOption: 0,
      dateRange: [0, 7, 28, 90],
      options: {
        title: {
          text: "",
          style: {
            color: "#333333"
          }
        },
        chart: {
          type :"column"
        },
        tooltip: {
          shared: true
        },
        yAxis: [{
          title: {
            text: ""
          },
          labels: {
            style: {
              color: "#666666"
            }
          }
        },
        {
          title: {
            text: ""
          },
          minPadding: 0,
          maxPadding: 0,
          max: 100,
          min: 0,
          opposite: true,
          labels: {
            format: "{value}%",
            style: {
              color:"#666666"
            }
          }
        }],
        xAxis: {
          categories: [
            '08: 00 - 09: 00',
            '09: 00 - 10: 00',
            '10: 00 - 11: 00',
          ],
          crosshair: true,
          labels: {
            style: {
              color: "#666666",
            }
          }
        },
        series: [{
          type: "pareto",
          showInLegend: false,
          name: "Pareto",
          yAxis: 1,
          zIndex: 10,
          baseSeries: 1,
          tooltip: {
            valueDecimals: 2,
            valueSuffix: "%",
          },
        },
        {
          name: "Downtime (in mins)",
          type: "column",
          showInLegend: false,
          zIndex: 2,
          data: [300, 200, 80],
        }
      ]}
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
  },
  computed: {
    ...mapState('helper', ['isDark']),
    isMobile() {
      return this.$vuetify.breakpoint.smAndDown;
    },
  },

  mounted() {
    this.checkData = JSON.stringify({...this.data});
    this.options = this.setOptions(this.options);
    this.fetchData();
  },

  methods: {
    createUUID() {
      var dt = new Date().getTime();
      var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = (dt + Math.random()*16)%16 | 0;
        dt = Math.floor(dt/16);
        return (c=='x' ? r :(r&0x3|0x8)).toString(16);
      });
      this.uuid =  uuid;
      this.checkData = JSON.stringify({...this.data});
    },

    setOptions(options) {
      const opt = { ...options };
      opt.title.style.color = this.isDark ? '#FFFFFF' : '#333333';
      opt.yAxis[0].labels.style.color = this.isDark ? '#FFFFFF' : '#333333';
      opt.xAxis.labels.style.color = this.isDark ? '#FFFFFF' : '#333333';
      // opt.legend.itemStyle.color = this.isDark ? '#FFFFFF' : '#333333';
      return opt;
    },

    closeForm() {
      this.dialog = false;
    },

    dateFormat(date) {
      let year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      let month = new Intl.DateTimeFormat('en', { month: 'numeric' }).format(date);
      let day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      return `${year}-${month}-${day}`
    },

    fetchData() {
      // if (!this.time) {
      //   let time = calendar(this.data.config.timeType.value, this.time);
      //   this.time = [time.start, time.end];
      // }
      // if (this.time && this.data.config.timeType.value === 'month') {
      //   let date = new Date(this.time[1].substring(0, 4), this.time[1].substring(4, 6), 0).getDate();
      //   this.time[1] = `${this.time[1].substring(0, 6)}${date}`;
      // }
      // console.log(calendar(this.data.config.timeType.value, this.time));
    }
  }
};
</script>
