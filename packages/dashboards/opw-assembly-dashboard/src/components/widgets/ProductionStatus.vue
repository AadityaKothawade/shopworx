<template>
  <v-card
    flat
    dark
    outlined
    rounded="lg"
    height="100%"
    color="#283B52"
    class="flex text-uppercase"
  >
    <v-card-title
      :style="`padding: calc(${scale} * 0.4rem)`"
      class="font-weight-bold" style="background: #295692; line-height: normal;"
    >
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
        {{$t('productionStatus')}}
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem); line-height: normal;`"
    >
      <v-row no-gutters>
        <v-col cols="6">
          <v-row no-gutters>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 1%;`">
              {{$t('product')}}
            </div>
          </v-row>
          <v-row no-gutters>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #ffffff; white-space: nowrap;
              width: 100%; overflow: hidden; text-overflow: ellipsis;`" class="font-weight-bold"
            >
              1.5" nozzle asjgdsajsjalkdlk;salk;dassadjhdaskjdasoidaiaudshsadgajd
            </div>
          </v-row>
        </v-col>
        <v-col cols="6">
          <v-row no-gutters>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 1%;`">
              {{$t('model')}}
            </div>
          </v-row>
          <v-row no-gutters>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              SD
            </div>
          </v-row>
        </v-col>
      </v-row>
      <v-row no-gutters class="mt-4">
        <v-col cols="6">
          <v-row no-gutters>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 1%;`">
              {{$t('planned')}}
            </div>
          </v-row>
          <v-row no-gutters>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              12000
            </div>
          </v-row>
        </v-col>
        <v-col cols="6">
          <v-row no-gutters>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 1%;`">
              {{$t('taktTime')}}
            </div>
          </v-row>
          <v-row no-gutters>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              30
            </div>
          </v-row>
        </v-col>
      </v-row>
      <v-row no-gutters class="mt-4">
        <v-col cols="6">
          <v-row no-gutters>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 1%;`">
              {{$t('actual')}}
            </div>
          </v-row>
          <v-row no-gutters>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              100
            </div>
          </v-row>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'ProductionStatus',
  props: {
    machine: {
      type: Object,
    },
    scale: {
      type: Number,
      default: 1,
    },
  },
  data() {
    return {};
  },
  computed: {},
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
