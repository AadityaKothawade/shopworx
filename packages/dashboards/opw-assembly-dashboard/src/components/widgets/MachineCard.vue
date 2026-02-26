<template>
  <v-card
    flat
    dark
    outlined
    fluid
    rounded="lg"
    height="100%"
    color="#FFFDD0"
    class="flex text-uppercase"
    style="border: 1px solid #283B52; border-color: #283B52;"
  >
    <v-card-title
      :style="`padding: calc(${scale} * 0.1rem); background: #283B52; height: 20%`"
      class="font-weight-bold justify-center text-center"
    >
      <span :style="`font-size: calc(${scale} * 0.6rem);`">
       {{ machine.machinename }}
      </span>
    </v-card-title>
    <v-card-text
      style="padding: 0px 5px; margin: 0px 0px; line-height: 1.8; color: #000; height: 80%"
    >
    <div class="d-flex justify-between flex-column" style="height: 100%;">
      <v-row no-gutters>
        <div :style="`font-size: calc(${scale} * 0.69rem); white-space: nowrap;
            width: 100%; overflow: hidden; text-overflow: ellipsis;`">
          {{ machine.partname }}
        </div>
      </v-row>
      <v-row no-gutters>
        <div :style="`font-size: calc(${scale} * 0.69rem); white-space: nowrap;
            width: 100%; overflow: hidden; text-overflow: ellipsis;`">
          {{machine.model}}
        </div>
      </v-row>
      <v-row no-gutters style="background: #880ED4; color: #fff;">
        <div :style="`font-size: calc(${scale} * 0.69rem);`">
          {{$t('planned')}} : {{machine.plannedquantity}}
        </div>
      </v-row>
      <v-row no-gutters style="background: #880ED4; color: #fff;">
        <div :style="`font-size: calc(${scale} * 0.69rem);`">
          {{$t('produced')}} : {{machine.actual}}
        </div>
      </v-row>
      <v-row no-gutters>
        <div :style="`font-size: calc(${scale} * 0.69rem);`">
          {{$t('cycleTime')}} : {{machine.actm}}
        </div>
      </v-row>
      <v-row no-gutters>
        <div :style="`font-size: calc(${scale} * 0.69rem);`">
          {{$t('avgCycleTime')}} : {{machine.ctavg}}
        </div>
      </v-row>
    </div>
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
