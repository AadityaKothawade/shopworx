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
        Alert
      </span>
    </v-card-title>
    <v-card-text
      v-for="item in alerts"
      :color="item.color"
      :key="item.id"
      style="line-height: normal; color: #fff;"
      :style="`padding: calc(${scale} * 0.7rem) calc(${scale} * 0.4rem);`"
    >
      <div
        class="font-weight-bold"
        :style="`font-size: calc(${scale} * 0.9rem);`"
      >
        {{item.message}}
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapState, mapActions } from 'vuex';

// const COLORS = ['info', 'warning', 'error'];
const ICONS = {
  info: 'mdi-information',
  warning: 'mdi-alert',
  error: 'mdi-alert-circle',
};

/* eslint-disable */
export default {
  name: 'parameter-alerts-widget',
  props: ['data', 'scale', 'render'],
  components: {},
  data() {
    return {
      uuid: null,
      alerts: [],
      nonce: 1,
      loading: false,
      sseClient: null,
    };
  },
  watch: {
    render() {
      if (this.render && this.checkData !== JSON.stringify(this.data)) {
        this.createUUID();
      }
    },
    isMobile() {
      this.createUUID();
    },
  },
  computed: {
    ...mapState('helper', ['isDark']),
    ...mapState('dashboard', ['parameter']),
    isMobile() {
      return this.$vuetify.breakpoint.smAndDown;
    },
  },
  filters: {
    dateFormat(value) {
      const time = new Date(value);
      const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(time);
      const month = new Intl.DateTimeFormat('en', { month: 'short' }).format(time);
      const date = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(time);
      const day = new Intl.DateTimeFormat('en', { weekday: 'short' }).format(time);
      const hour = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false }).format(time);
      return `${day} ${month} ${date}, ${year} ${hour}`;
    },
    operator(value) {
      if (value === 'greaterThan') {
        return 'above';
      }
      return 'below';
    }
  },
  beforeMount() {
  },

  beforeDestroy() {
    if (this.sseClient) {
      this.sseClient.close();
    }
  },

  created() {
  },

  mounted() {
    this.createUUID();
    this.checkData = JSON.stringify({ ...this.data });
    // this.fetchAlerts();
    this.sseInit();
  },

  methods: {
    ...mapActions('report', ['executeReport']),
    async fetchAlerts() {
      const payload = {
        substationVal: this.data.config.substation.id,
        parameterVal: this.data.config.tag.name,
      };
      // const payload = {
      //   substationVal: 1, // Todo: hardcoded need to replace
      //   parameterVal: ['temperature'],
      // };
      const response = await this.executeReport({reportName: 'parameteralertwidget', payload});
      if(response) {
        const parse = JSON.parse(response);
        this.alerts = parse.reportData.map((alert) => {
          return {
            substationName: this.data.config.substation.description,
            color: 'warning',
            icon: ICONS.warning,
          ...alert
          }
        });
      }
    },
    sseInit() {
      this.sseClient = new EventSource('/notification');
      this.readyState = this.sseClient.readyState;
      this.sseClient.onopen = () => {
        if (this.timeout != null) {
          clearTimeout(this.timeout);
        }
      };
      this.sseClient.addEventListener('notification', (e) => {
        this.readyState = e.target.readyState;
        const eventData = JSON.parse(JSON.parse(e.data));
        if (this.data.config.parameter.find((e) => (e.name === eventData.meta.parametername))) {
          this.setEventData(eventData);
        }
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
      const value = {
        id: this.nonce,
        substationName: this.data.config.substation.name,
        color: 'warning',
        icon: ICONS.warning,
      ...data
      };
      this.alerts.unshift(value);
      if (this.alerts.length > 4) {
        this.alerts.pop();
      }
      this.nonce++;
    },
    createUUID() {
      var dt = new Date().getTime();
      var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(
        /[xy]/g,
        function (c) {
          var r = (dt + Math.random() * 16) % 16 | 0;
          dt = Math.floor(dt / 16);
          return (c == 'x' ? r : (r & 0x3) | 0x8).toString(16);
        }
      );
      this.uuid = uuid;
      this.checkData = JSON.stringify({ ...this.data });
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
