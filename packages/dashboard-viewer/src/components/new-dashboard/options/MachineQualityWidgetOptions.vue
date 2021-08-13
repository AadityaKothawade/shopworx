<template>
  <div>
    <v-row>
      <v-col>
        <v-select
          return-object
          item-text="name"
          :items="machineList"
          @change="sendData"
          item-value="value"
          label="Select machine"
          v-model="config.machine"
          class="px-1"
        ></v-select>
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="4">
        <v-checkbox
          v-model="qualityOption"
          label="Rejection"
          value="Rejection"
          @change="sendData"
          class="mt-0"
          hide-details
        ></v-checkbox>
      </v-col>
      <v-col cols="4">
        <v-checkbox
          v-model="qualityOption"
          label="Rework"
          value="Rework"
          @change="sendData"
          class="mt-0"
          hide-details
        ></v-checkbox>
      </v-col>
      <v-col cols="4">
        <v-checkbox
          v-model="qualityOption"
          label="Scrap"
          value="Scrap"
          @change="sendData"
          class="mt-0"
          hide-details
        ></v-checkbox>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
  name: 'machine-quality-widget-options',
  props: ['data'],
  data() {
    return {
      qualityOption: [],
      config: {
        machine: '',
        qualityOption: [],
      },
    };
  },

  computed: {
    ...mapGetters('dashboard', ['machineList']),
  },

  mounted() {
    if (this.data) {
      this.config = { ...this.data };
      if (this.config.qualityOption) {
        this.qualityOption = this.config.qualityOption;
      }
    } else {
      this.config = {
        machine: '',
        qualityOption: [],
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
      this.config.qualityOption = this.qualityOption;
      this.$emit('getData', this.config);
    },
  },
};
</script>
