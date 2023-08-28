<template>
  <div>
    <v-card style="height:100%">
      <v-card-text class="px-0 mt-2" :style="`height: calc(100% - ${cardHeight});`">
        <v-form ref="form">
          <v-row>
            <v-col cols="8">
              <v-row>
                <v-col cols="4" class="mt-2">
                  <div class="title" align="center">
                    {{ $t('scanqr') }}
                  </div>
                </v-col>
                <v-col cols="6" class="mt-2">
                  <v-text-field
                    dense
                    outlined
                    type="text"
                    v-model="scanQrCode"
                    ref="scanQrCode"
                  ></v-text-field>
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
                    :disabled="submitted ||!isValidQrCode"
                    :loading="loading"
                  >
                    Submit
                  </v-btn>
                </v-col>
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
            </v-col>
            <v-col
              v-if="selectedProductionOrder && Object.keys(selectedProductionOrder).length"
              cols="4">
              <v-card
                flat
                dark
                :class="theme.isDark ? 'secondary' : 'primary'"
              >
                <v-card-title> Outer Output Details </v-card-title>
                <v-card-text>
                  <div class="mb-1">
                    <v-row>
                      <v-col col="1">
                        <span>Production Order</span>
                      </v-col>
                      <v-col col="6">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          {{ selectedProductionOrder.productionorderno }}
                        </v-chip>
                      </v-col>
                    </v-row>
                    <v-row>
                      <v-col col="1">
                        <span>Reservation No</span>
                      </v-col>
                      <v-col col="6">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          {{ selectedProductionOrder.reservationnumber }}
                        </v-chip>
                      </v-col>
                    </v-row>
                    <v-row>
                      <v-col col="1">
                        <span>Batch No</span>
                      </v-col>
                      <v-col col="6">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          {{ selectedProductionOrder.batchnumber }}
                        </v-chip>
                      </v-col>
                    </v-row>
                    <v-row>
                      <v-col col="1">
                        <span>Material No</span>
                      </v-col>
                      <v-col col="6">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          {{ selectedProductionOrder.materialnumber }}
                        </v-chip>
                      </v-col>
                    </v-row>
                    <v-row>
                      <v-col col="1">
                        <span>Material Description</span>
                      </v-col>
                      <v-col col="6">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          {{ selectedProductionOrder.materialdescription }}
                        </v-chip>
                      </v-col>
                    </v-row>
                    <v-row>
                      <v-col col="1">
                        <span>Total Quantity</span>
                      </v-col>
                      <v-col col="6">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          {{ selectedProductionOrder.requirementquantity }}
                        </v-chip>
                      </v-col>
                    </v-row>
                    <v-row>
                      <v-col col="1">
                        <span>Issued Quantity</span>
                      </v-col>
                      <v-col col="6">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          {{ selectedProductionOrder.producedquantity }}
                        </v-chip>
                      </v-col>
                    </v-row>
                     <v-row>
                      <v-col col="1">
                        <span>Rejected Quantity</span>
                      </v-col>
                      <v-col col="6">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          {{ selectedProductionOrder.rejectedquantity }}
                        </v-chip>
                      </v-col>
                    </v-row>
                    <v-row>
                      <v-col col="1">
                        <span> Scheduled Date</span>
                      </v-col>
                      <v-col col="6">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          {{ selectedProductionOrder.scheduleddate }}
                        </v-chip>
                      </v-col>
                    </v-row>
                  </div>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
    </v-card>
    <show-quantity-modal
      :selectedProductionData="selectedProductionOrder"
      @quantity-selected="onQuantitySelected"
      @rejection-quantity="onRejectionAdded"
      ref="showQuantityRef"
      @close-popup="closePopup"
    />
  </div>
</template>

<script>
import {
  mapState,
  mapActions,
  mapGetters,
  mapMutations,
} from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import ShowQuantityModal from '../components/ShowQuantityModal.vue';

