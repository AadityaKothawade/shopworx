<template>
  <div>
    <v-card flat class="transparent" style="height:100%">
      <v-card-text class="px-0" :style="`height: calc(100% - ${cardHeight});`">
        <v-row>
          <v-col cols="8">
            <v-form ref="form">
              <v-row>
                <v-col cols="12">
                  <v-row>
                    <v-col cols="4">
                      <div class="title" align="center">
                        {{ $t('outputQuantity') }}
                      </div>
                    </v-col>
                    <v-col cols="5">
                      <v-text-field
                        dense
                        outlined
                        type="text"
                        v-model="outputQuantity"
                        ref="scanQrCode"
                      ></v-text-field>
                    </v-col>
                  </v-row>
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="12">
                  <v-row>
                    <v-col cols="4">
                      <div class="title" align="center">
                        {{ $t('scanqr') }}
                      </div>
                    </v-col>
                    <v-col cols="5">
                      <v-text-field
                        dense
                        outlined
                        type="text"
                        v-model="scanQrCode"
                        ref="scanQrCode"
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
                    class="secondary"
                    @click="add"
                    :disabled="!isValidQrCode || disableAdd"
                    :loading="loading"
                  >
                    Add
                  </v-btn>
                </v-col>
                <v-col cols="4">
                <v-btn
                    block
                    depressed
                    class="primary"
                    @click="submit"
                    :disabled="!listOfChildParts.length"
                    :loading="loading"
                  >
                    Save
                  </v-btn>
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="12">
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
                </v-col>
              </v-row>
            </v-form>
          </v-col>
          <v-col v-if="isValidQrCode"
            cols="4">
            <v-card
              flat
              dark
              :class="theme.isDark ? 'secondary' : 'primary'"
            >
              <v-card-title> Assembly Plan Details </v-card-title>
              <v-card-text>
                <div>
                  <v-row>
                    <v-col col="1">
                      <span>Production Order</span>
                    </v-col>
                    <v-col col="6">
                      <v-chip small label class="float-left transparent" style="font-size:18px">
                        {{ barcodeData.productionorderno }}
                      </v-chip>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col col="1">
                      <span>Reservation No</span>
                    </v-col>
                    <v-col col="6">
                      <v-chip small label class="float-left transparent" style="font-size:18px">
                        {{ barcodeData.reservationnumber }}
                      </v-chip>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col col="1">
                      <span>Batch No</span>
                    </v-col>
                    <v-col col="6">
                      <v-chip small label class="float-left transparent" style="font-size:18px">
                        {{ barcodeData.batchnumber }}
                      </v-chip>
                    </v-col>
                  </v-row>
                  <!-- <v-row>
                    <v-col col="1">
                      <span>Material No</span>
                    </v-col>
                    <v-col col="6">
                      <v-chip small label class="float-left transparent" style="font-size:18px">
                        {{ barcodeData.materialnumber }}
                      </v-chip>
                    </v-col>
                  </v-row> -->
                  <v-row>
                    <v-col col="1">
                      <span>Type</span>
                    </v-col>
                    <v-col col="6">
                      <v-chip small label class="float-left transparent" style="font-size:18px">
                        {{ barcodeData.materialdescription }}
                      </v-chip>
                    </v-col>
                  </v-row>
                   <v-row>
                    <v-col col="1">
                      <span>SAP Quantity</span>
                    </v-col>
                    <v-col col="6">
                      <v-chip small label class="float-left transparent" style="font-size:18px">
                        {{ barcodeData.requirementquantity }}
                      </v-chip>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col col="1">
                      <span>Produced Quantity</span>
                    </v-col>
                    <v-col col="6">
                      <v-chip small label class="float-left transparent" style="font-size:18px">
                        {{ barcodeData.producedquantity }}
                      </v-chip>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col col="1">
                      <span>Rejected Quantity</span>
                    </v-col>
                    <v-col col="6">
                      <v-chip small label class="float-left transparent" style="font-size:18px">
                        {{ barcodeData.rejectedquantity }}
                      </v-chip>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col col="1">
                      <span> Scheduled Date</span>
                    </v-col>
                    <v-col col="6">
                      <v-chip small label class="float-left transparent" style="font-size:18px">
                        {{ barcodeData.scheduleddate }}
                      </v-chip>
                    </v-col>
                  </v-row>
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <v-card v-if="listOfChildParts.length">
      <v-card-text>
        <v-data-table
          :items="listOfChildParts"
          :headers="headers"
          disable-pagination
          hide-default-footer
          fixed-header
          class="scrollable-table"
        >
          <!-- eslint-disable-next-line -->
          <template #item.actions="{ item, index }">
            <v-btn
              small
              color="secondary"
              @click="deleteRow(index)"
            >
              <v-icon left small>mdi-cancel</v-icon>
              {{ $t('remove') }}
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import { mapState, mapActions, mapGetters } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';

