<template>
  <div>
    <v-checkbox
      v-model="config.showShift"
      label="Display shift name"
      @change="sendData"
      hide-details
    ></v-checkbox>
    <v-checkbox
      v-model="config.showDate"
      label="Display date"
      @change="sendData"
      hide-details
    ></v-checkbox>
    <v-checkbox
      v-model="config.showTime"
      label="Display time"
      @change="sendData"
      hide-details
    ></v-checkbox>
  </div>
</template>

<script>
export default {
  name: 'footer-widget-options',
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
