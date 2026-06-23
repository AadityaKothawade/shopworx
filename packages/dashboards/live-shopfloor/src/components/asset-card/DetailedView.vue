<template>
  <v-responsive
    :max-height="dense ? '100%' : 274"
    :min-height="dense ? '100%' : 274"
    :min-width="dense ? '100%' : 411"
    :style="dense ? 'height: 100%; max-height: 100%;' : ''"
  >
    <v-card
      flat
      outlined
      :class="['flex d-flex flex-column', { 'detailed-view-dense': dense }]"
      style="height: 100%; max-height: 100%;"
      rounded="lg"
      v-if="machine"
      dark
      :color="`${color} darken-2`"
    >
      <v-card-title class="headline font-weight-medium justify-space-between pb-0">
        <div>
          {{ machine.machinename }}
        </div>
        <div>
          {{ showOperatorName }}
        </div>
      </v-card-title>

      <v-window
        v-model="card"
        v-if="machineStat === 'NOPLAN' ? false : machine.production.length"
        class="px-4"
      >
        <v-window-item v-for="(prod, n) in machine.production" :key="n">
          <div
            :class="`d-inline-block text-truncate pt-2 title font-weight-regular
             ${color}--text text--lighten-4`"
            class="prod-name-width"
          >
            {{ prod.partname }} - {{ prod.color ? prod.color: '' }}
          </div>
          <span class="float-right">
            <span :class="`display-1 ${color}--text text--lighten-4 font-weight-medium`">
              {{ prod.produced || 0 }}
            </span>
            <span :class="`title ${color}--text text--lighten-4`">/{{ prod.timeTarget }}</span>
          </span>
          <v-progress-linear
            :color="`${color} lighten-2`"
            :value="(prod.produced/prod.timeTarget)* 100"
            class="prod-progress"
          ></v-progress-linear>
        </v-window-item>
      </v-window>

      <div class="d-flex justify-space-between flex-grow-1 px-4 mt-2">
        <div class="left-stats-col" style="width: 60%">
          <div v-if="machineStat === 'UP'">
            <v-row no-gutters>
              <v-col v-if="availabilityText" cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4 stat-label`">Availability</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
                ">{{ availabilityText }}</div>
              </v-col>
              <v-col v-if="showWeightPerHour && (!availabilityText || !performanceText)"
               cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4 stat-label`">Weight KG/Hr</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
                ">{{ showWeightPerHour }}</div>
              </v-col>
              <v-col v-if="performanceText" cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4 stat-label`">Performance</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
                ">{{ performanceText }}</div>
              </v-col>
              <v-col v-if="showAcceptedWeightInKgs && (qualityText || showPlannedQuantity)
               && (!availabilityText || !performanceText)" cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4 mt-1 stat-label`
                ">Accepted Weight (in Kgs)</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`"
                >{{ showAcceptedWeightInKgs }}</div>
              </v-col>
            </v-row>
            <v-row no-gutters>
              <v-col v-if="qualityText" cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4 mt-1 stat-label`">Quality</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
                ">{{ qualityText }}</div>
              </v-col>
              <v-col v-if="showPlannedQuantity" cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4 mt-1 stat-label`"
                >Planned Quantity</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
                ">{{ showPlannedQuantity }}</div>
              </v-col>
              <v-col v-if="showWeightPerHour && (!qualityText || !showPlannedQuantity)
               && (availabilityText && performanceText)" cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4 mt-1 stat-label`">Weight KG/Hr</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
                ">{{ showWeightPerHour }}</div>
              </v-col>
              <v-col v-if="showWeightInKgs && (!qualityText || !showPlannedQuantity)
               && (availabilityText || performanceText)" cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4 mt-1 stat-label`">Weight (in Kgs)</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
                ">{{ showWeightInKgs }}</div>
              </v-col>
              <v-col v-if="showAcceptedWeightInKgs && (!qualityText || !showPlannedQuantity)
               && (availabilityText && performanceText)" cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4 mt-1 stat-label`"
                >Accepted Weight (in Kgs)</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
                ">{{ showAcceptedWeightInKgs }}</div>
              </v-col>
            </v-row>
          </div>

          <div v-if="machineStat === 'DOWN'">
            <div :class="`${color}--text text--lighten-4 mt-2 stat-label`">Down since</div>
            <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
            ">{{ getStrictDistance(machine.downsince) }}</div>
            <div :class="`${color}--text text--lighten-4 mt-2 stat-label`">Down reason</div>
            <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
            ">{{ machine.downreason || '-' }}</div>
          </div>

          <div v-if="machineStat === 'NOPLAN'">
            <div :class="`${color}--text text--lighten-4 display-1`">No plan</div>
            <div :class="`${color}--text text--lighten-4 display-1`">available</div>

            <div v-if="missedProduction" class="mt-3">
              <v-chip
                color="#FFB300"
                text-color="black"
                class="font-weight-bold mb-2 blink-chip"
                :title="getMissedTooltip(missedProduction)"
              >
                <v-icon left color="black">mdi-alert-circle-outline</v-icon>
                {{ missedProduction.count }} Missed Production
              </v-chip>
              <div v-if="missedProduction.startTime" :class="`${color}--text text--lighten-4
               stat-label`">
                Started: {{ getDistance(missedProduction.startTime) }}
              </div>
              <div v-if="missedProduction.endTime" :class="`${color}--text text--lighten-4
               stat-label`">
                Last recorded: {{ getDistance(missedProduction.endTime) }}
              </div>
            </div>
          </div>
        </div>

        <div class="d-flex justify-end align-center right-chart-col" style="width: 40%">
          <v-progress-circular
            :size="dense ? 110 : 155"
            :width="dense ? 10 : 12"
            :value="machineStat === 'NOPLAN' ? 0.00 : machine.oee"
            rotate="-90"
            class="mt-2 mr-4 chart-component"
            :color="`${color} lighten-4`"
          >
            <span class="display-1 font-weight-medium">
              {{ machineStat === 'NOPLAN' ? '0.00%' : oeeText }}
            </span>
          </v-progress-circular>
        </div>
      </div>

      <v-card-actions class="mt-auto px-4 pb-3 footer-actions" style="position: static;">
        <div>
          <v-icon class="power-icon" color="white"
           :style="{ backgroundColor: 'grey', marginLeft:'4px' }">
            {{ eaIndication ? 'mdi-checkbox-marked-circle' : 'mdi-close-circle' }}
          </v-icon>
        </div>
        &nbsp;&nbsp;Last update {{ lastUpdate }}
      </v-card-actions>
    </v-card>
  </v-responsive>
</template>

<script>
import { mapState } from 'vuex';
import { timeDistance, distanceInWordsToNow } from '@shopworx/services/util/date.service';

export default {
  name: 'DetailView',
  props: {
    machine: { type: Object },
    devices: { type: Array },
    machineStatus: { type: Array },
    dense: { type: Boolean, default: false },
  },
  inject: ['theme'],
  data() {
    return {
      card: 0,
      interval: null,
      cardInterval: null,
      lastUpdate: '',
    };
  },
  computed: {
    ...mapState('shopfloor', ['selectedFields', 'currentTime']),
    showOperatorName() {
      if (this.machine) {
        const { operatorname } = this.machine;
        const fields = this.getSelectedFields();
        const allFields = Array.isArray(fields) ? fields : [fields];
        if (allFields && allFields.length > 0) {
          const index = allFields.findIndex((obj) => obj === 'operatorname');
          if (index >= 0) {
            const operator = operatorname !== undefined || '' ? operatorname : '';
            return operator;
          }
        }
      }
      return '';
    },
    showWeightPerHour() {
      if (this.machine) {
        const fields = this.getSelectedFields();
        const { weightperhour } = this.machine;
        const allFields = Array.isArray(fields) ? fields : [fields];
        if (allFields && allFields.length > 0) {
          const index = allFields.findIndex((obj) => obj === 'weightperhour');
          if (index >= 0) {
            const weightHour = weightperhour !== undefined || '' || Infinity ? weightperhour.toFixed(2) : '';
            return weightHour;
          }
        }
      }
      return '';
    },
    showWeightInKgs() {
      if (this.machine) {
        const fields = this.getSelectedFields();
        const { weightinkgs } = this.machine;
        const allFields = Array.isArray(fields) ? fields : [fields];
        if (allFields && allFields.length > 0) {
          const index = allFields.findIndex((obj) => obj === 'weightinkgs');
          if (index >= 0) {
            const weightKg = weightinkgs !== undefined || '' || Infinity ? weightinkgs.toFixed(2) : '';
            return weightKg;
          }
        }
      }
      return '';
    },
    showAcceptedWeightInKgs() {
      if (this.machine) {
        const fields = this.getSelectedFields();
        const { acceptedweightinkgs } = this.machine;
        const allFields = Array.isArray(fields) ? fields : [fields];
        if (allFields && allFields.length > 0) {
          const index = allFields.findIndex((obj) => obj === 'acceptedweightinkgs');
          if (index >= 0) {
            const weightKg = acceptedweightinkgs !== undefined || '' || Infinity ? acceptedweightinkgs.toFixed(2) : '';
            return weightKg;
          }
        }
      }
      return '';
    },
    showPlannedQuantity() {
      if (this.machine) {
        const { plannedquantity } = this.machine;
        const fields = this.getSelectedFields();
        const allFields = Array.isArray(fields) ? fields : [fields];
        if (allFields && allFields.length > 0) {
          const index = allFields.findIndex((obj) => obj === 'plannedquantity');
          if (index >= 0) {
            const quantity = plannedquantity !== undefined || '' ? plannedquantity : '';
            return quantity;
          }
        }
      }
      return '';
    },
    eaIndication() {
      let eaIndicate = false;
      if (this.machine && this.devices && this.devices.length) {
        const machineeaid = this.machine && this.machine.eaid && this.machine.eaid.split('_')[0];
        const findDevice = this.devices.find((obj) => obj.deviceid === machineeaid);
        if (findDevice && Object.keys(findDevice).length) {
          eaIndicate = true;
        } else {
          eaIndicate = false;
        }
      }
      return eaIndicate;
    },
    color() {
      let color = '';
      let machinestat = '';
      if (this.machine && this.machineStatus && this.machineStatus.length) {
        const { machinename, machinestatus } = this.machine;
        const findMachine = this.machineStatus.find((obj) => obj.machinename === machinename);
        if (findMachine && Object.keys(findMachine).length) {
          if (findMachine.status === 'noPlan') {
            machinestat = 'NOPLAN';
          } else {
            machinestat = machinestatus;
          }
        } else {
          machinestat = machinestatus;
        }
        if (machinestat === 'UP') {
          color = 'success';
        } else if (machinestat === 'DOWN') {
          color = 'error';
        } else if (machinestat === 'NOPLAN') {
          color = 'info';
        }
      } else if (this.machine) {
        const { machinestatus } = this.machine;
        if (machinestatus === 'UP') {
          color = 'success';
        } else if (machinestatus === 'DOWN') {
          color = 'error';
        } else if (machinestatus === 'NOPLAN') {
          color = 'info';
        }
      }
      return color;
    },
    machineStat() {
      let machinestat = '';
      if (this.machine && this.machineStatus && this.machineStatus.length) {
        const { machinename, machinestatus } = this.machine;
        const findMachine = this.machineStatus.find((obj) => obj.machinename === machinename);
        if (findMachine && Object.keys(findMachine).length) {
          if (findMachine.status === 'noPlan') {
            machinestat = 'NOPLAN';
          } else {
            machinestat = machinestatus;
          }
        } else {
          machinestat = machinestatus;
        }
      } else if (this.machine) {
        const { machinestatus } = this.machine;
        machinestat = machinestatus;
      }
      return machinestat;
    },
    missedProduction() {
      if (this.machine && this.machineStatus && this.machineStatus.length) {
        const { machinename } = this.machine;
        const findMachine = this.machineStatus.find((obj) => obj.machinename === machinename);

        if (findMachine && findMachine.missedproductioncount > 0) {
          return {
            count: findMachine.missedproductioncount,
            startTime: findMachine.missedproductionstarttime || null,
            endTime: findMachine.missedproductionlasttime || null,
          };
        }
      }
      return null;
    },
    updatedAt() {
      return this.machine.updatedAt;
    },
    qualityText() {
      if (this.machine) {
        const { quality } = this.machine;
        const fields = this.getSelectedFields();
        const allFields = Array.isArray(fields) ? fields : [fields];
        if (allFields && allFields.length > 0) {
          const index = allFields.findIndex((obj) => obj === 'quality');
          if (index >= 0) {
            const qualityVal = quality !== undefined || '' ? quality : '';
            return `${qualityVal.toFixed(2)}%`;
          }
        }
      }
      return '';
    },
    availabilityText() {
      if (this.machine) {
        const { availability } = this.machine;
        const fields = this.getSelectedFields();
        const allFields = Array.isArray(fields) ? fields : [fields];
        if (allFields && allFields.length > 0) {
          const index = allFields.findIndex((obj) => obj === 'availability');
          if (index >= 0) {
            const availabilityVal = availability !== undefined || '' ? availability : '';
            return `${availabilityVal.toFixed(2)}%`;
          }
        }
      }
      return '';
    },
    performanceText() {
      if (this.machine) {
        const { performance } = this.machine;
        const fields = this.getSelectedFields();
        const allFields = Array.isArray(fields) ? fields : [fields];
        if (allFields && allFields.length > 0) {
          const index = allFields.findIndex((obj) => obj === 'performance');
          if (index >= 0) {
            const performanceVal = performance !== undefined || '' ? performance : '';
            return `${performanceVal.toFixed(2)}%`;
          }
        }
      }
      return '';
    },
    oeeText() {
      if (this.machine) {
        const { oee } = this.machine;
        return `${oee.toFixed(2)}%`;
      }
      return '';
    },
  },
  methods: {
    getStrictDistance(datetime) {
      return timeDistance(datetime, this.currentTime);
    },
    getDistance(datetime) {
      return distanceInWordsToNow(datetime, { addSuffix: true });
    },
    next() {
      if (this.card + 1 === this.machine.production.length) {
        this.card = 0;
      } else {
        this.card += 1;
      }
    },
    getMissedTooltip(missed) {
      if (!missed) return 'Missed production';
      let tooltip = `${missed.count} missed shots`;

      if (missed.startTime) {
        tooltip += `\nStarted: ${this.getDistance(missed.startTime)}`;
      }
      if (missed.endTime) {
        tooltip += `\nLast recorded: ${this.getDistance(missed.endTime)}`;
      }

      return tooltip;
    },
    getSelectedFields() {
      try {
        let allQueryFields;
        const { query } = this.$route;
        const { config } = query;
        const data = config && config ? JSON.parse(config) : '';
        if (data && Object.keys(data).length) {
          const fields = this.selectedFields && this.selectedFields.length > 0
            ? this.selectedFields : data.fields;
          allQueryFields = fields;
        } else {
          allQueryFields = false;
        }
        return allQueryFields;
      } catch (error) {
        return false;
      }
    },
  },
  created() {
    const self = this;
    this.interval = setInterval(() => {
      self.lastUpdate = self.getDistance(self.updatedAt);
    }, 60000);
    this.cardInterval = setInterval(() => {
      self.next();
    }, 3000);
  },
  beforeDestroy() {
    clearInterval(this.interval);
    clearInterval(this.cardInterval);
  },
  watch: {
    updatedAt: {
      immediate: true,
      handler(val) {
        this.lastUpdate = this.getDistance(val);
      },
    },
  },
};
</script>

<style scoped lang="scss">
  .power-icon {
    font-size: 30px;
    border-radius: 20px;
    animation: glowing 2000ms infinite;
  }
  .prod-name-width {
    max-width: 65%;
  }

  /* ==============================================================
     DENSE / PREVIEW MODE GLOBAL OVERRIDES
     ============================================================== */
  .detailed-view-dense {
    /* Failsafe against overlapping and guarantees border-radius is respected */
    overflow: hidden !important;

    /* Shrink Typography globally inside the dense card */
    .headline {
      font-size: 0.95rem !important;
      line-height: 1.1 !important;
      padding-top: 8px !important;
    }
    .display-1 {
      font-size: 1rem !important;
      line-height: 1.1 !important;
    }
    .title {
      font-size: 0.72rem !important;
      line-height: 1.05 !important;
    }
    .stat-label {
      font-size: 0.68rem !important;
    }

    /* Shrink Padding & Margins */
    .px-4 {
      padding-left: 8px !important;
      padding-right: 8px !important;
    }
    .mt-2 {
      margin-top: 4px !important;
    }
    .pb-3 {
      padding-bottom: 6px !important;
    }

    /* Target specific structural parts */
    .prod-name-width {
      max-width: 58% !important;
    }
    .prod-progress {
      margin-top: 4px !important;
    }
    .left-stats-col {
      width: 64% !important;
    }
    .chart-component {
      margin-top: 0 !important;
      margin-right: 4px !important;
    }
    .footer-actions {
      font-size: 0.72rem !important;
      padding: 6px 8px 6px !important;
    }

    /* Shrink the alert chip cleanly */
    .blink-chip {
      transform: scale(0.85);
      transform-origin: left center;
      margin-bottom: 4px !important;
    }
  }

  @keyframes glowing {
    0% { opacity: 0.2; }
    50% { opacity: 1; }
    100% { opacity: 0.2; }
  }
  .blink-chip {
    animation: blink-warning 1.5s infinite;
  }
  @keyframes blink-warning {
    0% { opacity: 1; }
    50% { opacity: 0.1; }
    100% { opacity: 1; }
  }
</style>
