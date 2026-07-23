<template>
  <v-responsive max-height="274" min-height="274" min-width="411">
    <v-card
      flat
      outlined
      class="flex"
      height="100%"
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
            :class="`d-inline-block text-truncate
              pt-2 title font-weight-regular ${color}--text text--lighten-4`"
            style="max-width: 65%"
          >
            {{ prod.partname }} - {{ prod.color ? prod.color: '' }}
          </div>
          <span class="float-right">
            <span :class="`display-1 ${color}--text text--lighten-4 font-weight-medium`">
              {{ prod.produced || 0 }}</span>
              <span :class="`title ${color}--text text--lighten-4`">/{{ prod.timeTarget }}</span>
          </span>
          <v-progress-linear
            :color="`${color} lighten-2`"
            :value="(prod.produced/prod.timeTarget)* 100"
          ></v-progress-linear>
        </v-window-item>
      </v-window>
      <div class="d-inline-block" style="width:60%">
        <div v-if="machineStat === 'UP'" class="px-4 mt-2">
          <v-row no-gutters>
            <v-col v-if="availabilityText" cols="6" class="py-0">
              <div :class="`${color}--text text--lighten-4`">
                Availability
              </div>
              <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`">
                {{ availabilityText }}
              </div>
            </v-col>
            <v-col v-if="showWeightPerHour && (!availabilityText || !performanceText)"
              cols="6" class="py-0">
              <div :class="`${color}--text text--lighten-4`">
                Weight KG/Hr
              </div>
              <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`">
                {{ showWeightPerHour }}
              </div>
            </v-col>
            <v-col v-if="performanceText" cols="6" class="py-0">
              <div :class="`${color}--text text--lighten-4`">
                Performance
              </div>
              <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`">
                {{ performanceText }}
              </div>
            </v-col>
            <v-col v-if="showAcceptedWeightInKgs && (qualityText || showPlannedQuantity) &&
              (!availabilityText || !performanceText)"
              cols="6" class="py-0">
              <div :class="`${color}--text text--lighten-4 mt-1`">
                Accepted Weight (in Kgs)
              </div>
              <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`">
                {{ showAcceptedWeightInKgs }}
              </div>
            </v-col>
          </v-row>
          <v-row no-gutters>
            <v-col v-if="qualityText" cols="6" class="py-0">
              <div :class="`${color}--text text--lighten-4 mt-1`">
                Quality
              </div>
              <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`">
                {{ qualityText }}
              </div>
            </v-col>
            <v-col v-if="showPlannedQuantity" cols="6" class="py-0">
              <div :class="`${color}--text text--lighten-4 mt-1`">
                Planned Quantity
              </div>
              <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`">
                {{ showPlannedQuantity }}
              </div>
            </v-col>
            <v-col v-if="showWeightPerHour && (!qualityText || !showPlannedQuantity) &&
              (availabilityText && performanceText)"
              cols="6" class="py-0">
              <div :class="`${color}--text text--lighten-4 mt-1`">
                Weight KG/Hr
              </div>
              <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`">
                {{ showWeightPerHour }}
              </div>
            </v-col>
            <v-col v-if="showWeightInKgs && (!qualityText || !showPlannedQuantity) &&
              (availabilityText || performanceText)"
              cols="6" class="py-0">
              <div :class="`${color}--text text--lighten-4 mt-1`">
                Weight (in Kgs)
              </div>
              <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`">
                {{ showWeightInKgs }}
              </div>
            </v-col>
            <v-col v-if="showAcceptedWeightInKgs && (!qualityText || !showPlannedQuantity) &&
              (availabilityText && performanceText)"
              cols="6" class="py-0">
              <div :class="`${color}--text text--lighten-4 mt-1`">
                Accepted Weight (in Kgs)
              </div>
              <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`">
                {{ showAcceptedWeightInKgs }}
              </div>
            </v-col>
          </v-row>
        </div>
        <div v-if="machineStat === 'DOWN'" class="px-4 mt-2">
          <div :class="`${color}--text text--lighten-4 mt-2`">
            Down since
          </div>
          <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`">
            {{ getStrictDistance(machine.downsince) }}
          </div>
          <div :class="`${color}--text text--lighten-4 mt-2`">
            Down reason
          </div>
          <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`">
            {{ machine.downreason || '-' }}
          </div>
        </div>
        <div v-if="machineStat === 'NOPLAN'" class="px-4 mt-2">
          <div :class="`${color}--text text--lighten-4 display-1`">
            No plan
          </div>
          <div :class="`${color}--text text--lighten-4 display-1`">
            available
          </div>

          <div v-if="missedProduction" class="mt-3">
            <v-chip
            v-if="missedProduction"
            color="#FFB300"
            text-color="black"
            class="font-weight-bold mb-2 blink-chip"
            :title="getMissedTooltip(missedProduction)"
          >
            <v-icon left color="black">mdi-alert-circle-outline</v-icon>
            {{ missedProduction.count }} Missed Production
          </v-chip>
            <div
              v-if="missedProduction.startTime"
              :class="`${color}--text text--lighten-4`"
              style="font-size: 0.85rem;"
            >
              Started: {{ getDistance(missedProduction.startTime) }}
            </div>
            <div
              v-if="missedProduction.endTime"
              :class="`${color}--text text--lighten-4`"
              style="font-size: 0.85rem;"
            >
              Last recorded: {{ getDistance(missedProduction.endTime) }}
            </div>
          </div>

        </div>
      </div>
      <div class="float-right">
        <v-progress-circular
          size="155"
          :value="machineStat === 'NOPLAN' ? 0.00 : machine.oee"
          rotate="-90"
          width="12"
          class="mt-2 mr-4"
          :color="`${color} lighten-4`"
        >
          <span class="display-1 font-weight-medium">{{ machineStat === 'NOPLAN' ? '0.00%'
            : oeeText }}</span>
        </v-progress-circular>
      </div>
      <v-card-actions style="position: absolute; bottom: 0;">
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
      if (datetime instanceof Date) {
        const value = datetime.getTime();
        return Number.isNaN(value) ? null : datetime;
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
/* --- FLUID TYPOGRAPHY & DYNAMIC LAYOUT --- */

/* 1. Make the card a container */
.v-card {
  container-type: inline-size;
}

/* 2. DYNAMIC LAYOUT: Use all empty space */
.v-card .d-inline-block[style*="width"] {
  width: calc(100% - clamp(70px, 35cqi, 155px) - 16px) !important;
  vertical-align: top;
}

.v-card .float-right {
  width: clamp(70px, 35cqi, 155px) !important;
  max-width: none !important;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

/* 3. Fluidly shrink the OEE circle */
.v-progress-circular {
  width: clamp(70px, 35cqi, 175px) !important;
  height: clamp(80px, 45cqi, 175px) !important;
}

.v-progress-circular svg {
  width: 100% !important;
  height: 100% !important;
}

/* OEE Circle Text */
.v-progress-circular .display-1 {
  font-size: clamp(14px, 9cqi, 34px) !important;
  margin: 0 !important;
}

/* 4. Main Fluid Fonts (Original Vuetify styles preserved) */
.display-1 {
  font-size: clamp(14px, 7.5cqi, 34px) !important;
  white-space: nowrap !important;
  line-height: 1.2 !important;
}

.headline {
  font-size: clamp(14px, 6cqi, 24px) !important;
  white-space: nowrap !important;
  overflow: hidden;
  text-overflow: ellipsis;
  padding-bottom: 0 !important;
}

.title {
  font-size: clamp(12px, 5cqi, 20px) !important;
  white-space: nowrap !important;
  line-height: 1.2 !important;
}

/* Small labels (Availability, Performance, etc.) */
div[class*="text--lighten-4"]:not(.display-1):not(.title) {
  font-size: clamp(10px, 4cqi, 14px) !important;
  white-space: nowrap !important;
  line-height: 1.2 !important;
}

/* Compress margins vertically on small scales */
.v-card .mt-2 {
  margin-top: clamp(2px, 1.5cqi, 8px) !important;
}
.v-card .mt-1 {
  margin-top: clamp(1px, 1cqi, 4px) !important;
}

/* --- ORIGINAL ANIMATIONS --- */

.power-icon {
  font-size: clamp(12px, 5cqi, 20px) !important;
  border-radius: 20px;
  animation: glowing 2000ms infinite;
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

<!-- <style scoped lang="scss">
 .power-icon {
    font-size: 20px;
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
     50% { opacity: 0.1; } /* Drops the opacity to make it flash */
     100% { opacity: 1; }
   }
</style> -->
