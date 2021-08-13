<template>
<div>
  <v-radio-group
      v-model="config.clocktype"
      @change="sendData"
      row
    >
      <v-radio
        label="24 hour"
        value="24"
      ></v-radio>
      <v-radio
        label="12 hour"
        value="12"
      ></v-radio>
    </v-radio-group>
    <v-checkbox
      v-model="config.showDate"
      label="Show date"
      @change="sendData"
    ></v-checkbox>
    </div>
</template>

<script>
export default {
  name: 'clock-widget-options',
  props: ['data'],
  data() {
    return {
      config: {
        clocktype: '24',
        showDate: false,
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
