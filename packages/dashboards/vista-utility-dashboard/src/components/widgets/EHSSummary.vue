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
        EHS Summary - {{ widgettitle }}
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 0.9rem) calc(${scale} * 0.4rem);
        line-height: normal; height: 90%;`"
    >
      <div class="d-flex justify-space-between" style="height: 100%;">
        <div class="d-flex flex-column justify-space-between">
          <div>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`">
              Near Miss Incidences
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.9rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              {{ missincidences }}
            </div>
          </div>
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            >LTI (Loss To Injury)</div>
            <div
              :style="`font-size: calc(${scale} * 0.9rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              {{ lti }}
            </div>
          </div>
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            >
            First Aid Cases
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.9rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              {{ firstaidcasses }}
            </div>
          </div>
        </div>
        <div class="d-flex flex-column justify-space-between">
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            >
            Total Safe Working HRS
            </div>
            <div
              :style="`font-size: calc(${scale} * 1.2rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              {{ totalsafehrs }}
            </div>
          </div>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  name: 'EHSSummary',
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
      totalsafehrs: '-',
      firstaidcasses: '-',
      lti: '-',
      missincidences: '-',
      timeInterval: null,
    };
  },
  computed: {
    widgettitle() {
      const date = new Date();
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    },
  },
  watch: {},
  mounted() {
    this.fetchData();
    this.timeInterval = setInterval(() => {
      this.fetchData();
    }, 30000);
  },
  beforeDestroy() {
    clearInterval(this.timeInterval);
  },
  methods: {
    ...mapActions('element', ['getRecords']),
    async fetchData() {
      const payload = {
        elementName: 'ehssummary',
      };
      const result = await this.getRecords(payload);
      const data = result[0];
      this.totalsafehrs = data.totalsafehrs;
      this.firstaidcasses = data.firstaidcasses;
      this.lti = data.lti;
      this.missincidences = data.missincidences;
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
