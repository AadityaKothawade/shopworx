<template>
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
</template>

<script>
import { mapGetters } from 'vuex';

export default {
  name: 'machine-production-status-widget-options',
  props: ['data'],
  data() {
    return {
      config: {
        machine: '',
        selected: 0,
        time: null,
      },
    };
  },

  computed: {
    ...mapGetters('dashboard', ['machineList']),
  },

  mounted() {
    if (Object.keys(this.data).length !== 0) {
      this.config = { ...this.data };
    } else {
      this.sendData();
    }
    this.$emit('resetValidation');
  },

  methods: {
    sendData() {
      this.$emit('getData', this.config);
    },
  },
};
</script>
