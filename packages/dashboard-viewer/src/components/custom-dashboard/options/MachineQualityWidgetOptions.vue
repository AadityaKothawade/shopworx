<template>
  <div>
    <v-row>
      <v-col>
        <v-select
          class="px-1"
          return-object
          item-text="name"
          @change="sendData"
          item-value="value"
          :items="machineList"
          label="Select machine"
          v-model="config.machine"
          :rules="[() => !!config.machine || 'Machine field is required']"
        ></v-select>
      </v-col>
    </v-row>
    <v-row class="qualityoptions">
      <v-col cols="4">
        <v-checkbox
          class="mt-0"
          label="Rejection"
          value="Rejection"
          @change="sendData"
          v-model="qualityOption"
          :rules="qualityOptionValidationRules"
        ></v-checkbox>
      </v-col>
      <v-col cols="4">
        <v-checkbox
          class="mt-0"
          label="Rework"
          value="Rework"
          @change="sendData"
          v-model="qualityOption"
          :rules="qualityOptionValidationRules"
          hide-details
        ></v-checkbox>
      </v-col>
      <v-col cols="4">
        <v-checkbox
          class="mt-0"
          label="Scrap"
          value="Scrap"
          @change="sendData"
          v-model="qualityOption"
          :rules="qualityOptionValidationRules"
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
      checkbox: '',
      config: {
        machine: '',
        qualityOption: [],
      },
    };
  },

  computed: {
    ...mapGetters('dashboard', ['machineList']),
    qualityOptionValidationRules() {
      return [
        // eslint-disable-next-line
        v => v.length > 0 || 'select at least one option.',
      ];
    },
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
    this.$emit('resetValidation');
  },

  methods: {
    sendData() {
      this.config.qualityOption = this.qualityOption;
      this.$emit('getData', this.config);
    },
  },
};
</script>

<style>
.qualityoptions .v-messages div div{
  position: absolute !important;
  width: 300px;
}
</style>
