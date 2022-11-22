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
        <div :style="`font-size: calc(${scale} * 0.8rem); margin-bottom: 1%;`">
          {{$t('downtimeSince')}}
        </div>
      </v-row>
      <v-row no-gutters>
        <div :style="`font-size: calc(${scale} * 0.8rem); margin-bottom: 1%; color: #ffffff;`">
          100
        </div>
      </v-row>
      <v-row no-gutters class="mt-2">
        <div :style="`font-size: calc(${scale} * 0.8rem); margin-bottom: 1%;`">
          {{$t('downtimeReason')}}
        </div>
      </v-row>
      <v-row no-gutters>
        <div :style="`font-size: calc(${scale} * 0.8rem); margin-bottom: 1%; color: #ffffff;`">
          No Reason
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
