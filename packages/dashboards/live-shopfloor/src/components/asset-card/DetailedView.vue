<template>
  <v-card
    flat
    outlined
    class="machine-detail-card d-flex flex-column"
    style="height: 100%;"
    rounded="lg"
    v-if="machine"
    dark
    :color="`${color} darken-2`"
  >
    <v-card-title class="headline font-weight-medium justify-space-between pb-0 flex-shrink-0">
      <div class="text-truncate mr-2">{{ machine.machinename }}</div>
      <div class="text-truncate">{{ showOperatorName }}</div>
    </v-card-title>

    <div class="flex-grow-1 px-4 pb-1 d-flex flex-column" style="min-height: 0;">

      <v-window
        v-model="card"
        v-if="machineStat === 'NOPLAN' ? false : machine.production.length"
        class="flex-shrink-0"
      >
        <v-window-item v-for="(prod, n) in machine.production" :key="n">
          <div
            :class="`d-inline-block text-truncate pt-2 title font-weight-regular
             ${color}--text text--lighten-4`"
            style="max-width: 65%"
          >
            {{ prod.partname }} - {{ prod.color ? prod.color: '' }}
          </div>
          <div class="prod-count-box float-right mt-1">
            <span
              :class="`produced-qty ${color}--text text--lighten-4 font-weight-medium`"
            >{{ prod.produced || 0 }}</span>
            <span
              :class="`title ${color}--text text--lighten-4`"
            >/{{ prod.timeTarget }}</span>
          </div>
          <v-progress-linear
            :color="`${color} lighten-2`"
            :value="(prod.produced/prod.timeTarget)* 100"
          ></v-progress-linear>
        </v-window-item>
      </v-window>

      <div class="d-flex justify-space-between mt-2 flex-grow-1" style="min-height: 0;">

        <div
          style="width: 60%; overflow-y: auto; overflow-x: hidden;"
          class="machine-metrics pr-2 clean-scrollbar"
        >
          <div v-if="machineStat === 'UP'">
            <v-row no-gutters>
              <v-col v-if="availabilityText" cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4`">Availability</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
                ">{{ availabilityText }}</div>
              </v-col>
              <v-col v-if="showWeightPerHour && (!availabilityText || !performanceText)"
               cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4`">Weight KG/Hr</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
                ">{{ showWeightPerHour }}</div>
              </v-col>
              <v-col v-if="performanceText" cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4`">Performance</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
                ">{{ performanceText }}</div>
              </v-col>
              <v-col v-if="showAcceptedWeightInKgs && (qualityText || showPlannedQuantity)
               && (!availabilityText || !performanceText)" cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4 mt-1`">Accepted Weight</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
                ">{{ showAcceptedWeightInKgs }}</div>
              </v-col>
            </v-row>
            <v-row no-gutters>
              <v-col v-if="qualityText" cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4 mt-1`">Quality</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
                ">{{ qualityText }}</div>
              </v-col>
              <v-col v-if="showPlannedQuantity" cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4 mt-1`">Planned Qty</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
                ">{{ showPlannedQuantity }}</div>
              </v-col>
              <v-col v-if="showWeightPerHour && (!qualityText || !showPlannedQuantity)
               && (availabilityText && performanceText)" cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4 mt-1`">Weight KG/Hr</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
                ">{{ showWeightPerHour }}</div>
              </v-col>
              <v-col v-if="showWeightInKgs && (!qualityText || !showPlannedQuantity)
               && (availabilityText || performanceText)" cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4 mt-1`">Weight (Kgs)</div>
                <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
                ">{{ showWeightInKgs }}</div>
              </v-col>
              <v-col v-if="showAcceptedWeightInKgs && (!qualityText || !showPlannedQuantity)
               && (availabilityText && performanceText)" cols="6" class="py-0">
                <div :class="`${color}--text text--lighten-4 mt-1`">Accepted Wt</div>
                <div :class="`display-1 font-weight-medium
                 ${color}--text text--lighten-4`">{{ showAcceptedWeightInKgs }}</div>
              </v-col>
            </v-row>
          </div>

          <div v-if="machineStat === 'DOWN'">
            <div :class="`${color}--text text--lighten-4`">Down since</div>
            <div :class="`display-1 font-weight-medium ${color}--text text--lighten-4`
            ">{{ getStrictDistance(machine.downsince) }}</div>
            <div :class="`${color}--text text--lighten-4 mt-1`">Down reason</div>
            <div :class="`title font-weight-medium ${color}--text text--lighten-4`
            ">{{ machine.downreason || '-' }}</div>
          </div>

          <div v-if="machineStat === 'NOPLAN'">
            <div :class="`${color}--text text--lighten-4 display-1`">No plan</div>
            <div :class="`${color}--text text--lighten-4 display-1`">available</div>
            <div v-if="missedProduction" class="mt-3">
              <v-chip v-if="missedProduction" color="#FFB300"
               text-color="black" class="font-weight-bold mb-2 blink-chip"
                :title="getMissedTooltip(missedProduction)">
                <v-icon left color="black">mdi-alert-circle-outline</v-icon>
                {{ missedProduction.count }} Missed Production
              </v-chip>
              <div v-if="missedProduction.startTime" :class="`
              ${color}--text text--lighten-4`" style="font-size: 0.85rem;">
                Started: {{ getDistance(missedProduction.startTime) }}
              </div>
              <div v-if="missedProduction.endTime" :class="`
              ${color}--text text--lighten-4`" style="font-size: 0.85rem;">
                Last: {{ getDistance(missedProduction.endTime) }}
              </div>
            </div>
          </div>
        </div>

        <div
          class="machine-oee text-right flex-shrink-0 d-flex justify-end pt-1"
          style="width: 40%;"
        >
          <v-progress-circular
            size="155"
            class="machine-oee-circle"
            :value="machineStat === 'NOPLAN' ? 0.00 : machine.oee"
            rotate="-90"
            width="12"
            :color="`${color} lighten-4`"
          >
            <div style="line-height: 1;
             display: flex; align-items: center; justify-content: center;">
              <span class="display-1
               font-weight-medium mb-0">{{ machineStat === 'NOPLAN' ? '0.00%' : oeeText }}</span>
            </div>
          </v-progress-circular>
        </div>
      </div>
    </div>

    <v-card-actions class="mt-auto px-4 pb-2 pt-1
     flex-shrink-0" style="width: 100%; min-height: 36px;">
      <div class="d-flex align-center w-100">
        <v-icon class="power-icon" color="white"
         :style="{ backgroundColor: 'grey', marginRight:'8px' }">
          {{ eaIndication ? 'mdi-checkbox-marked-circle' : 'mdi-close-circle' }}
        </v-icon>
        <span class="last-update-text">Last update {{ lastUpdate }}</span>
      </div>
    </v-card-actions>
  </v-card>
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
  .machine-detail-card {
    container-type: inline-size;
    overflow: hidden;
  }

  .machine-metrics {
    min-width: 0;
  }

  .machine-metrics .col {
    min-width: 0;
  }

  .machine-metrics .col > div {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .machine-oee {
    min-width: 0;
  }

  .machine-oee-circle {
    max-width: 100%;
  }

  /* Produced quantity: clamp so large numbers shrink instead of overflowing */
  .prod-count-box {
    max-width: 40%;
    text-align: right;
    white-space: nowrap;
    overflow: hidden;
  }

  .produced-qty {
    font-size: clamp(0.75rem, 4cqi, 2.125rem) !important;
    line-height: 1.1;
  }

  @container (max-width: 360px) {
    .machine-detail-card .headline {
      font-size: 1.05rem !important;
      line-height: 1.15 !important;
      padding-top: 8px !important;
    }

    .machine-detail-card .title {
      font-size: 0.78rem !important;
      line-height: 1.1 !important;
    }

    .machine-detail-card .display-1 {
      font-size: 1.15rem !important;
      line-height: 1.05 !important;
    }

    .machine-metrics .col > div:first-child {
      font-size: 0.62rem;
      line-height: 1.05;
    }

    .machine-metrics .mt-1 {
      margin-top: 0 !important;
    }

    .machine-oee-circle {
      height: 92px !important;
      width: 92px !important;
    }

    .last-update-text {
      font-size: 0.62rem !important;
    }

    .power-icon {
      font-size: 16px;
      margin-right: 4px !important;
    }
  }

  @container (max-width: 240px) {
    .machine-detail-card .headline {
      font-size: 0.85rem !important;
      padding-top: 6px !important;
    }

    .machine-detail-card .title {
      font-size: 0.62rem !important;
    }

    .machine-detail-card .display-1 {
      font-size: 0.86rem !important;
    }

    .machine-metrics .col > div:first-child {
      font-size: 0.52rem;
    }

    .machine-oee-circle {
      height: 70px !important;
      width: 70px !important;
    }

    .last-update-text {
      font-size: 0.52rem !important;
    }

    .power-icon {
      font-size: 13px;
    }
  }

  .last-update-text {
  font-size: 0.85rem !important; /* Forces readable size */
  white-space: nowrap;          /* Prevents the text from wrapping and getting cut off */
  overflow: hidden;
  text-overflow: ellipsis;      /* Adds "..." if it's truly too long */
  opacity: 0.9;
}
 .power-icon {
  font-size: 24px;       /* Slightly smaller to prevent clipping */
  border-radius: 50%;
  flex-shrink: 0;        /* IMPORTANT: Prevents the icon from being squashed */
  margin-right: 8px;     /* Ensure consistent spacing */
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
    .clean-scrollbar::-webkit-scrollbar {
    display: none; /* Safari and Chrome */
  }
  .clean-scrollbar {
    -ms-overflow-style: none;  /* IE and Edge */
    scrollbar-width: none;  /* Firefox */
  }
</style>
