<template>
  <v-card flat dark outlined rounded="lg" height="100%" color="#283B52" class="flex text-uppercase">
    <v-card-title
      :style="`padding: calc(${scale} * 0.4rem)`"
      class="font-weight-bold"
      style="background: #295692;">
      <span :style="`font-size: calc(${scale} * 0.7rem); line-height: normal;`">
        {{ title }}
      </span>
    </v-card-title>
    <v-card-text >
      <v-row no-gutter class="white--text font-weight-bold">
        <v-col cols="7" class="pa-3">
          {{ $t('doverPlantMetricsDashboard.stages') }}
        </v-col>
        <v-col class="pa-3" >
          {{ $t('doverPlantMetricsDashboard.safeToStart') }}
        </v-col>
      </v-row>
      <v-row class="white--text" v-for="row in data" :key="row.machinename">
        <v-col cols="8" class="px-2 py-0">
          {{ row.machinename }}
        </v-col>
        <v-col class="px-2 py-0" :class="getColor(row)">
          <span v-if="row.value">
            YES
          </span>
          <span v-else>
            NO
          </span>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'MultiColumnChart',
  props: {
    title: {
      type: String,
      required: true,
    },
    scale: {
      type: Number,
      default: 2,
    },
    data: {
      type: Array,
    },
  },
  data() {
    return {
      uuid: 's',
    };
  },
  computed: {
    ...mapState('helper', ['isFullscreen']),
  },
  beforeDestroy() {
    clearInterval(this.interval);
  },
  watch: {
    isFullscreen() {
      if (this.isFullscreen) {
        this.createUUID();
      } else {
        this.createUUID();
      }
    },
    scale() {
      this.createUUID();
    },
  },
  methods: {
    getColor(row) {
      if (row.value) {
        return 'success';
      }
      return 'error';
    },
    createUUID() {
      /* eslint-disable */
      var dt = new Date().getTime();
      var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = (dt + Math.random() * 16) % 16 | 0;
        dt = Math.floor(dt / 16);
        return (c == 'x' ? r : (r & 0x3 | 0x8)).toString(16);
      });
      this.uuid = uuid;
    },
  },
};
</script>

<style scoped>
.dataRow{
  margin: 0px;
  padding: 0px;
}
</style>
