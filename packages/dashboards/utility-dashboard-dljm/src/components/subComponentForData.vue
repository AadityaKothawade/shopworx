<template>
  <div style="height: 100%">
    <div>
      loading ....
    </div>
    <v-container fluid class="pa-0" v-resize="onResize">
      <div style="margin: 0 auto" :style="`height: ${height}px; width: ${width}px;`">
        <v-row style="height: 90%; padding: 20px 14px 0px 14px">
          <v-col cols="12" style="padding: 0px">
            <v-window v-model="onboarding" style="height: 100%">
              <v-window-item
                v-for="(details, i) in compData"
                :key="`subSlide-${i}`"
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
                      fontSize: `calc(${scale} * 0.8rem)`,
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
                        :style="`height:calc(${scale} * 2rem)`"
                        src="../assets/flagIcons/alertLight.png"
                        alt=""
                        srcset=""
                      />
                     </span>
                    <span v-if="value.ImageType == imageTypes.FLAGS">
                      <img
                        v-if="value.value === 1"
                        :style="`height:calc(${scale} * 2rem)`"
                        src="../assets/flagIcons/greenSwitchDrak.png"
                        alt=""
                        srcset=""
                      />
                      <img
                        v-if="value.value === 0"
                        :style="`height:calc(${scale} * 2rem)`"
                        src="../assets/flagIcons/redSwitchDark.png"
                        alt=""
                        srcset=""
                      />
                    </span>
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
import { mapActions, mapState } from 'vuex';
// import Loading from './loading.vue';
import appConstants from '../appConstants';

export default {
  name: 'subComponentForData',
  // components: {
  //   Loading,
  // },
  props: {
    compData: {
      type: Object,
      default: null,
    },

  },
  data() {
    return {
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
    };
  },
  computed: {
    ...mapState('dljmUtilityDashboard', ['config', 'slideInterval']),
    dashboardTitle() {
      if (this.config.dashboardTitle) {
        return `${this.config.dashboardTitle}`;
      }
      return 'EMS Dashboard';
    },
  },
  async mounted() {
    this.onResize();
    this.autoslide();
  },
  // watch: {
  //   slideInterval() {
  //     this.autoslide();
  //   },
  // },
  destroyed() {
    clearInterval(this.currentimeinterval);
  },
  methods: {
    ...mapActions(['getDashboardReport', 'getFileData']),
    getImgUrl(imagename) {
      // eslint-disable-next-line
      return require(`../assets/layout/${imagename}`);
    },
    autoslide() {
      clearInterval(this.slidetimeInterval);
      this.slidetimeInterval = setInterval(() => {
        this.next();
      }, (this.slideInterval / Object.keys(this.compData).length) * 1000);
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
  },
};
</script>

<style>
.paddingRight {
  padding-right: 8px;
}
</style>
