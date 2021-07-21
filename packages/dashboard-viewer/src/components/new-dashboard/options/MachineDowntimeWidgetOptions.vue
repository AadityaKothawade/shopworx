<template>
  <v-row>
    <v-col>
    <v-select
      return-object
      item-text="name"
      :items="machines"
      item-value="value"
      @change="sendData"
      label="Select machine"
      v-model="config.machine"
    ></v-select>
    </v-col>
  </v-row>
</template>

<script>
export default {
  name: 'machine-downtime-widget-options',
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
      config: {
        machine: '',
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
