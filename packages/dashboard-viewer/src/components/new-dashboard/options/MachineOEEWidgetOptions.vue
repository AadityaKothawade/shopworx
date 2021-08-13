<template>
  <div>
    <v-select
      return-object
      item-text="name"
      :items="machines"
      @change="sendData"
      item-value="value"
      label="Select machine"
      v-model="config.machine"
    ></v-select>
    <v-row>
      <v-col>
        <v-select
          return-object
          :items="trends"
          item-text="name"
          label="Time type"
          item-value="value"
          @change="sendData"
          v-model="config.trend"
        ></v-select>
      </v-col>
    <!-- <v-menu
      min-width="auto"
      transition="scale-transition"
    >
      <template v-slot:activator="{ on, attrs }">
        <v-text-field
          readonly
          v-on="on"
          v-model="date"
          v-bind="attrs"
          label="Select date"
        ></v-text-field>
      </template>
      <v-date-picker
        :type="dateType"
        @change="setDate"
        v-model="config.time"
      ></v-date-picker>
    </v-menu> -->
      <v-col>
        <v-select
          return-object
          item-text="name"
          @change="sendData"
          item-value="value"
          :items="chartTypes"
          v-model="config.chartType"
          label="Trend's chart type"
        ></v-select>
      </v-col>
    </v-row>
  </div>
</template>

<script>
export default {
  name: 'machine-oee-widget-options',
  props: ['data'],
  data() {
    return {
      chartTypes: [{
        name: 'Line',
        value: 'line',
      },
      {
        name: 'Bar',
        value: 'column',
      }],
      machines: [{
        name: 'SWX-1',
        value: 'swx-1',
      },
      {
        name: 'SWX-2',
        value: 'swx-2',
      },
      {
        name: 'SWX-3',
        value: 'swx-3',
      }],
      trends: [{
        name: 'Daily',
        value: 'date',
      },
      {
        name: 'Weekly',
        value: 'weekly',
      },
      {
        name: 'Monthly',
        value: 'month',
      }],
      config: {
        machine: '',
        trend: '',
        time: '',
        chartTypes: '',
      },
    };
  },

  mounted() {
    if (this.data) {
      this.config = { ...this.data };
    } else {
      this.config = {
        clocktype: '24',
        showDate: false,
      };
    }
  },

  watch: {
    // data() {
    //   this.config = { ...this.data };
    // },
  },

  methods: {
    sendData() {
      this.$emit('getData', this.config);
    },
    // setDate() {
    //   this.date = this.config.time;
    //   this.sendData();
    // },
    // setTrend() {
    //   this.dateType = this.config.trend.value;
    //   this.sendData();
    // },
  },
};
</script>
