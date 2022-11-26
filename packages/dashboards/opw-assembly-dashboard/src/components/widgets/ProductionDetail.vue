<template>
  <v-card
    flat
    dark
    outlined
    rounded="lg"
    height="100%"
    color="#283B52"
    class="flex text-uppercase d-flex flex-column"
  >
    <v-card-title
      :style="`padding: calc(${scale} * 0.4rem)`"
      class="font-weight-bold" style="background: #295692; line-height: normal;"
    >
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
       {{$t('productionDetail')}}
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem); line-height: normal;`"
    >
      <v-row no-gutters class="mb-2">
        <v-col cols="6">
          <v-row no-gutters>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 1%;`">
              {{$t('product')}}
            </div>
          </v-row>
        </v-col>
        <v-col cols="3">
          <v-row no-gutters>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 1%;`">
              {{$t('model')}}
            </div>
          </v-row>
        </v-col>
        <v-col cols="3">
          <v-row no-gutters>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 1%;`">
              {{$t('actual')}}
            </div>
          </v-row>
        </v-col>
      </v-row>
      <v-row no-gutters v-for="(pd, index) in productionDetails.partdetails" :key="index">
        <v-col cols="6">
          <v-row no-gutters>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 1%; color: #ffffff;
              white-space: nowrap; width: 100%; overflow: hidden; text-overflow: ellipsis;`">
              {{ pd.partname }}
            </div>
          </v-row>
        </v-col>
        <v-col cols="3">
          <v-row no-gutters>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 1%; color: #ffffff;
            white-space: nowrap; width: 100%; overflow: hidden; text-overflow: ellipsis;`">
              {{ pd.model }}
            </div>
          </v-row>
        </v-col>
        <v-col cols="3">
          <v-row no-gutters>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 1%; color: #ffffff;`">
              {{ pd.actual }}
            </div>
          </v-row>
        </v-col>
      </v-row>
    </v-card-text>
    <v-spacer></v-spacer>
    <v-card-actions>
      <v-row no-gutters>
        <v-col cols="2">
          <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 1%; color: #ffffff;`">
            {{$t('today')}} :
          </div>
        </v-col>
        <v-col cols="2">
          <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 1%; color: #ffffff;`">
            {{productionDetails.todayqty}}
          </div>
        </v-col>
        <v-spacer></v-spacer>
        <v-col cols="2">
          <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 1%; color: #ffffff;`">
            {{$t('mtd')}} :
          </div>
        </v-col>
        <v-col cols="2">
          <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 1%; color: #ffffff;`">
            {{productionDetails.mtdqty}}
          </div>
        </v-col>
      </v-row>
    </v-card-actions>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'OEE',
  props: {
    scale: {
      type: Number,
      default: 1,
    },
  },
  data() {
    return {};
  },
  computed: {
    ...mapState('assemblyDashboard', ['productionDetails']),
  },
  watch: {},
  mounted() {},
  methods: {},
};
</script>
<style lang="scss" scoped>
.w-full {
  width: 100%;
}
.h-full {
  height: 100%;
}
</style>
