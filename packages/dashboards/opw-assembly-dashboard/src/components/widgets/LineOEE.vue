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
      class="font-weight-bold d-flex justify-space-between"
      style="background: #85E783; line-height: normal;"
    >
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
        {{$t('lineOEE')}}
      </span>
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
        Running
      </span>
    </v-card-title>
    <v-card-text
      style="line-height: normal;"
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem);`"
    >
    <v-row no-gutters>
      <v-col cols="6">
        <v-row no-gutters>
          <div :style="`font-size: calc(${scale} * 0.8rem); margin-bottom: 1%;`">
            {{$t('availability')}}
          </div>
        </v-row>
        <v-row no-gutters>
          <div :style="`font-size: calc(${scale} * 0.9rem); margin-bottom: 1%; color: #ffffff;`">
            {{lineOEE.a}} %
          </div>
        </v-row>
        <v-row no-gutters class="mt-2">
          <div :style="`font-size: calc(${scale} * 0.8rem); margin-bottom: 1%;`">
            {{$t('performance')}}
          </div>
        </v-row>
        <v-row no-gutters>
          <div :style="`font-size: calc(${scale} * 0.9rem); margin-bottom: 1%; color: #ffffff;`">
            {{lineOEE.p}} %
          </div>
        </v-row>
        <v-row no-gutters class="mt-2">
          <div :style="`font-size: calc(${scale} * 0.8rem); margin-bottom: 1%;`">
            {{$t('quality')}}
          </div>
        </v-row>
        <v-row no-gutters>
          <div :style="`font-size: calc(${scale} * 0.9rem); margin-bottom: 1%; color: #ffffff;`">
            {{lineOEE.q}} %
          </div>
        </v-row>
      </v-col>
      <v-col cols="6">
        <div>
          <div
            :style="`font-size: calc(${scale} * 0.8rem); margin-bottom: 5%;`"
            class="text-left"
          >
            {{$t('oee')}}
          </div>
          <v-progress-circular
            :size="99 * scale"
            :value="lineOEE.oee"
            rotate="-90"
            width="12"
            color="success lighten-2"
            :style="`margin-top: calc(${scale} * 0.1rem);`"
          >
            <span class="font-weight-medium" style="color: #fff;">{{lineOEE.oee}}%</span>
          </v-progress-circular>
        </div>
      </v-col>
    </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'LineOEE',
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
    ...mapState('assemblyDashboard', ['lineOEE']),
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
