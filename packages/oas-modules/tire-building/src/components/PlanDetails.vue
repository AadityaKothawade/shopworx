<template>
  <v-card flat class="transparent" style="height:100%">
    <v-card-title
      class="justify-space-between white--text"
      :class="theme.isDark ? 'secondary' : 'primary'"
    >
      {{ selectedPlan.partname }}
      <v-btn
        outlined
        class="text-none white--text"
      >
        <v-icon left>mdi-plus</v-icon>
        Add building material
      </v-btn>
    </v-card-title>
    <v-card-text class="px-0 mt-2" :style="`height: calc(100% - ${cardHeight});`">
      <v-form ref="form" v-model="isValid">
        <v-row>
          <v-col cols="8">
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  MBD
                </div>
              </v-col>
              <v-col cols="8">
                <v-text-field
                  dense
                  outlined
                  disabled
                  v-model="cycletime.machinename"
                  single-line
                  hide-details="auto"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-divider class="my-2"></v-divider>
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  ENTER TIRE SERIAL NO
                </div>
              </v-col>
              <v-col cols="2">
                <v-text-field
                  dense
                  outlined
                  v-model="yy"
                  type="number"
                  single-line
                  :rules="yyRules"
                  hide-details="auto"
                ></v-text-field>
              </v-col>
              <v-col cols="2">
                <v-text-field
                  dense
                  outlined
                  v-model="ddd"
                  type="number"
                  single-line
                  :rules="dddRules"
                  hide-details="auto"
                ></v-text-field>
              </v-col>
              <v-col cols="2">
                <v-text-field
                  dense
                  outlined
                  v-model="factoryCode"
                  single-line
                  :rules="factoryRules"
                  hide-details="auto"
                ></v-text-field>
              </v-col>
              <v-col cols="2">
                <v-text-field
                  dense
                  outlined
                  v-model="serialNumber"
                  type="number"
                  single-line
                  :rules="snoRules"
                  hide-details="auto"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-divider class="my-2"></v-divider>
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  CARCASS CODE
                </div>
              </v-col>
              <v-col cols="8">
                <v-text-field
                  dense
                  outlined
                  disabled
                  v-model="cycletime.partnumber"
                  single-line
                  hide-details="auto"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-divider class="my-2"></v-divider>
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  WEIGHT
                </div>
              </v-col>
              <v-col cols="8">
                <v-text-field
                  dense
                  outlined
                  type="number"
                  v-model="cycletime.weight"
                  single-line
                  :rules="weightRules"
                  hide-details="auto"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-divider class="mt-2"></v-divider>
          </v-col>
          <v-col cols="4" class="my-auto">
            <v-card flat dark :class="theme.isDark ? 'secondary' : 'primary'">
              <v-card-title>
                CARCASS WEIGHT (KG)
              </v-card-title>
              <v-card-text class="title text-center">
                <v-row>
                  <v-col cols="6">
                    <v-row no-gutters>
                      <v-col cols="6">
                        MIN
                      </v-col>
                      <v-col cols="6">
                        {{ selectedPlan.minweight }}
                      </v-col>
                      <v-col cols="6">
                        AVG
                      </v-col>
                      <v-col cols="6">
                        {{ selectedPlan.avgweight }}
                      </v-col>
                      <v-col cols="6">
                        MAX
                      </v-col>
                      <v-col cols="6">
                        {{ selectedPlan.maxweight }}
                      </v-col>
                    </v-row>
                  </v-col>
                  <v-col cols="6" class="my-auto">
                    <v-chip
                      label
                      class="title"
                      :color="weightColor"
                      :text-color="weightColor !== 'warning' ? 'white' : 'black'"
                    >
                      ACT &nbsp;&nbsp;{{ cycletime.weight || '-' }}
                    </v-chip>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </v-col>
          <v-col cols="4">
            <v-btn
              block
              depressed
              @click="clear"
              :disabled="disableClearBtn"
            >
              Clear
            </v-btn>
          </v-col>
          <v-col cols="4">
            <v-btn
              block
              depressed
              class="primary"
              :disabled="!isValid"
            >
              Submit
            </v-btn>
          </v-col>
          <v-col cols="4">
            <v-btn
              block
              depressed
              class="success"
              :disabled="disableCycleBtn"
            >New cycle</v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-card-text>
    <v-card-actions v-if="alert.show">
      <v-alert
        text
        border="left"
        outlined
        width="100%"
        type="success"
      >
        Alert
      </v-alert>
    </v-card-actions>
  </v-card>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import { dayOfYear, formatDate } from '@shopworx/services/util/date.service';

