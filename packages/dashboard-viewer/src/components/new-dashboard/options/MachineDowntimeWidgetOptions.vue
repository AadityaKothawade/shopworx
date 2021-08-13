<template>
  <v-row>
    <v-col>
    <v-select
      return-object
      item-text="name"
      :items="machineList"
      item-value="value"
      @change="sendData"
      label="Select machine"
      v-model="config.machine"
    ></v-select>
    </v-col>
  </v-row>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
  name: 'machine-downtime-widget-options',
  props: ['data'],
  data() {
    return {
      config: {
        machine: '',
        time: null,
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
        machine: '',
        selected: 0,
        time: null,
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
