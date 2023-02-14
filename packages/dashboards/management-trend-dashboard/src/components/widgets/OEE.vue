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
        M78 OEE - February 2023
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem); line-height: normal;`"
    >
      <div class="d-flex justify-space-between">
        <div class="d-flex flex-column justify-space-between">
          <div>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 10%;`">
              Utilization
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.9rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              0%
            </div>
          </div>
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 10%;`"
            >Efficiency</div>
            <div
              :style="`font-size: calc(${scale} * 0.9rem); color: #ff0000;`"
              class="font-weight-bold"
            >
              0%
            </div>
          </div>
        </div>
        <div class="d-flex flex-column justify-space-between">
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 10%;`"
            >
            Quality
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.9rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              0%
            </div>
          </div>
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 10%;`"
            >Yield</div>
            <div
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff;`"
              class="font-weight-bold"
            >
              0%
            </div>
          </div>
        </div>
        <div>
          <div
            :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 10%;`"
            class="text-center"
          >
            OEE
          </div>
          <v-progress-circular
            :size="99 * scale"
            :value="0"
            rotate="-90"
            width="12"
            color="success lighten-2"
            :style="`margin-top: calc(${scale} * 0.1rem);`"
          >
          <span
            class="font-weight-medium"
            :style="`font-size: calc(${scale} * 0.9rem); color: #fff;`"
          >0%</span>
          </v-progress-circular>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapState, mapActions } from 'vuex';

export default {
  name: 'OEEWidget',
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
  computed: {
    ...mapState('user', ['activeSite']),
  },
  watch: {
    activeSite() {
      this.fetchData();
    },
  },
  mounted() {
    if (this.activeSite) {
      this.fetchData();
    }
  },
  methods: {
    ...mapActions('report', ['executeReport']),
    async fetchData(reportName, trendType) {
      const daterange = this.getDateRange(trendType);
      const payload = {
        siteid: this.activeSite,
        ...daterange,
      };
      const response = await this.executeReport({
        reportName,
        payload,
      });
      return response;
    },
  },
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
