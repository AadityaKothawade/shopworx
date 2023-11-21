<template>
  <div style="background: #283B52">
    <v-row>
      <v-col cols="7">
        <v-flex class="text-center py-2">{{ station }}</v-flex>
      </v-col>
      <v-col cols="5">
        <v-row class="py-2">
          <v-flex class="text-center">{{ currentShift }}</v-flex>
        </v-row>
        <v-row class="py-2">
          <v-flex class="text-center">Total</v-flex>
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
      type: String,
    },
  },
  computed: {
    ...mapState('tacoProductionDashboard', ['currentShift']),
  },
};
</script>