export default {
  name: 'AssemblyPlanInputEntry',
  inject: ['theme'],
  data() {
    return {
      isValid: false,
      isValidQrCode: false,
      fetching: false,
      loading: false,
      cardHeight: '52px',
      alert: {
        show: false,
        text: '',
        type: '',
      },
      headers: [{
        text: this.$t('productionOrderNo'),
        value: 'productionorderno',
        sortable: true,
      }, {
        text: this.$t('reservationNo'),
        value: 'reservationnumber',
        sortable: true,
      },
      {
        text: this.$t('batchNo'),
        value: 'batchnumber',
        sortable: true,
      },
      {
        text: this.$t('Type'),
        value: 'materialdescription',
        sortable: true,
      },
      {
        text: this.$t('sapQuantity'),
        value: 'requirementquantity',
        sortable: true,
      },
      {
        text: this.$t('producedQuantity'),
        value: 'producedquantity',
        sortable: true,
      },
      {
        text: this.$t('rejectedQuantity'),
        value: 'rejectedquantity',
        sortable: true,
      },
      {
        text: this.$t('scheduledDate'),
        value: 'scheduleddate',
        sortable: true,
      },
      {
        text: this.$t('actions'),
        value: 'actions',
        sortable: false,
      }],
      line: 'Outer',
      listOfChildParts: [],
      submitted: false,
      disableAdd: false,
      scanQrCode: '',
      outputQuantity: '',
      barcodeData: {},
    };
  },
  async created() {
    if (!this.businessTime) {
      await this.getBusinessTime();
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
    ...mapState('helper', ['serverTime', 'selectedOperator']),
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
    ...mapActions('assemblyplaninput', ['fetchProductionDetails', 'saveOuterLineOutput']),
    async assignScanCode() {
      const isValidQRCode = this.scanQrCode && this.scanQrCode.length >= 13;
      if (isValidQRCode) {
        this.fetching = true;
        const productionRecords = await this.fetchProductionDetails(this.scanQrCode);
        const findProductionIndex = productionRecords.findIndex((obj) => obj.semifinishedbarcode
          === this.scanQrCode);
        if (findProductionIndex >= 0) {
          this.isValidQrCode = true;
          this.barcodeData = productionRecords[findProductionIndex];
          console.log('this.barcode', this.barcodeData);
        } else {
          this.isValidQrCode = false;
        }
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        if (this.isValidQrCode) {
          this.alert = {
            show: true,
            text: `${time}: Scanned QR Code ${this.scanQrCode} is valid.`,
            type: 'success',
          };
        } else {
          this.alert = {
            show: true,
            text: `${time}: Scanned QR Code ${this.scanQrCode} is invalid.`,
            type: 'error',
          };
          this.$refs.scanQrCode.focus();
        }
        this.fetching = false;
      } else {
        this.isValidQrCode = false;
        this.alert.show = false;
      }
    },
    clear() {
      this.scanQrCode = '';
      this.barcodeData = {};
    },
    async add() {
      this.loading = true;
      if (this.isValidQrCode && this.barcodeData) {
        if (this.listOfChildParts && this.listOfChildParts.length) {
          const materialType = this.barcodeData.materialdescription;
          const batchNumber = this.barcodeData.batchnumber;
          const productionOrderNo = this.barcodeData.productionorderno;
          this.barcodeData.operatorname = this.selectedOperator.operatorname;
          this.barcodeData.operatorcode = this.selectedOperator.operatorcode;
          const findPart = this.listOfChildParts.filter((obj) => obj.materialdescription
            === materialType).length;
          const findBatchProductionOrder = this.listOfChildParts.findIndex((obj) => obj.batchnumber
            === batchNumber && obj.productionorderno === productionOrderNo);
          let singlePart = false;
          let sameBatchProductionOrder = false;
          const time = formatDate(new Date(this.serverTime), 'HH:mm');
          if (findPart === 1) {
            singlePart = true;
          } else if (findPart === 0 && this.barcodeData.materialdescription === materialType) {
            singlePart = false;
          }
          if (findBatchProductionOrder < 0) {
            sameBatchProductionOrder = true;
          } else {
            sameBatchProductionOrder = false;
          }
          if (singlePart) {
            this.alert = {
              show: true,
              text: `${time}: You can add only one ${materialType} part`,
              type: 'error',
            };
          }
          if (sameBatchProductionOrder) {
            this.alert = {
              show: true,
              text: `${time}: Batch number and production order no should be same`,
              type: 'error',
            };
          }
          if (!singlePart && !sameBatchProductionOrder) {
            this.deleteRawFields(this.barcodeData);
            this.listOfChildParts.push(this.barcodeData);
            console.log('this.listOfChildParts', this.listOfChildParts);
            this.clear();
          }
        } else {
          this.deleteRawFields(this.barcodeData);
          this.listOfChildParts.push(this.barcodeData);
          this.clear();
        }
      }
      this.loading = false;
    },
    deleteRawFields(data) {
      delete data._id;
      delete data.date;
      delete data.elementName;
      delete data.siteId;
      delete data.year;
      delete data.month;
      delete data.week;
      delete data.day;
      delete data.hour;
      delete data.shiftName;
      delete data.isBreak;
      delete data.breakName;
      delete data.isHoliday;
      delete data.holidayName;
      delete data.shiftHour;
      delete data.displayHour;
      delete data.hourlyBreakTime;
      delete data.hourlyAvailableTime;
      delete data.shiftBreakTime;
      delete data.shiftAvailableTime;
      delete data.elementId;
      delete data.customerId;
      delete data.userId;
      delete data.createdTimestamp;
      delete data.modifiedtimestamp;
      delete data.questions;
      return data;
    },
    submit() {
      this.submitted = true;
      const machineDetails = JSON.parse(localStorage.getItem('selectedMachineDetails'));
      if (this.listOfChildParts && this.listOfChildParts.length) {
        for (let index = 0; index < this.listOfChildParts.length; index += 1) {
          const element = this.listOfChildParts[index];
          element.stagename = machineDetails.machinename;
          element.machinename = machineDetails.machinename;
        }
        console.log('listOfChildParts', this.listOfChildParts);
      }
    },
    deleteRow(index) {
      this.listOfChildParts.splice(index, 1);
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
    scanQrCode() {
      this.assignScanCode();
    },
  },
};
</script>
<style>
.scrollable-table {
  height: 260px; /* Adjust the height as needed */
  overflow-y: auto;
}
</style>
