<template>
  <v-card flat class="transparent" style="height:100%">
    <v-card-title
      class="justify-space-between white--text"
      :class="theme.isDark ? 'secondary' : 'primary'"
    >
    </v-card-title>
    <v-card-text class="px-0 mt-2" :style="`height: calc(100% - ${cardHeight});`">
      <v-form ref="form">
        <v-row>
          <v-col cols="8">
            <v-row class="pl-4">
              <v-col cols="4" class="mt-2">
                <div class="title">
                  {{ $t('stage') }}
                </div>
              </v-col>
              <v-col cols="5" >
                <div class="select-container">
                  <v-select
                    :items="listOfStages"
                    v-model="selectedStage"
                    filled
                  ></v-select>
                </div>
              </v-col>
            </v-row>
            <v-row class="pl-4">
              <v-col cols="4" class="mt-2">
                <div class="title">
                  {{ $t('reason') }}
                </div>
              </v-col>
              <v-col cols="5">
                <div class="select-container">
                  <v-select
                    :items="listofReasons"
                    v-model="selectedReason"
                    item-text="reasonname"
                    filled
                  ></v-select>
                </div>
              </v-col>
            </v-row>
            <v-row class="pl-4">
              <v-col cols="4" class="mt-2">
                <div class="title">
                  {{ $t('quantity') }}
                </div>
              </v-col>
              <v-col cols="5">
                <v-text-field
                  dense
                  outlined
                  type="text"
                  v-model="quantity"
                  ref="quantity"
                ></v-text-field>
              </v-col>
            </v-row>
          </v-col>
        </v-row>
        <v-row >
          <v-col cols="4">
            <v-btn
              block
              depressed
              @click="clear"
              :disabled="loading"
            >
              Clear
            </v-btn>
          </v-col>
          <v-col cols="4">
            <v-btn
              block
              depressed
              class="primary"
              @click="submit"
              :disabled="submitted ||!isValidData"
              :loading="loading"
            >
              Submit
            </v-btn>
          </v-col>
          <v-col cols="4">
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
        :type="alert.type"
      >
        {{ alert.text }}
      </v-alert>
    </v-card-actions>
  </v-card>
</template>

<script>
import { mapState, mapActions, mapGetters } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';

export default {
  name: 'RejectionEntry',
  inject: ['theme'],
  data() {
    return {
      isValid: false,
      isValidData: false,
      fetching: false,
      loading: false,
      cardHeight: '52px',
      alert: {
        show: false,
        text: '',
        type: '',
      },
      listOfStages: ['Grinding', 'Inner Line Input', 'Outer Line Input', 'Inner Line Output', 'Outer Line Output'],
      listofReasons: [],
      selectedReason: '',
      submitted: false,
      quantity: 0,
      reason: '',
      selectedStage: '',
    };
  },
  async created() {
    const reasonsData = await this.fetchRejectionReasons();
    if (reasonsData) {
      this.listofReasons = reasonsData;
    }
    this.fetching = false;
  },
  beforeDestroy() {
    this.alert = {
      show: false,
      text: '',
      type: '',
    };
  },
  computed: {
    ...mapGetters('user', ['siteName']),
    ...mapState('helper', ['serverTime']),
    ...mapState('calendar', ['businessTime']),
    id() {
      return this.$route.params.id;
    },
    disableClearBtn() {
      return (!this.scanQrCode)
        || this.submitted;
    },
  },
  methods: {
    ...mapActions('helper', ['getServerTime']),
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('rejection', ['fetchRejectionReasons', 'saveRejectedData']),
    clear() {
      this.selectedReason = '';
      this.selectedStage = '';
      this.quantity = '';
      this.submitted = false;
    },
    validateForm() {
      if (this.selectedStage && this.selectedReason && this.quantity) {
        this.isValidData = true;
      } else {
        this.isValidData = false;
      }
    },
    async submit() {
      this.loading = true;
      if (this.selectedReason && this.selectedStage && this.quantity) {
        const payload = {
          stage: this.selectedStage,
          reason: {
            reasonname: this.selectedReason.reasonname,
            reasoncode: this.selectedReason.reasoncode,
          },
          assetid: 0,
          quantity: this.quantity,
        };
        console.log('payload', payload);
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        const createRecord = await this.saveRejectedData(payload);
        if (createRecord) {
          this.alert = {
            show: true,
            text: `${time}: Data saved successfully!`,
            type: 'success',
          };
          this.submitted = true;
        } else {
          this.alert = {
            show: true,
            text: `${time}: Data submission failed`,
            type: 'error',
          };
        }
      }
      this.loading = false;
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
    selectedStage() {
      this.validateForm();
    },
    selectedReason() {
      this.validateForm();
    },
    quantity() {
      this.validateForm();
    },
  },
};
</script>
<style>
.select-container {
  height: 70px; /* Set your desired fixed height here */
}
</style>
