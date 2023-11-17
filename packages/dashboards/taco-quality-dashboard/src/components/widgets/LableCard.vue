<template>
  <div style="border-bottom: 1px solid;" class="pb-1">
    <v-row>
      <v-col cols="6">
        <v-flex class="text-center py-2">{{ station }}</v-flex>
      </v-col>
      <v-col cols="4">
        <v-row class="py-2">
          <v-flex class="text-center">{{ currentShift }}</v-flex>
        </v-row>
        <v-row class="py-2">
          <v-flex class="text-center">Total</v-flex>
        </v-row>
      </v-col>
      <v-col cols="2">
        <v-row class="py-2">
          <v-flex class="text-center">90 %</v-flex>
        </v-row>
        <v-row class="py-2">
          <v-flex class="text-center">90 %</v-flex>
        </v-row>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'LabelCard',
  props: {
    station: {
      type: Number,
      default: 1,
    },
  },
  computed: {
    ...mapState('tacoQualityDashboard', ['currentShift']),
  },
};
</script>
