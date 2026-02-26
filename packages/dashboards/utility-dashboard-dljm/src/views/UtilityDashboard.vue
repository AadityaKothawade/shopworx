<template>
  <div style="height: 100%">
    <!-- <BaseLoading v-if="loading" /> -->
    <div v-if="loading">
      Loading ...
    </div>
    <v-container fluid class="pa-0" v-resize="onResize" v-if="!loading">
      <div style="margin: 0 auto" :style="`height: ${height}px; width: ${width}px;`">
        <v-row style="height: 90%; padding: 20px 14px 0px 14px" v-if="layoutDetails.length">
          <v-col cols="12" style="padding: 0px">
            <v-window v-model="onboarding" style="height: 100%">
              <v-window-item
                v-for="(details, i) in layoutDetails"
                :key="`slide-${i}`"
                class="h-full"
              >
                <img :src="getImgUrl(details.imagename)" width="100%" height="auto" />
                <template v-for="(parameter, paramkey) in details.parameters">
                  <div
                    v-for="(value, key, i) in parameter"
                    :key="`${key}-${i}-${paramkey}`"
                    style="text-align: center"
                    :style="{
                      top: value.top,
                      left: value.left,
                      width: value.width,
                      color: value.color,
                      height: value.height,
                      position: value.position,
                      background: value.background,
                      fontSize: `calc(${scale} * 1.2rem)`,
                    }"
                  >
                    <span
                      v-if="value.ImageType == imageTypes.TEMPERATURE"
                      style="display: inline-flex"
                    >
                      <!-- {{ getImage() }} -->
                      <img
                        v-if="value.value < 90"
                        :style="`height:calc(${scale} * 1.7rem)`"
                        src="../assets/flagIcons/TemperatureLight.png"
                        alt=""
                        srcset=""
                      />
                      <img
                        v-if="value.value > 80"
                        :style="`height:calc(${scale} * 1.7rem)`"
                        src="../assets/flagIcons/Temperature.png"
                        alt=""
                        srcset=""
                      />
                      {{ value.value }}
                    </span>
                    <span
                      v-if="value.ImageType == imageTypes.MATERIALLEVEL"
                      style="display: inline-flex"
                    >
                      <img
                        v-if="value.value < 80"
                        :style="`height:calc(${scale} * 1.7rem)`"
                        src="../assets/flagIcons/materialLevelLight.png"
                        alt=""
                        srcset=""
                      />
                      <img
                        v-if="value.value > 90"
                        :style="`height:calc(${scale} * 1.7rem)`"
                        src="../assets/flagIcons/materialLevelDark.png"
                        alt=""
                        srcset=""
                      />
                    </span>
                    <span
                      v-if="value.ImageType == imageTypes.PRESSURE"
                      style="display: inline-flex"
                    >
                      <img
                        v-if="value.value < 2"
                        class="paddingRight"
                        :style="`height:calc(${scale} * 1.7rem)`"
                        src="../assets/flagIcons/pressureLight.png"
                        alt=""
                        srcset=""
                      />
                      <img
                        v-if="value.value > 5"
                        class="paddingRight"
                        :style="`height:calc(${scale} * 1.7rem)`"
                        src="../assets/flagIcons/pressureDark.png"
                        alt=""
                        srcset=""
                      />
                      {{ value.value }}
                    </span>
                    <span v-if="value.ImageType == imageTypes.LEVEL" style="display: inline-flex">
                      <img
                        v-if="value.value == 1"
                        :style="`height:calc(${scale} * 1.7rem)`"
                        src="../assets/flagIcons/waterLight.png"
                        alt=""
                        srcset=""
                      />
                      <img
                        v-if="value.value == 0"
                        :style="`height:calc(${scale} * 1.7rem)`"
                        src="../assets/flagIcons/waterDark.png"
                        alt=""
                        srcset=""
                      />
                    </span>
                    <span v-if="value.ImageType == imageTypes.ENERGY" style="display: inline-flex">
                      <img
                        class="paddingRight"
                        :style="`height:calc(${scale} * 1.7rem)`"
                        src="../assets/flagIcons/energyDark.png"
                        alt=""
                        srcset=""
                      />
                      {{ value.value }}
                    </span>
                    <span v-if="value.ImageType == imageTypes.ALERT">
                      <img
                        v-if="value.value == true"
                        :style="`height:calc(${scale} * 1.7rem)`"
                        src="../assets/flagIcons/alertDark.png"
                        alt=""
                        srcset=""
                      />
                      <img
                        v-if="value.value == false"
                        :style="`height:calc(${scale} * 1.7rem)`"
                        src="../assets/flagIcons/alertLight.png"
                        alt=""
                        srcset=""
                      />
                    </span>
                    <span v-if="value.ImageType == imageTypes.FLAGS">
                      <img
                        v-if="value.value === 1"
                        :style="`height:calc(${scale} * 1.7rem)`"
                        src="../assets/flagIcons/greenSwitchDrak.png"
                        alt=""
                        srcset=""
                      />
                      <img
                        v-if="value.value === 0"
                        :style="`height:calc(${scale} * 1.7rem)`"
                        src="../assets/flagIcons/redSwitchDark.png"
                        alt=""
                        srcset=""
                      />
                    </span>
                  </div>
                </template>
                <template>
                  <div v-if="details.parameters.subComponent">
                    <subComponent class="test" :compData="details.parameters.subComponent"/>
                  </div>
                </template>
              </v-window-item>
            </v-window>
          </v-col>
        </v-row>
      </div>
    </v-container>
  </div>
