<template>
  <v-expansion-panel>
    <v-expansion-panel-header
      :color="`${color} darken-2`"
      class="white--text pa-0"
      hide-actions
    >
      <v-list-item two-line>
        <v-list-item-content>
          <v-list-item-title class="white--text d-flex justify-space-between align-center">
            <div class="d-flex align-center flex-grow-1 mr-2" style="min-width: 0;">
              <span class="text-truncate">
                {{ machine.machinename }}
              </span>
              <v-chip
                v-if="machine.moldchange"
                color="warning"
                text-color="black"
                x-small
                class="ml-2 flex-shrink-0 font-weight-bold blink-chip mold-change-chip"
                label
                title="Mold change required"
              >
                Mold Change
              </v-chip>
            </div>
            <span class="flex-shrink-0">
              {{ showOperatorName }}
            </span>
            <span class="flex-shrink-0">
              {{ machineStat === 'NOPLAN' ? '0.00%' : oeeText }}
            </span>
          </v-list-item-title>
          <v-list-item-subtitle class="white--text">
            <div class="d-flex align-center">
              <v-window
                v-model="card"
                v-if="machineStat === 'NOPLAN' ? false : machine.production.length"
                class="flex-grow-1 mr-2"
              >
                <v-window-item v-for="(prod, n) in machine.production" :key="n">
                  <div class="d-flex justify-space-between align-center">
                    <div
                      :class="`d-inline-block text-truncate
                      font-weight-regular ${color}--text text--lighten-4`"
                      style="max-width: 56vw"
                    >
                      {{ prod.partname }} - {{ prod.color ? prod.color: '' }}
                    </div>
                    <div>
                      <span
                        :class="`${color}--text text--lighten-4 font-weight-medium`"
                      >
                        {{ prod.produced || 0 }}</span
                      >
                      <span :class="`${color}--text text--lighten-4`"
                        >/{{ prod.timeTarget }}
                      </span>
                    </div>
                  </div>
                </v-window-item>
              </v-window>
            </div>
          </v-list-item-subtitle>
        </v-list-item-content>
      </v-list-item>
    </v-expansion-panel-header>
    <v-expansion-panel-content :color="`${color} darken-2`">
      <div v-if="machineStat === 'UP'" class="mx-n2">
        <div
          v-if="availabilityText"
          :class="`${color}--text text--lighten-4 d-flex justify-space-between pt-2`"
          style="border-top: 1px solid #beffba"
        >
          <span>Availability</span>
          {{ availabilityText }}
        </div>
        <div
          v-if="performanceText"
          class="d-flex justify-space-between mt-1"
          :class="`${color}--text text--lighten-4`"
        >
          <span>Performance</span>
          {{ performanceText }}
        </div>
        <div
          v-if="qualityText"
          class="d-flex justify-space-between mt-1"
          :class="`${color}--text text--lighten-4`"
        >
          <span>Quality</span>
          {{ qualityText }}
        </div>
        <div
          v-if="showWeightPerHour"
          class="d-flex justify-space-between mt-1"
          :class="`${color}--text text--lighten-4`"
        >
          <span>Weight KG/Hr</span>
          {{ showWeightPerHour }}
        </div>
        <div
          v-if="showWeightInKgs"
          class="d-flex justify-space-between mt-1"
          :class="`${color}--text text--lighten-4`"
        >
          <span>Weight (in Kgs)</span>
          {{ showWeightInKgs }}
        </div>
        <div
          v-if="showAcceptedWeightInKgs"
          class="d-flex justify-space-between mt-1"
          :class="`${color}--text text--lighten-4`"
        >
          <span>Accepted Weight (in Kgs)</span>
          {{ showAcceptedWeightInKgs }}
        </div>
        <div
          v-if="showPlannedQuantity"
          class="d-flex justify-space-between mt-1"
          :class="`${color}--text text--lighten-4`"
        >
          <span>Planned Quantity</span>
          {{ showPlannedQuantity }}
        </div>
      </div>
      <div v-if="machineStat === 'DOWN'" class="mx-n2">
        <div
          :class="`${color}--text text--lighten-4 d-flex justify-space-between pt-2`"
          style="border-top: 1px solid #ffc6b9"
        >
          <span>Down since</span>
          {{ getStrictDistance(machine.downsince) }}
        </div>
        <div
          class="d-flex justify-space-between mt-1"
          :class="`${color}--text text--lighten-4`"
        >
          <span>Down reason</span>
          {{ machine.downreason || '-' }}
        </div>
      </div>
      <div v-if="machineStat === 'NOPLAN'" class="mx-n2">
        <div
          :class="`${color}--text text--lighten-4 pt-3 pb-2`"
          style="font-size: 1.2rem; border-top: 1px solid #cae9f9"
        >
          <div class="d-flex justify-space-between align-center">
            <span>No plan available</span>

            <v-chip
              v-if="missedProduction"
              color="#FFB300"
              text-color="black"
              x-small
              class="font-weight-bold blink-chip"
              :title="getMissedTooltip(missedProduction)"
            >
              <v-icon left x-small color="black">mdi-alert-circle-outline</v-icon>
              {{ missedProduction.count }} Missed Production
            </v-chip>
          </div>

          <div
            v-if="missedProduction"
            class="d-flex justify-space-between mt-1 font-weight-regular"
            style="font-size: 0.80rem;"
          >
            <span v-if="missedProduction.startTime">
              Start: {{ getDistance(missedProduction.startTime) }}
            </span>
            <span v-if="missedProduction.endTime">
              Last: {{ getDistance(missedProduction.endTime) }}
            </span>
          </div>

        </div>
      </div>
      <div class="white--text mx-n2 mt-2">
        <div>
          <v-icon class="power-icon" color="white"
              :style="{ backgroundColor: 'grey', marginLeft:'4px' }">
            {{ eaIndication ? 'mdi-checkbox-marked-circle' : 'mdi-close-circle' }}
          </v-icon>
          &nbsp;&nbsp;Last update {{ lastUpdate }}
        </div>
      </div>
    </v-expansion-panel-content>
  </v-expansion-panel>
</template>

<script>
import { mapState } from 'vuex';
import { timeDistance, distanceInWordsToNow } from '@shopworx/services/util/date.service';

export default {
  name: 'CompactView',
  props: {
    machine: {
      type: Object,
    },
    devices: {
      type: Array,
    },
    machineStatus: {
      type: Array,
    },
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
      return '';
    },
    showWeightPerHour() {
      const { weightperhour } = this.machine;
      const fields = this.getSelectedFields();
      const allFields = Array.isArray(fields) ? fields : [fields];
      if (allFields && allFields.length > 0) {
        const index = allFields.findIndex((obj) => obj === 'weightperhour');
        if (index >= 0) {
          const weightHour = weightperhour !== undefined || '' || Infinity ? weightperhour.toFixed(2) : '';
          return weightHour;
        }
      }
      return '';
    },
    showWeightInKgs() {
      const { weightinkgs } = this.machine;
      const fields = this.getSelectedFields();
      const allFields = Array.isArray(fields) ? fields : [fields];
      if (allFields && allFields.length > 0) {
        const index = allFields.findIndex((obj) => obj === 'weightinkgs');
        if (index >= 0) {
          const weightKg = weightinkgs !== undefined || '' || Infinity ? weightinkgs.toFixed(2) : '';
          return weightKg;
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
      if (this.machine && !this.machine.isAssemblyLineCard
        && this.machineStatus && this.machineStatus.length) {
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
      if (this.machine && !this.machine.isAssemblyLineCard
        && this.machineStatus && this.machineStatus.length) {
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
      if (this.machine && this.machine.isAssemblyLineCard
        && this.machine.missedproductioncount > 0) {
        return {
          count: this.machine.missedproductioncount,
          startTime: this.machine.missedproductionstarttime || null,
          endTime: this.machine.missedproductionlasttime || null,
        };
      }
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
    backgroundShade() {
      const { isDark } = this.theme;
      if (isDark) {
        return 'darken';
      }
      return 'lighten';
    },
    textShade() {
      const { isDark } = this.theme;
      if (isDark) {
        return 'lighten';
      }
      return 'darken';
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
    normalizeTimestamp(datetime) {
      if (datetime === null || datetime === undefined || datetime === '') {
        return null;
      }
      if (typeof datetime === 'number') {
        return Number.isFinite(datetime) ? datetime : null;
      }
      if (typeof datetime === 'string') {
        const trimmedDate = datetime.trim();
        const numericDate = Number(trimmedDate);
        if (Number.isFinite(numericDate)) {
          return numericDate;
        }
        const parsedDate = Date.parse(trimmedDate);
        return Number.isNaN(parsedDate) ? null : parsedDate;
      }
      return null;
    },
    getStrictDistance(datetime) {
      const date = this.normalizeTimestamp(datetime);
      const currentTime = this.normalizeTimestamp(this.currentTime);
      if (!date || !currentTime) {
        return '-';
      }
      return timeDistance(date, currentTime);
    },
    getDistance(datetime) {
      const date = this.normalizeTimestamp(datetime);
      if (!date) {
        return '-';
      }
      return distanceInWordsToNow(date, { addSuffix: true });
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
  .mold-change-chip {
    font-size: 12px !important;
  }

  .power-icon {
     font-size: 30px;
     border-radius: 20px 20px 20px 20px;
     animation: glowing 2000ms infinite;
   }
   @keyframes glowing {
     0% {
       opacity: 0.2;
       /* box-shadow: 0 0 10px #ffff; */
     }
     50% {
       opacity: 1;
       /* box-shadow: 0 0 20px #ffff; */
     }
     100% {
       opacity: 0.2;
       /* box-shadow: 0 0 10px #ffff; */
     }
   }
   .blink-chip {
     animation: blink-warning 1.5s infinite;
   }
   @keyframes blink-warning {
     0% { opacity: 1; }
     50% { opacity: 0.4; } /* Drops the opacity to make it flash */
     100% { opacity: 1; }
   }
 </style>
