<template>
  <div style="border-bottom: 1px solid;" class="pb-1">
    <v-row v-for="(row, index) in stationData" :key="index">
      <v-row class="py-2">
        <v-col cols="3">
          <v-flex class="text-center">{{ row.total }}</v-flex>
        </v-col>
        <v-col cols="3">
          <v-flex class="text-center">{{ row.ok }}</v-flex>
        </v-col>
        <v-col cols="3">
          <v-flex class="text-center">{{ row.ng }}</v-flex>
        </v-col>
        <v-col cols="3">
          <v-flex class="text-center">{{ row.ftcPer }}</v-flex>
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
      type: Number,
      default: 1,
    },
  },
};
</script>
