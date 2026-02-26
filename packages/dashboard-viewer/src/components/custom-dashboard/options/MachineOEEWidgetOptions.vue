<template>
  <div>
    <v-row>
      <v-col>
        <v-select
          return-object
          item-text="name"
          item-value="value"
          @change="sendData"
          :items="machineList"
          label="Select machine"
          v-model="config.machine"
          :rules="[() => !!config.machine || 'Machine field is required']"
        ></v-select>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
  name: 'machine-oee-widget-options',
  props: ['data'],
  data() {
    return {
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
        trend: '',
        time: '',
        chart_type: '',
      },
    };
  },

  computed: {
    ...mapGetters('dashboard', ['machineList']),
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
    this.$emit('resetValidation');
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
