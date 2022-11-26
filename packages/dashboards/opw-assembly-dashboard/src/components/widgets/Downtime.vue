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
      class="font-weight-bold" style="background: red; line-height: normal;"
    >
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
        {{$t('downtime')}}
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem); line-height: normal;`"
    >
      <v-row no-gutters>
        <v-col cols="4">
          <div :style="`font-size: calc(${scale} * 0.6rem); margin-bottom: 1%;`">
            {{$t('machinename')}}
          </div>
        </v-col>
        <v-col cols="4">
          <div :style="`font-size: calc(${scale} * 0.6rem); margin-bottom: 1%;`">
            {{$t('downtimeReason')}}
          </div>
        </v-col>
        <v-col cols="4">
          <div :style="`font-size: calc(${scale} * 0.6rem); margin-bottom: 1%;`">
            {{$t('downtimeSince')}}
          </div>
        </v-col>
      </v-row>
      <v-row no-gutters v-for="dt in inProgressDT" :key="dt.machinename">
        <v-col cols="4">
          <div :style="`font-size: calc(${scale} * 0.6rem); margin-bottom: 1%; color: #fff`">
            {{dt.machinename}}
          </div>
        </v-col>
        <v-col cols="4">
          <div :style="`font-size: calc(${scale} * 0.6rem); margin-bottom: 1%; color: #fff`">
            {{dt.reason}}
          </div>
        </v-col>
        <v-col cols="4">
          <div :style="`font-size: calc(${scale} * 0.6rem); margin-bottom: 1%; color: #fff`">
            {{dt.dtstart}}
          </div>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'Downtime',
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
    ...mapState('assemblyDashboard', ['inProgressDT']),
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
