<template>
  <div style="position: relative">
    <h1 :style="`font-size: calc(${scale} * 1rem);`">
      {{ data.title }}
    </h1>

    <!-- <widget-loading :scale="scale" v-if="loading" /> -->

    <v-card flat rounded="lg" style="height: 100%" v-if="alerts.length > 0">
      <v-card-text class="pa-0">
        <v-timeline dense align-left>
          <v-slide-x-reverse-transition group hide-on-leave>
            <v-timeline-item
              v-for="item in alerts"
              :color="item.color"
              :key="item._id"
              small
              fill-dot
              :style="`padding-bottom: calc(${scale} * 0.1rem);`"
            >
              <v-alert
                :value="true"
                :color="item.color"
                :icon="item.icon"
                class="white--text"
                :height="80 * scale"
                :style="`
                  font-size: calc(${scale} * 0.8rem);
                  line-height: 1.3;
                  margin-bottom: calc(${scale} * 2.1rem);
                  padding: calc(${scale} * 1rem);
                `"
              >
                {{ item.parametername }}
                for substation
                {{ item.substationName }} has been
                {{ item.operator | operator }} than
                {{ item.threshold }} at {{ item.onTime | dateFormat }}.
                Current value: {{ item.actualvalue }}
              </v-alert>
            </v-timeline-item>
          </v-slide-x-reverse-transition>
        </v-timeline>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import DateRangeSelector from '@/components/custom-dashboard/other/DateRangeSelector.vue';
import WidgetLoading from '@/components/custom-dashboard/other/WidgetLoading.vue';

const COLORS = ['info', 'warning', 'error'];
const ICONS = {
  info: 'mdi-information',
  warning: 'mdi-alert',
  error: 'mdi-alert-circle',
};

/* eslint-disable */
export default {
  name: 'parameter-alerts-widget',
  props: ['data', 'scale', 'render'],
  components: {
    DateRangeSelector,
    WidgetLoading,
  },
  data() {
    return {
      uuid: null,
      alerts: [
        // {
        //   id: 1,
        //   color: 'info',
        //   icon: ICONS.info,
        // },
        // {
        //   id: 2,
        //   color: 'warning',
        //   icon: ICONS.warning,
        // },
        // {
        //   id: 3,
        //   color: 'error',
        //   icon: ICONS.error,
        // },
      ],
      nonce: 2,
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
    this.fetchAlerts();
    this.sseInit();
  },

  methods: {
    ...mapActions('report', ['executeReport']),
    async fetchAlerts() {
      // const payload = {
      //   substationVal: this.data.config.substation.id,
      //   parameterVal: this.data.config.tag.name,
      // };
      const payload = {
        substationVal: 1, // Todo: hardcoded need to replace
        parameterVal: ['temperature'],
      };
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
      this.sseClient = new EventSource('http://localhost:3000/sse/process');
      this.readyState = this.sseClient.readyState;
      this.sseClient.onopen = () => {
        if (this.timeout != null) {
          clearTimeout(this.timeout);
        }
      };
      const substationid = this.data.config.substation.id;
      this.sseClient.addEventListener(substationid, (e) => {
        this.readyState = e.target.readyState;
        const eventData = JSON.parse(JSON.parse(e.data));
        if (this.data.config.parameter.find((e) => e.name === eventData.parametername)) {
          this.setEventData(eventData);
        }
      });

      this.sseClient.onerror = (event) => {
        this.readyState = event.target.readyState;
        this.sseClient.close();
        this.reconnectSse();
      };
    },
    setEventData(data) {
      const value = {
        substationName: this.data.config.substation.description,
        color: 'warning',
        icon: ICONS.warning,
      ...data
      };
      this.alerts.unshift(value);
      if (this.alerts.length > 4) {
        this.alerts.pop();
      }
    },

    // addEvent() {
    //   let { color } = this.genAlert();
    //   // const { icon } = this.genAlert();

    //   const previousColor = this.alerts[0].color;

    //   while (previousColor === color) {
    //     color = this.genColor();
    //   }

    //   this.alerts.unshift({
    //     _id: (this.nonce += 1),
    //     substationName: this.data.config.substation.description,
    //     color: 'error',
    //     icon: ICONS.error,
    //     onTime: new Date().getTime(),
    //   });

    //   if (this.nonce > 2) {
    //     this.alerts.pop();
    //   }
    // },
    // genAlert() {
    //   const color = this.genColor();

    //   return {
    //     color,
    //     icon: this.genIcon(color),
    //   };
    // },
    // genColor() {
    //   return COLORS[Math.floor(Math.random() * 3)];
    // },
    // genIcon(color) {
    //   return ICONS[color];
    // },
    // start() {
    //   this.interval = setInterval(this.addEvent, 5000);
    // },
    // stop() {
    //   clearInterval(this.interval);
    //   this.interval = null;
    // },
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
<style>
.v-timeline--dense .v-timeline-item__body {
  max-width: calc(100% - 40px);
}
.v-timeline-item__divider {
  min-width: 40px;
}
.v-application--is-ltr .v-timeline--dense:not(.v-timeline--reverse):before {
  left: 20px;
}
</style>