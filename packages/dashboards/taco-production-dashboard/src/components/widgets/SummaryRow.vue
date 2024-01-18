<template>
  <div :style="getBGColors(stationData.color)">
    <v-row class="py-2">
      <v-col cols="4">
        <v-flex class="text-center">
          <v-icon
          size="60"
          style="color: blue">
            mdi-target
          </v-icon>
          {{ stationData.target }}
        </v-flex>
      </v-col>
      <v-col cols="4">
        <v-flex class="text-center">
          <v-icon
          size="60"
          style="color: green">
            mdi-check-circle
          </v-icon>
          {{ stationData.actual }}
        </v-flex>
      </v-col>
      <v-col cols="4">
        <v-flex class="text-center" :style="getGapClass(stationData)">
          <v-icon
          size="60"
          style="color: rgb(255, 106, 0)">
            mdi-delta
          </v-icon>
          {{ stationData.gap }}
        </v-flex>
      </v-col>
    </v-row>
  </div>
</template>

<script>

export default {
  name: 'SummaryData',
  props: {
    stationData: {
      type: Object,
    },
  },
  methods: {
    getBGColors(color) {
      if (color) {
        return { background: color, color: '#000' };
      }
      return { background: '#283B52' };
    },
    getGapClass(stationData) {
      if (stationData && stationData.gap && stationData.gap > 0) {
        return { color: 'red' };
      }
      return { color: '#000' };
    },
  },
};
</script>
