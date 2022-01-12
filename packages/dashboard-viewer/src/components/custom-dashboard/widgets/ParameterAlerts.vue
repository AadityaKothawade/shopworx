<template>
  <div style="position: relative">
    <h1 :style="`font-size: calc(${scale} * 1rem);`">
      {{ data.title }}
    </h1>

    <!-- <widget-loading :scale="scale" v-if="loading" /> -->

    <v-card flat rounded="lg" style="height: 100%">
      <v-card-text class="pa-0">
        <v-timeline dense align-left>
          <v-slide-x-reverse-transition group hide-on-leave>
            <v-timeline-item
              v-for="item in items"
              :color="item.color"
              :key="item.id"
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
                Overheating Detected: T530310200990948 is 0.000 % is a probable
                bad part produced...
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
      interval: null,
      uuid: null,
      items: [
        {
          id: 1,
          color: 'info',
          icon: ICONS.info,
        },
        {
          id: 2,
          color: 'warning',
          icon: ICONS.warning,
        },
        {
          id: 3,
          color: 'error',
          icon: ICONS.error,
        },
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

  beforeMount() {
  },

  beforeDestroy() {
    this.stop();
  },

  created() {
    this.start();
  },

  mounted() {
    this.createUUID();
    this.checkData = JSON.stringify({ ...this.data });
    // this.fetchParameter();
  },

  methods: {
    ...mapActions('dashboard', ['getParameter']),
    ...mapActions('element', ['getRecordsByTags']),
    addEvent() {
      let { color } = this.genAlert();
      const { icon } = this.genAlert();

      const previousColor = this.items[0].color;

      while (previousColor === color) {
        color = this.genColor();
      }

      this.items.unshift({
        id: (this.nonce += 1),
        color,
        icon,
      });

      if (this.nonce > 3) {
        this.items.pop();
      }
    },
    genAlert() {
      const color = this.genColor();

      return {
        color,
        icon: this.genIcon(color),
      };
    },
    genColor() {
      return COLORS[Math.floor(Math.random() * 3)];
    },
    genIcon(color) {
      return ICONS[color];
    },
    start() {
      this.interval = setInterval(this.addEvent, 5000);
    },
    stop() {
      clearInterval(this.interval);
      this.interval = null;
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