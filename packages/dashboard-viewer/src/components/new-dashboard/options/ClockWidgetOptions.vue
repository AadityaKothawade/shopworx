<template>
<div>
    <v-radio-group
      row
      @change="sendData"
      v-model="config.clocktype"
      :rules="[() => !!config.clocktype || 'Select clock type']"
    >
      <v-radio
        value="24"
        label="24 hour"
      ></v-radio>
      <v-radio
        value="12"
        label="12 hour"
      ></v-radio>
    </v-radio-group>
    <v-checkbox
      label="Show date"
      @change="sendData"
      v-model="config.showDate"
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
        clocktype: '12',
        showDate: true,
      },
    };
  },

  mounted() {
    if (Object.keys(this.data).length !== 0) {
      this.config = { ...this.data };
    } else {
      this.sendData();
    }
  },

  methods: {
    sendData() {
      this.$emit('getData', this.config);
    },
  },
};
</script>
