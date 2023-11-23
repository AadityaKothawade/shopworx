<template>
  <div style="background: #283B52">
    <v-row v-for="(row, index) in stationData" :key="index">
      <v-row class="py-2">
        <v-col cols="3">
          <v-flex class="text-center">{{ row.target }}</v-flex>
        </v-col>
        <v-col cols="3">
          <v-flex class="text-center">{{ row.actual }}</v-flex>
        </v-col>
        <v-col cols="3">
          <v-flex class="text-center">{{ row.gap }}</v-flex>
        </v-col>
        <v-col cols="3">
          <v-flex class="text-center">{{ row.producedPer }}</v-flex>
        </v-col>
      </v-row>
    </v-row>
  </div>
</template>

<script>

export default {
  name: 'LineData',
  props: {
    stationData: {
      type: Array,
    },
  },
};
</script>
