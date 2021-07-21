<template>
  <v-row>
    <v-col>
      <v-select
        return-object
        item-text="name"
        :items="machines"
        @change="sendData"
        item-value="value"
        label="Select machine"
        v-model="config.machine"
        class="px-1"
      ></v-select>
    </v-col>
    <v-col>
      <v-select
        return-object
        :items="trends"
        item-text="name"
        label="Time type"
        item-value="value"
        @change="sendData"
        v-model="config.timeType"
        class="px-1"
      ></v-select>
    </v-col>
  </v-row>
</template>

<script>
export default {
  name: 'machine-rejection-widget-options',
  props: ['data'],
  data() {
    return {
      date: null,
      dateType: 'date',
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
        value: 'week',
      },
      {
        name: 'Monthly',
        value: 'month',
      }],
      config: {
        machine: '',
        timeType: '',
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
  },
};
</script>
