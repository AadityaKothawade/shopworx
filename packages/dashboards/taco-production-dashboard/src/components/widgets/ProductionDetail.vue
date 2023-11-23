<template>
  <v-card
    flat
    outlined
    rounded="lg"
    height="100%"
    class="flex text-uppercase d-flex flex-column"
  >
    <v-card-text
      :style="`padding: calc(${scale} * 0.4rem) calc(${scale} * 0.4rem); line-height: normal;`"
    >
      <v-row class="cardHeader"
      :style="`font-size: calc(${scale} * 1rem); background:#295692`"
      >
        <v-col cols="4">
          <div class="text-center py-1" style="border-bottom: 1px solid">
            {{ $t('tacoProductionDashboard.details') }}
          </div>
          <v-row>
            <v-col cols="7">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.station') }}
              </v-flex>
            </v-col>
            <v-col cols="5">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.shift') }}
              </v-flex>
            </v-col>
          </v-row>
          <div style="border-bottom: 1px solid"></div>
        </v-col>
        <v-col cols="4">
          <div class="text-center py-1" style="border-bottom: 1px solid">
            {{ selectedLine[0] }}
          </div>
          <v-row>
            <v-col cols="3">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.target') }}
              </v-flex>
            </v-col>
            <v-col cols="3">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.actual') }}
              </v-flex>
            </v-col>
            <v-col cols="3">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.gap') }}
              </v-flex>
            </v-col>
            <v-col cols="3">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.producedPer') }}
              </v-flex>
            </v-col>
          </v-row>
          <div style="border-bottom: 1px solid"></div>
        </v-col>
        <v-col cols="4">
          <div class="text-center py-1"  style="border-bottom: 1px solid">
            {{ selectedLine[1] }}
          </div>
          <v-divider></v-divider>
          <v-row>
            <v-col cols="3">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.target') }}
              </v-flex>
            </v-col>
            <v-col cols="3">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.actual') }}
              </v-flex>
            </v-col>
            <v-col cols="3">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.gap') }}
              </v-flex>
            </v-col>
            <v-col cols="3">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.producedPer') }}
              </v-flex>
            </v-col>
          </v-row>
          <div style="border-bottom: 1px solid"></div>
        </v-col>
      </v-row>
      <v-row v-for="(value, key) in linesData" :key="key"
      class="valueRows py-1"
      :style="`font-size: calc(${scale} * 1.2rem)`"
      >
        <v-col cols="4">
          <lable-card :station="key"/>
        </v-col>
        <v-col cols="4" v-if="value.first">
          <line-data :stationData="value.first" />
        </v-col>
        <v-col cols="4" v-if="value.second">
         <line-data :stationData="value.second" />
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';
import LableCard from './LableCard.vue';
import LineData from './LineData.vue';

export default {
  name: 'ProductionDetails',
  components: {
    LableCard,
    LineData,
  },
  props: {
    scale: {
      type: Number,
      default: 1,
    },
  },
  computed: {
    ...mapState('tacoProductionDashboard', ['selectedLine', 'linesData']),
  },
  watch: {},
  mounted() {},
  methods: {},
};
</script>
<style lang="scss" scoped>
.cardHeader{
  margin: 1px;
  color: #dadbe0;
  font-weight: bolder;
}

.valueRows{
  color: #fff;
}
</style>