export default {
  name: 'PlanDetails',
  inject: ['theme'],
  data() {
    return {
      isValid: false,
      cardHeight: '52px',
      alert: {
        show: false,
      },
      yy: '',
      ddd: '',
      factoryCode: 'F',
      serialNumber: '',
      cycletime: {
        metalstrip: '',
        weight: '',
      },
      yyRules: [
        (v) => !!v || 'Required',
        (v) => (v && v.length === 2) || 'Invalid',
      ],
      dddRules: [
        (v) => !!v || 'Required',
        (v) => (v && v.length === 3) || 'Invalid',
      ],
      factoryRules: [
        (v) => !!v || 'Required',
        (v) => (v && (v.toUpperCase() === 'F')) || 'Invalid',
      ],
      snoRules: [
        (v) => !!v || 'Required',
        (v) => (v && v.length === 4) || 'Invalid',
      ],
      weightRules: [
        (v) => !!v || 'Required',
        (v) => (v && v * 2 <= this.selectedPlan.netweight) || 'Weight is invalid',
      ],
    };
  },
  async created() {
    this.cycletime = {
      ...this.cycletime,
      ...this.selectedPlan,
    };
    if (!this.businessTime) {
      await this.getBusinessTime();
    }
    const { date } = this.businessTime;
    const today = `${date.substring(0, 4)}-${date.substring(4, 6)}-${date.substring(6, 8)}`;
    this.yy = formatDate(new Date(today), 'yy');
    this.ddd = dayOfYear(new Date(today));
    this.ddd = this.ddd.toString().padStart(3, '0');
  },
  computed: {
    ...mapState('calendar', ['businessTime']),
    ...mapState('tireBuilding', ['selectedPlan']),
    id() {
      return this.$route.params.id;
    },
    disableClearBtn() {
      return !this.serialNumber
        && !this.cycletime.weight;
    },
    disableCycleBtn() {
      const { actualquantity, plannedquantity } = this.selectedPlan;
      return !actualquantity
        || actualquantity === plannedquantity;
    },
    weightColor() {
      let color = 'info';
      const { weight } = this.cycletime;
      if (weight) {
        const { avgweight } = this.selectedPlan;
        if (weight) {
          const plusThreePercent = avgweight + (avgweight * 0.03);
          const minusThreePercent = avgweight - (avgweight * 0.03);
          const plusTwoPercent = avgweight + (avgweight * 0.02);
          const minusTwoPercent = avgweight - (avgweight * 0.02);
          if (weight < minusThreePercent || weight > plusThreePercent) {
            color = 'error';
          } else if ((weight > minusThreePercent && weight < minusTwoPercent)
            || (weight > plusTwoPercent && weight < plusThreePercent)) {
            color = 'warning';
          } else if (weight > minusTwoPercent || weight < plusTwoPercent) {
            color = 'success';
          }
        }
      }
      return color;
    },
  },
  methods: {
    ...mapActions('calendar', ['getBusinessTime']),
    clear() {
      this.serialNumber = '';
      this.cycletime.weight = '';
    },
  },
  watch: {
    alert: {
      immediate: true,
      handler() {
        if (this.alert.show) {
          this.cardHeight = '142px';
        } else {
          this.cardHeight = '52x';
        }
      },
    },
    factoryCode(val) {
      this.factoryCode = val ? val.toUpperCase() : '';
    },
  },
};
</script>
