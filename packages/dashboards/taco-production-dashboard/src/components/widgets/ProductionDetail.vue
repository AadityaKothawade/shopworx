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
      :style="`font-size: calc(${scale} * 1.3rem); background:#295692`"
      >
        <v-col cols="4">
          <div class="text-center py-1" style="border-bottom: 1px solid">
            {{ currentShift }}
          </div>
          <v-row>
            <v-col cols="12">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.station') }}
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
            <v-col cols="4">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.target') }}
              </v-flex>
            </v-col>
            <v-col cols="4">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.actual') }}
              </v-flex>
            </v-col>
            <v-col cols="4">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.gap') }}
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
            <v-col cols="4">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.target') }}
              </v-flex>
            </v-col>
            <v-col cols="4">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.actual') }}
              </v-flex>
            </v-col>
            <v-col cols="4">
              <v-flex class="text-center py-2">
                {{ $t('tacoProductionDashboard.gap') }}
              </v-flex>
            </v-col>
          </v-row>
          <div style="border-bottom: 1px solid"></div>
        </v-col>
      </v-row>
      <v-row v-for="(value, key) in linesData" :key="key"
      class="valueRows py-1"
      :style="`font-size: calc(${scale} * 2.4rem); font-weight: bold`"
      >
        <v-col cols="4">
          <lable-card :station="key" :color="value[selectedLine[0]].color"/>
        </v-col>
        <v-col cols="4" v-if="value[selectedLine[0]]">
          <line-data :stationData="value[selectedLine[0]]" />
        </v-col>
        <v-col cols="4" v-if="value[selectedLine[1]]">
         <line-data :stationData="value[selectedLine[1]]" />
        </v-col>
      </v-row>
      <v-row v-for="(value, key) in summaryData" :key="key"
        class="valueRows py-1"
        :style="`font-size: calc(${scale} * 3rem); font-weight: bold`"
        >
          <v-col cols="4">
            <lable-card :station="key" :color="value.color"/>
          </v-col>
          <v-col cols="8" v-if="value">
            <summary-row :stationData="value" />
          </v-col>
        </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';
import LableCard from './LableCard.vue';
import LineData from './LineData.vue';
import SummaryRow from './SummaryRow.vue';

export default {
  name: 'ProductionDetails',
  components: {
    LableCard,
    LineData,
    SummaryRow,
  },
  props: {
    scale: {
      type: Number,
      default: 1,
    },
  },
  computed: {
    ...mapState('tacoProductionDashboard', ['selectedLine', 'linesData', 'summaryData', 'currentShift']),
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
