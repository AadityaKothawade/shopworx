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
        {{$t('lineSummary')}}
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem); line-height: normal;`"
    >
      <v-row no-gutters>
        <v-col cols="3">
          <span :style="`font-size: calc(${scale} * 0.6rem);`">
            {{$t('availability')}}
          </span>
        </v-col>
        <v-col cols="9">
          <v-progress-linear
            v-model="lineSummary.a.percentage"
            height="25"
            background-color="red"
            color="success lighten-2"
          >
          </v-progress-linear>
        </v-col>
      </v-row>
      <v-row no-gutters>
        <v-spacer></v-spacer>
        <v-col cols="5">
          <span :style="`font-size: calc(${scale} * 0.6rem); float:left;`">
            {{lineSummary.a.runtime}} Mins.
          </span>
        </v-col>
        <v-spacer></v-spacer>
        <v-col cols="3">
          <span :style="`font-size: calc(${scale} * 0.6rem); float:right;`">
            {{lineSummary.a.downTime}} Mins.
          </span>
        </v-col>
      </v-row>
      <v-row no-gutters class="mt-2">
        <v-col cols="3">
          <span :style="`font-size: calc(${scale} * 0.6rem);`">
            {{$t('performance')}}
          </span>
        </v-col>
        <v-col cols="9">
          <v-progress-linear
            v-model="lineSummary.p.percentage"
            height="25"
            background-color="red"
            color="success lighten-2"
          >
          </v-progress-linear>
        </v-col>
      </v-row>
      <v-row no-gutters>
        <v-spacer></v-spacer>
        <v-col cols="5">
          <span :style="`font-size: calc(${scale} * 0.6rem); float:left;`">
            {{lineSummary.p.eff}} %
          </span>
        </v-col>
        <v-spacer></v-spacer>
        <v-col cols="3">
          <span :style="`font-size: calc(${scale} * 0.6rem); float:right;`">
            {{lineSummary.p.remaining}} %
          </span>
        </v-col>
      </v-row>
      <v-row no-gutters class="mt-2">
        <v-col cols="3">
          <span :style="`font-size: calc(${scale} * 0.6rem);`">
            {{$t('quality')}}
          </span>
        </v-col>
        <v-col cols="9">
          <v-progress-linear
            v-model="lineSummary.q.percentage"
            height="25"
            background-color="red"
            color="success lighten-2"
          >
          </v-progress-linear>
        </v-col>
      </v-row>
      <v-row no-gutters>
        <v-spacer></v-spacer>
        <v-col cols="5">
          <span :style="`font-size: calc(${scale} * 0.6rem); float:left;`">
            {{lineSummary.q.accepted}}
          </span>
        </v-col>
        <v-spacer></v-spacer>
        <v-col cols="3">
          <span :style="`font-size: calc(${scale} * 0.6rem); float:right;`">
            {{lineSummary.q.rejected}}
          </span>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'LineSummary',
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
    return {
      availability: 100,
      quality: 90,
      performance: 95,
    };
  },
  computed: {
    ...mapState('assemblyDashboard', ['lineSummary']),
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