</template>

<script>
/* eslint-disable */
import {
  mapActions,
  mapMutations,
  mapState,
  mapGetters,
} from 'vuex';
// import BaseLoading from '../components/base/loading.vue';
import appConstants from '../appConstants';
import subComponent from '../components/subComponentForData.vue';

export default {
  name: 'UtilityDashboard',
  components: {
    // BaseLoading,
    subComponent,
  },
  data() {
    return {
      suComponentsModal: 0,
      imageTypes: appConstants.imageTypes,
      now: '',
      scale: 0,
      width: 0,
      height: 0,
      summary: {},
      mapdata: [],
      robotdata: [],
      onboarding: 0,
      ratio: 16 / 9,
      loading: false,
      interval: null,
      machinelist: [],
      machinenames: [],
      currentimeinterval: null,
      actuallayout: [],
      sseClient: null,
      readyState: null,
      layoutDetails: [],
      slidetimeInterval: null,
    };
  },
  computed: {
    ...mapState('dljmUtilityDashboard', ['config', 'slideInterval']),
    dashboardTitle() {
      if (this.config.dashboardTitle) {
        return `${this.config.dashboardTitle}`;
      }
      return 'Utility Dashboard';
    },
  },
  async created() {
    await this.fetchData();
  },
  mounted() {
    this.onResize();
    this.sseInit();
  },
  watch: {
    slideInterval(){
      this.autoslide();
    }
  },
  destroyed() {
    clearInterval(this.currentimeinterval);
  },
  methods: {
    ...mapActions('dljmUtilityDashboard', ['fetchConfig','fetchParameters']),
    async fetchData() {
      this.loading = true;
      const result = await this.fetchConfig();
      const parameterData = await this.fetchParameters();
      // logic
      const layoutDetails = result.layout;
      this.loading = false;
    },
    getImgUrl(imagename) {
      // eslint-disable-next-line
      return require(`../assets/layout/${imagename}`);
    },
    getImageSize() {
      return `height:${this.scale}* 0.2rem;`;
    },
    autoslide() {
      clearInterval(this.slidetimeInterval);
      this.slidetimeInterval = setInterval(() => {
        this.next();
      }, this.slideInterval * 1000);
    },
    next() {
      this.onboarding = this.onboarding + 1 === this.length ? 0 : this.onboarding + 1;
    },
    prev() {
      this.onboarding = this.onboarding - 1 < 0 ? this.length - 1 : this.onboarding - 1;
    },
    onResize() {
      const winHeight = window.innerHeight;
      const winWidth = window.innerWidth;

      if (winWidth / this.ratio < winHeight - 40) {
        const height = winWidth / this.ratio;
        const width = height * this.ratio;
        this.width = width - 6;
        this.height = height;
      } else {
        const width = winHeight * this.ratio;
        const height = width / this.ratio;
        this.width = width - 6;
        this.height = height + 10;
      }

      this.$nextTick(() => {
        this.scale = this.width / 1100;
      });
    },
    getImage(type, value) {
      let url;
      switch (type) {
        case 0:
          if (value > 90) {
            url = '../assets/flagIcons/TemperatureLight.png';
          } else if (value < 80) {
            url = '../assets/flagIcons/Temperature.png';
          }
          break;
        case 1:
          if (value > 90) {
            url = '../assets/flagIcons/materialLevelLight.png';
          } else if (value < 80) {
            url = '../assets/flagIcons/materialLevelDark.png';
          }
          break;
        default:
          break;
      }
      return url;
    },
    sseInit() {
      this.sseClient = new EventSource('/sse/process');
      // this.sseClient = new EventSource('http://localhost:3000/sse/process');
      this.readyState = this.sseClient.readyState;
      this.sseClient.onopen = () => {
        if (this.timeout != null) {
          clearTimeout(this.timeout);
        }
      };
      this.sseClient.addEventListener('metervalues', (e) => {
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
    setEventData(data) {
      if (this.layoutDetails) {
        const layoutData = [...this.layoutDetails];
        layoutData.forEach((element, index) => {
          const arr = element.parameters;
          console.log(element);
          Object.keys(arr).forEach((key) => {
            if (key === data.machine) {
              const meterArr = this.layoutDetails[index].parameters[key];
              Object.keys(meterArr).forEach((meterKey) => {
                if (meterKey === data.parameterName) {
                  this.layoutDetails[index].parameters[key][data.parameterName].value = data.value;
                }
              });
            }
          });
        });
      }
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
  },
};
</script>

<style>
.paddingRight {
  padding-right: 8px;
}
.test {
  position: absolute;
  top: 52%;
}
span{
  color: #fff;
}
</style>