export default {
  name: 'OuterLineOutputEntry',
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
      listOfLines: ['Outer', 'Outer'],
      submitted: false,
      scanQrCode: '',
      selectedLine: '',
    };
  },
  components: {
    ShowQuantityModal,
  },
  async created() {
    if (this.selectedProductionOrder) {
      const machineDetails = JSON.parse(localStorage.getItem('selectedMachineDetails'));
      const findRecordOfOuter = await this.fetchOuterlineByDetails({
        productionorderno: this.selectedProductionOrder.productionorderno,
        batchnumber: this.selectedProductionOrder.batchnumber,
        materialnumber: this.selectedProductionOrder.materialnumber,
        stagename: machineDetails.machinename,
      });
      console.log('findRecordOfOuter', findRecordOfOuter);
      if (findRecordOfOuter && findRecordOfOuter.length) {
        const filterdata = findRecordOfOuter.filter((obj) => obj.isrejectionentered === false);
        const records = Object.assign(...filterdata, {});
        if (records.isrejectionentered === false) {
          this.setPreviousOuterlineRecord(records);
          this.openChildPopup();
        }
      }
    }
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
    ...mapState('outerlineoutput', ['previousOuterlineRecord']),
    id() {
      return this.$route.params.id;
    },
    disableClearBtn() {
      return (!this.scanQrCode)
        || this.submitted;
    },
    selectedProductionOrder() {
      return this.$route.params.selectedItem;
    },
  },
  methods: {
    ...mapActions('helper', ['getServerTime']),
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapMutations('outerlineoutput', ['setPreviousOuterlineRecord']),
    ...mapActions('outerlineoutput', ['saveOuterlineOutput', 'fetchOuterLineOutput', 'fetchProductionOuterOutput', 'updateOuterlineRecord', 'fetchOuterlineByDetails', 'createRejectionRecords']),
    async onQuantitySelected(producedQuantity, rejectionQuantity, balancedQuantity) {
      this.loading = true;
      console.log('quantity', producedQuantity, rejectionQuantity, balancedQuantity);
      if (this.isValidQrCode && Object.keys(this.selectedProductionOrder).length) {
        const machineDetails = JSON.parse(localStorage.getItem('selectedMachineDetails'));
        const payload = {
          linename: this.selectedProductionOrder.linename,
          stagename: machineDetails.machinename,
          sequence: '3',
          materialnumber: this.selectedProductionOrder.materialnumber,
          materialdescription: this.selectedProductionOrder.materialdescription,
          plant: this.selectedProductionOrder.plant === undefined || null ? 0
            : this.selectedProductionOrder.plant,
          reservationnumber: this.selectedProductionOrder.reservationnumber,
          scheduleddate: this.selectedProductionOrder.scheduleddate,
          requirementquantity: this.selectedProductionOrder.requirementquantity,
          batchnumber: this.selectedProductionOrder.batchnumber,
          storagelocation: this.selectedProductionOrder.storagelocation,
          productionorderno: this.selectedProductionOrder.productionorderno,
          fgcode: this.selectedProductionOrder.fgcode,
          fgquantity: this.selectedProductionOrder.fgquantity,
          materialrecieved: this.selectedProductionOrder.producedquantity,
          producedquantity: producedQuantity,
          rejectedquantity: rejectionQuantity,
          startTime: new Date().getTime(),
          endTime: 0,
          nextstagestatus: '',
          isrejectionentered: false,
          binbarcode: this.selectedProductionOrder.binbarcode,
          semifinishedbarcode: this.selectedProductionOrder.binbarcode,
          planstatus: balancedQuantity === 0 ? 'complete' : 'inProgress',
          balancequantity: balancedQuantity,
          assetid: 0,
        };
        console.log('payload', payload);
        const updateOuterlinePayload = {
          id: this.selectedProductionOrder._id,
          payload: {
            nextstagestatus: 'inProgress',
          },
        };
        if (payload) {
          const time = formatDate(new Date(this.serverTime), 'HH:mm');
          const updateRecord = await this.updateOuterlineRecord(updateOuterlinePayload);
          const createRecord = await this.saveOuterlineOutput(payload);
          if (updateRecord) {
            if (createRecord) {
              this.alert = {
                show: true,
                text: `${time}: Data saved successfully!.`,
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
          } else {
            this.alert = {
              show: true,
              text: `${time}: Data submission failed`,
              type: 'error',
            };
          }
        }
      }
      this.loading = false;
    },
    async onRejectionAdded(producedQuantity, rejectionQuantity, remainingQuantity,
      balancedQuantity, selectedRejectionList) {
      if (this.previousOuterlineRecord && Object.keys(this.previousOuterlineRecord).length) {
        this.loading = true;
        if (this.previousOuterlineRecord.isrejectionentered === false) {
          let rejectionAdded = false;
          const findDataIndex = selectedRejectionList.findIndex((obj) => obj.rejectionQuantity === ''
            || obj.rejectionQuantity === '0' || obj.rejectionQuantity === 0 || obj.selectedReason === null);
          if (findDataIndex >= 0) {
            selectedRejectionList.splice(findDataIndex, 1);
          }
          if (selectedRejectionList && selectedRejectionList.length) {
            const machineDetails = JSON.parse(localStorage.getItem('selectedMachineDetails'));
            const updateRejection = [];
            if (selectedRejectionList && selectedRejectionList.length) {
              for (let index = 0; index < selectedRejectionList.length; index += 1) {
                const element = selectedRejectionList[index];
                const updateRejectionRecord = {
                  linename: this.selectedProductionOrder.linename,
                  stagename: machineDetails.machinename,
                  materialnumber: this.selectedProductionOrder.materialnumber,
                  materialdescription: this.selectedProductionOrder.materialdescription,
                  plant: this.selectedProductionOrder.plant === null || undefined ? 0
                    : this.selectedProductionOrder.plant,
                  reservationnumber: this.selectedProductionOrder.reservationnumber,
                  scheduleddate: this.selectedProductionOrder.scheduleddate,
                  requirementquantity: this.selectedProductionOrder.requirementquantity,
                  batchnumber: this.selectedProductionOrder.batchnumber,
                  storagelocation: this.selectedProductionOrder.storagelocation,
                  productionorderno: this.selectedProductionOrder.productionorderno,
                  fgcode: this.selectedProductionOrder.fgcode,
                  fgquantity: this.selectedProductionOrder.fgquantity,
                  rejectedquantity: element.rejectionQuantity,
                  reasonname: element.selectedReason.reasonname,
                  reasoncode: element.selectedReason.reasoncode,
                  assetid: 0,
                };
                updateRejection.push(updateRejectionRecord);
              }
              if (updateRejection && updateRejection.length) {
                const createRejection = await this.createRejectionRecords({ payload: updateRejection, elementName: 'rejected' });
                if (createRejection) {
                  rejectionAdded = true;
                }
              }
            }
          }
          const semiFinishedBarcode = `OL${(this.previousOuterlineRecord.semifinishedbarcode.substring(2)).slice(0, -2)}_${remainingQuantity}`;
          const updatePayload = {
            id: this.previousOuterlineRecord._id,
            payload: {
              producedquantity: remainingQuantity,
              rejectedquantity: rejectionQuantity,
              endTime: new Date().getTime(),
              semifinishedbarcode: semiFinishedBarcode,
              planstatus: balancedQuantity === 0 ? 'complete' : 'inProgress',
              nextstagestatus: 'scheduled',
              isrejectionentered: true,
            },
          };
          const updateOuterPayload = {
            id: this.selectedProductionOrder._id,
            payload: {
              nextstagestatus: balancedQuantity === 0 ? 'complete' : 'inProgress',
            },
          };
          if (updatePayload || rejectionAdded) {
            const time = formatDate(new Date(this.serverTime), 'HH:mm');
            const updateOuterRecord = await this.updateOuterlineRecord(updateOuterPayload);
            if (updateOuterRecord) {
              const updateRecord = await this.updateOuterlineRecord(updatePayload);
              if (updateRecord) {
                this.alert = {
                  show: true,
                  text: `${time}: Data saved successfully! New Generated QR Code is ${semiFinishedBarcode}.`,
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
          }
        }
        this.loading = false;
      }
    },
    async assignScanCode() {
      const isValidQRCode = this.scanQrCode && this.scanQrCode.length >= 13;
      if (isValidQRCode) {
        this.fetching = true;
        const records = await this.fetchProductionOuterOutput({
          qrcode: this.scanQrCode,
          stagename: this.selectedProductionOrder.stagename,
          materialdescription: this.selectedProductionOrder.materialdescription,
        });
        const semiBarcode = `OL${(this.scanQrCode.substring(2)).slice(0, -2)}_${this.selectedProductionOrder.producedquantity}`;
        const previousRecords = await this.fetchOuterLineOutput({
          qrcode: semiBarcode,
          stagename: 'Outer Output',
        });
        console.log('records', records);
        const findQrCodeIndex = records.findIndex((obj) => obj.semifinishedbarcode
          === this.scanQrCode
          && this.scanQrCode === this.selectedProductionOrder.semifinishedbarcode
          && obj.productionorderno === this.selectedProductionOrder.productionorderno
          && obj.materialnumber === this.selectedProductionOrder.materialnumber
          && obj.batchnumber === this.selectedProductionOrder.batchnumber
          && obj.producedquantity === this.selectedProductionOrder.producedquantity);
        console.log('previous', previousRecords);
        const findQrCodeInProduction = previousRecords.findIndex((obj) => obj.semifinishedbarcode
          === semiBarcode
          && obj.productionorderno === this.selectedProductionOrder.productionorderno
          && obj.materialnumber === this.selectedProductionOrder.materialnumber
          && obj.batchnumber === this.selectedProductionOrder.batchnumber);
        if (findQrCodeIndex >= 0 && findQrCodeInProduction < 0) {
          this.isValidQrCode = true;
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
            text: `${time}: Scanned QR Code ${this.scanQrCode} is not issued from outer input or already scanned.`,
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
      this.submitted = false;
    },
    openChildPopup() {
      this.$refs.showQuantityRef.openDialog();
    },
    closePopup() {
      this.popupVisible = false;
    },
    async submit() {
      this.openChildPopup();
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
