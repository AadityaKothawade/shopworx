<template>
  <v-card
    flat
    dark
    outlined
    fluid
    rounded="lg"
    height="100%"
    color="#283B52"
    class="flex text-uppercase"
  >
    <v-card-title
      :style="`padding: calc(${scale} * 0.4rem)`"
      class="font-weight-bold justify-center text-center"
    >
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
        {{$t('machineName')}}
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: 10px 5px; margin: 10px 0px; line-height: 1.8;
      background: #FFFDD0; color: #000;`"
    >
      <v-row no-gutters>
        <v-col cols="9">
          <div :style="`font-size: calc(${scale} * 0.69rem); white-space: nowrap;
              width: 100%; overflow: hidden; text-overflow: ellipsis;`">
            1.5" nozzel asjjsdalkjla ahskks
          </div>
        </v-col>
        <v-col cols="3">
          <div :style="`font-size: calc(${scale} * 0.69rem);`" class="text-right">
            HD
          </div>
        </v-col>
      </v-row>
      <v-row no-gutters style="background: #880ED4; color: #fff;">
        <div :style="`font-size: calc(${scale} * 0.69rem);`">
          {{$t('planned')}} : 100
        </div>
      </v-row>
      <v-row no-gutters style="background: #880ED4; color: #fff;">
        <div :style="`font-size: calc(${scale} * 0.69rem);`">
          {{$t('produced')}} : 20
        </div>
      </v-row>
      <v-row no-gutters>
        <div :style="`font-size: calc(${scale} * 0.69rem);`">
          {{$t('cycleTime')}} : 20
        </div>
      </v-row>
      <v-row no-gutters>
        <div :style="`font-size: calc(${scale} * 0.69rem);`">
          {{$t('avgCycleTime')}} : 27
        </div>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'Downtime',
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
