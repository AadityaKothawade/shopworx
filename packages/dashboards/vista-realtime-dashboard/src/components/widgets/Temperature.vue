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
        Temperature
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem); line-height: normal;`"
    >
      <div class="d-flex h-full justify-space-between">
        <div
          style="width: 49%; border-right: 1px solid #BFC5CB;"
          class="d-flex flex-column justify-space-between h-full"
          :style="`font-size: calc(${scale} * 0.7rem);`"
        >
          <div>
            <div style="margin-bottom: 1%;">Chiller Temp 1 (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              {{ temp1 }}
            </div>
          </div>
          <div>
            <div style="margin-bottom: 1%;">Chiller Temp 2 (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              {{ temp2 }}
            </div>
          </div>
          <div>
            <div style="margin-bottom: 1%;">Chiller Temp 3 (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #ffffff;`"
            >
              {{ temp3 }}
            </div>
          </div>
        </div>
        <div
          style="width: 49%;"
          class="d-flex flex-column justify-space-between h-full"
          :style="`font-size: calc(${scale} * 0.7rem);`"
        >
          <div>
            <div style="margin-bottom: 1%;">Process Hall Temp 1 (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              {{ htemp1 }}
            </div>
          </div>
          <div>
            <div style="margin-bottom: 1%;">Air Curtain Temp 2 (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              {{ htemp2 }}
            </div>
          </div>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'Temperature',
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
      timeout: null,
      sseClient: null,
      readyState: null,
      temp1: 0,
      temp2: 0,
      temp3: 0,
      htemp1: 0,
      htemp2: 0,
    };
  },
  computed: {},
  watch: {},
  mounted() {
    this.sseInit();
  },
  methods: {
    sseInit() {
      this.sseClient = new EventSource('/sse/process');
      // this.sseClient = new EventSource('http://localhost:3000/sse/process');
      this.readyState = this.sseClient.readyState;
      this.sseClient.onopen = () => {
        if (this.timeout != null) {
          clearTimeout(this.timeout);
        }
      };
      const substationid = 'substation-2';
      this.sseClient.addEventListener(substationid, (e) => {
        this.readyState = e.target.readyState;
        const eventData = JSON.parse(JSON.parse(e.data));
        this.setEventData(eventData);
      });

      this.sseClient.onerror = (event) => {
        this.readyState = event.target.readyState;
        this.sseClient.close();
        this.reconnectSse();
      };
    },
    reconnectSse() {
      let sseOK = false;
      if (this.sseClient === null) {
        sseOK = false;
      } else {
        sseOK = (this.sseClient.readyState !== EventSource.CLOSED);
      }
      this.readyState = this.sseClient.readyState;
      if (!sseOK) {
        this.sseInit();
      }
    },
    setEventData(data) {
      if (data.parametername === 'chillertemp1') {
        this.temp1 = data.value;
      }
      if (data.parametername === 'chillertemp2') {
        this.temp2 = data.value;
      }
      if (data.parametername === 'chillertemp3') {
        this.temp3 = data.value;
      }
      if (data.parametername === 'processhalltemp1') {
        this.htemp1 = data.value;
      }
      if (data.parametername === 'aircurtaintemp2') {
        this.htemp2 = data.value;
      }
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
