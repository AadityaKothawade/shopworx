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
          style="width: 49%;"
          class="d-flex flex-column justify-space-between h-full"
          :style="`font-size: calc(${scale} * 0.7rem);`"
        >
          <div>
            <div style="margin-bottom: 1%;"> Dock Area (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              {{ dockarea }}
            </div>
          </div>
          <div>
            <div style="margin-bottom: 1%;">Rec. Area (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              {{ receivingarea }}
            </div>
          </div>
          <div>
            <div style="margin-bottom: 1%;">RM Chiller (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #ffffff;`"
            >
              {{ rmchiller }}
            </div>
          </div>
        </div>
        <div
          style="width: 49%;"
          class="d-flex flex-column justify-space-between h-full"
          :style="`font-size: calc(${scale} * 0.7rem);`"
        >
          <div>
            <div style="margin-bottom: 1%;">Proc. Hall 1 (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              {{ prochall1 }}
            </div>
          </div>
          <div>
            <div style="margin-bottom: 1%;">Proc. Hall 2 (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              {{ prochall2 }}
            </div>
          </div>
          <div>
            <div style="margin-bottom: 1%;">Proc. Hall 3 (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              {{ prochall3 }}
            </div>
          </div>
        </div>
        <div
          style="width: 49%;"
          class="d-flex flex-column justify-space-between h-full"
          :style="`font-size: calc(${scale} * 0.7rem);`"
        >
          <div>
            <div style="margin-bottom: 1%;">MSC Area (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              {{ mscarea }}
            </div>
          </div>
          <div>
            <div style="margin-bottom: 1%;">FG Chiller (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              {{ fgchiller }}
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
      dockarea: 0,
      receivingarea: 0,
      rmchiller: 0,
      prochall1: 0,
      prochall2: 0,
      prochall3: 0,
      mscarea: 0,
      fgchiller: 0,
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
      const substationid = 'substation-9';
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
      if (data.parametername === 'Dock Area') {
        this.dockarea = data.value;
      }
      if (data.parametername === 'Receiving Area') {
        this.receivingarea = data.value;
      }
      if (data.parametername === 'RM Chiller') {
        this.rmchiller = data.value;
      }
      if (data.parametername === 'Proc. Hall 1') {
        this.prochall1 = data.value;
      }
      if (data.parametername === 'Proc. Hall 2') {
        this.prochall2 = data.value;
      }
      if (data.parametername === 'Proc. Hall 3') {
        this.prochall3 = data.value;
      }
      if (data.parametername === 'MSC Area') {
        this.mscarea = data.value;
      }
      if (data.parametername === 'FG Chiller') {
        this.fgchiller = data.value;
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
