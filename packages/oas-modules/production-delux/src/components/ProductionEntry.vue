<template>
  <div>
    <div>
      <v-btn
          color="primary"
          class="white--text"
          @click="$router.push({
            name: 'productionDelux',
          })"
        >
        <v-icon left small>mdi-arrow-left</v-icon>
       Back
      </v-btn>
      <v-btn
          color="secondary"
          class="white--text"
          style="margin-left: 1%"
          @click="openBarcodePopup"
        >
       Show Details
      </v-btn>
      <v-btn
          color="secondary"
          class="white--text"
          style="margin-left: 1%"
          @click="openTechnicalDetailPopup"
        >
       Other Details
      </v-btn>
      <v-btn
          color="secondary"
          class="white--text"
          style="margin-left: 1%"
          @click="openPreviewPopup"
        >
       SOP Details
      </v-btn>
    </div>
    <div>
      <v-card flat class="transparent" style="height:100%">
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
                      @click="onQuantitySelected"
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
                  class="mt-2"
                  :class="theme.isDark ? 'secondary' : 'primary'"
                >
                  <v-card-title> Grinding Details </v-card-title>
                  <v-card-text v-if="selectedProductionOrder">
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
                            {{ selectedProductionOrder.standarddescription !== undefined || null
                              || '' ? selectedProductionOrder.standarddescription
                              : selectedProductionOrder.materialdescription}}
                          </v-chip>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col col="1">
                          <span>Dispatched Quantity</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ selectedProductionOrder.materialrecieved }}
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
                          <span>Balance Quantity</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ selectedProductionOrder.balancequantity }}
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
        @rejection-quantity="onRejectionAdded"
        ref="showQuantityRef"
        @close-popup="closePopup"
      />
      <show-barcodes-modal
        ref="showBarcodesRef"
        :materialTypeQuantity="selectedProductionOrder"
      />
      <show-technical-details-modal
        ref="showTechnicalDetailRef"
        :selectedProductionData="selectedProductionOrder"
      />
      <preview
        ref="showPreview"
        :machinename="machineDetails.machinename"
        :partname="selectedProductionOrder.fgcode"
      />
      <div id="print" class="d-none d-print-block">
        <div v-for="(item, index) in latestBarcodeData"
          :key="index">
        <div class="qr">
          <qr-code :text="item.binbarcode" :size=120 ></qr-code>
        </div>
        <div class="modulestring">
          <table>
            <th></th>
            <tr>
              <td style="width: 300px;">
                <div class="custom-font-size">
                  {{ $t('productionstore.productionorderno') }}
                </div>
              </td>
              <td style="width: 300px; margin-left: 20px;">
                <div class="custom-font-size">
                  {{ item.productionorderno }}
                </div>
              </td>
            </tr>
            <tr>
              <td style="width: 300px;">
                <div class="custom-font-size">
                  {{ $t('productionstore.batchnumber') }}
                </div>
              </td>
              <td style="width: 300px; margin-left: 20px;">
                <div class="custom-font-size">
                  {{ item.batchnumber }}
                </div>
              </td>
            </tr>
            <tr>
              <td style="width: 300px;">
                <div class="custom-font-size">
                  {{ $t('productionstore.reservationno') }}
                </div>
              </td>
              <td style="width: 300px; margin-left: 20px;">
                <div class="custom-font-size">
                  {{ item.reservationnumber }}
                </div>
              </td>
            </tr>
            <tr>
              <td style="width: 300px;">
                <div class="custom-font-size">
                  {{ $t('productionstore.fgcode') }}
                </div>
              </td>
              <td style="width: 300px; margin-left: 20px;">
                <div class="custom-font-size">
                  {{ item.fgcode }}
                </div>
              </td>
            </tr>
            <tr>
              <td style="width: 300px;">
                <div class="custom-font-size">
                  {{ $t('productionstore.fgquantity') }}
                </div>
              </td>
              <td style="width: 300px; margin-left: 20px;">
                <div class="custom-font-size">
                  {{ item.fgquantity }}
                </div>
              </td>
            </tr>
            <tr v-if="item.producedquantity">
              <td style="width: 300px;">
                <div class="custom-font-size">
                  {{ $t('productionstore.producedQuantity') }}
                </div>
              </td>
              <td style="width: 300px; margin-left: 20px;">
                <div class="custom-font-size">
                  {{ item.producedquantity }}
                </div>
              </td>
            </tr>
            <tr v-if="item.rejectedquantity">
              <td style="width: 300px;">
                <div class="custom-font-size">
                  {{ $t('rejectedQuantity') }}
                </div>
              </td>
              <td style="width: 300px; margin-left: 20px;">
                <div class="custom-font-size">
                  {{ item.rejectedquantity }}
                </div>
              </td>
            </tr>
            <tr>
              <td style="width: 300px;">
                <div class="custom-font-size">
                  {{ $t('productionstore.materialno') }}
                </div>
              </td>
              <td style="width: 300px; margin-left: 20px;">
                <div class="custom-font-size">
                  {{ item.materialnumber }}
                </div>
              </td>
            </tr>
            <tr>
              <td style="width: 300px;">
                <div class="custom-font-size">
                  {{ $t('productionstore.materialdescription') }}
                </div>
              </td>
              <td style="width: 300px; margin-left: 20px;">
                <div class="custom-font-size">
                  {{ item.materialdescription }}
                </div>
              </td>
            </tr>
            <tr>
              <td style="width: 300px;">
                <div class="custom-font-size">
                  {{ $t('productionstore.storagelocation') }}
                </div>
              </td>
              <td style="width: 300px; margin-left: 20px;">
                <div class="custom-font-size">
                  {{ item.storagelocation }}
                </div>
              </td>
            </tr>
            <tr>
              <td style="width: 300px;">
                <div class="custom-font-size">
                  {{ $t('productionstore.stagename') }}
                </div>
              </td>
              <td style="width: 300px; margin-left: 20px;">
                <div class="custom-font-size">
                  {{ item.stagename }}
                </div>
              </td>
            </tr>
            <tr>
              <td style="width: 300px;">
                <div class="custom-font-size">
                  {{ $t('productionstore.linename') }}
                </div>
              </td>
              <td style="width: 300px; margin-left: 20px;">
                <div class="custom-font-size">
                  {{ item.linename }}
                </div>
              </td>
            </tr>
            <tr>
              <td style="width: 300px;">
                <div class="custom-font-size">
                  {{ $t('binbar') }}
                </div>
              </td>
              <td style="width: 300px; margin-left: 20px;">
                <div class="custom-font-size">
                  {{ item.binbarcode }}
                </div>
              </td>
            </tr>
            <tr>
              <td style="width: 300px;">
                <div class="custom-font-size">
                  {{ $t('operatorName') }}
                </div>
              </td>
              <td style="width: 300px; margin-left: 20px;">
                <div class="custom-font-size">
                  {{ item.operatorname }}
                </div>
              </td>
            </tr>
            <tr>
              <td style="width: 300px;">
                <div class="custom-font-size">
                  {{ $t('nextStage') }}
                </div>
              </td>
              <td style="width: 300px; margin-left: 20px;">
                <div class="custom-font-size">
                  {{ item.nextstage }}
                </div>
              </td>
            </tr>
            <tr>
              <td style="width: 300px;">
                <div class="custom-font-size">
                  {{ $t('currentdate') }}
                </div>
              </td>
              <td style="width: 300px; margin-left: 20px;">
                <div class="custom-font-size">
                  {{ item.postingdate }}
                </div>
              </td>
            </tr>
          </table>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script>
import {
  mapState,
  mapActions,
  mapGetters,
  mapMutations,
} from 'vuex';
import Printd from 'printd';
import { formatDate } from '@shopworx/services/util/date.service';
import ShowQuantityModal from '../components/ShowQuantityModal.vue';
import ShowBarcodesModal from '../components/ShowBarcodesModal.vue';
import ShowTechnicalDetailsModal from '../components/ShowTechnicalDetailsModal.vue';
import Preview from '../components/Preview.vue';

export default {
  name: 'ProductionGrindingEntry',
  inject: ['theme'],
  data() {
    return {
      isValid: false,
      isValidQrCode: false,
      fetching: false,
      loading: false,
      nextMachines: null,
      cardHeight: '52px',
      alert: {
        show: false,
        text: '',
        type: '',
      },
      latestBarcodeData: [],
      submitted: false,
      scanQrCode: '',
      selectedProductionOrder: null,
      tableStyle: `
      .br {
        float: left;
      }
      .table {
        border-collapse: collapse;
        width: 100%;
      }
      .qr {
        float: right;
        padding-right: 15px;
        padding-top: 10px;
      }
      .custom-font-size {
        font-size: 26px;
        letter-spacing: 0.5px;
      }
      .modulestring {
        float: left;
        padding-left: 40px;
        padding-top: 10px;
        font-weight: bold;
        font-size: 26px;
      }`,
    };
  },
  mounted() {
    this.print = new Printd();
  },
  components: {
    ShowQuantityModal,
    ShowBarcodesModal,
    ShowTechnicalDetailsModal,
    Preview,
  },
  async created() {
    this.selectedProductionOrder = this.$route.params.selectedItem;
    if (!this.selectedProductionOrder) {
      await this.fetchMachine();
      this.selectedProductionOrder = await this.fetchProductionById(this.id);
    }
    if (this.selectedProductionOrder) {
      const { sequence, machinename } = this.machineDetails;
      const machinDetails = await this.fetchNextMachine((sequence + 1));
      this.nextMachines = machinDetails;
      const findRecordOfGrindings = await this.fetchProductionByDetails({
        productionorderno: this.selectedProductionOrder.productionorderno,
        batchnumber: this.selectedProductionOrder.batchnumber,
        materialnumber: this.selectedProductionOrder.materialnumber,
        materialrecieved: this.selectedProductionOrder.materialrecieved,
        linename: this.selectedProductionOrder.linename,
        stagename: machinename,
        semifinishedbarcode: this.selectedProductionOrder.semifinishedbarcode,
      });
      if (findRecordOfGrindings && findRecordOfGrindings.length) {
        const filterdata = findRecordOfGrindings.filter((obj) => obj.isrejectionentered === false);
        const records = Object.assign(...filterdata, {});
        if (records.isrejectionentered === false) {
          this.setPreviousGrindingRecord(records);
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
    ...mapState('helper', ['serverTime', 'selectedOperator']),
    ...mapState('calendar', ['businessTime']),
    ...mapState('productiondelux', ['previousGrindingRecord', 'machineDetails']),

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
    ...mapMutations('productiondelux', ['setPreviousGrindingRecord']),
    ...mapActions('productiondelux', ['fetchProductionOrder', 'saveProduction', 'fetchProductionByDetails', 'updateRecord', 'createRejectionRecords', 'fetchNextMachine', 'fetchProductionById', 'fetchMachine', 'postSAPRecords']),
    async onQuantitySelected() {
      this.loading = true;
      if (this.isValidQrCode && Object.keys(this.selectedProductionOrder).length) {
        const updatePayload = {
          id: this.selectedProductionOrder._id,
          payload: {
            startTime: new Date().getTime(),
            planstatus: 'inProgress',
            isrejectionentered: false,
          },
        };
        if (updatePayload) {
          const time = formatDate(new Date(this.serverTime), 'HH:mm');
          const updateRecord = await this.updateRecord(updatePayload);
          if (updateRecord) {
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
      }
      this.loading = false;
    },
    async onRejectionAdded(
      producedQuantity,
      rejectionQuantity,
      remainingQuantity,
      selectedRejectionList,
    ) {
      if (this.previousGrindingRecord && Object.keys(this.previousGrindingRecord).length) {
        this.loading = true;
        await this.getServerTime();
        const currentyear = new Date(this.serverTime).getFullYear();
        const currentMonth = new Date(this.serverTime).getMonth() + 1 < 10
          ? `0${new Date(this.serverTime).getMonth() + 1}` : new Date(this.serverTime).getMonth() + 1;
        const currentdate = new Date(this.serverTime).getDate();
        const formattedToday = new Date(this.serverTime).getTime();
        if (this.previousGrindingRecord.isrejectionentered === false) {
          let rejectionAdded = false;
          const findDataIndex = selectedRejectionList.findIndex((obj) => obj.rejectionQuantity === ''
            || obj.rejectionQuantity === '0' || obj.rejectionQuantity === 0 || obj.selectedReason === null);
          if (findDataIndex >= 0) {
            selectedRejectionList.splice(findDataIndex, 1);
          }
          if (selectedRejectionList && selectedRejectionList.length) {
            const { machinename } = this.machineDetails;
            const updateRejection = [];
            const postRecordsSAP = [];
            if (selectedRejectionList && selectedRejectionList.length) {
              for (let index = 0; index < selectedRejectionList.length; index += 1) {
                const element = selectedRejectionList[index];
                const updateRejectionRecord = {
                  linename: this.previousGrindingRecord.linename,
                  stagename: machinename,
                  materialnumber: this.previousGrindingRecord.materialnumber,
                  materialdescription: this.previousGrindingRecord.materialdescription,
                  plant: this.previousGrindingRecord.plant === null || undefined ? 0
                    : this.previousGrindingRecord.plant,
                  reservationnumber: this.previousGrindingRecord.reservationnumber,
                  scheduleddate: this.previousGrindingRecord.scheduleddate,
                  requirementquantity: this.previousGrindingRecord.requirementquantity,
                  batchnumber: this.previousGrindingRecord.batchnumber,
                  storagelocation: this.previousGrindingRecord.storagelocation,
                  productionorderno: this.previousGrindingRecord.productionorderno,
                  fgcode: this.previousGrindingRecord.fgcode,
                  batchtype: this.previousGrindingRecord.batchtype,
                  fgquantity: this.previousGrindingRecord.fgquantity,
                  rejectedquantity: parseFloat(element.rejectionQuantity),
                  reasonname: element.selectedReason.reasonname,
                  reasoncode: element.selectedReason.reasoncode,
                  operatorname: this.selectedOperator.operatorname,
                  operatorcode: this.selectedOperator.operatorcode,
                  assetid: 10,
                };
                updateRejection.push(updateRejectionRecord);
                const sapRejectionPayload = {
                  postingdate: `${currentdate}.${currentMonth}.${currentyear}`,
                  frommaterial: this.previousGrindingRecord.materialnumber,
                  fromplant: this.previousGrindingRecord.plant === null || undefined ? 0
                    : this.previousGrindingRecord.plant,
                  fromstoragelocation: this.previousGrindingRecord.storagelocation,
                  frombatch: this.previousGrindingRecord.batchnumber,
                  movementtype: '311',
                  quantity: parseFloat(element.rejectionQuantity),
                  tomaterial: this.previousGrindingRecord.materialnumber,
                  toplant: this.previousGrindingRecord.plant === null || undefined ? 0
                    : this.previousGrindingRecord.plant,
                  tostoragelocation: element.selectedReason.storagelocation,
                  tobatch: this.previousGrindingRecord.batchnumber,
                };
                postRecordsSAP.push(sapRejectionPayload);
              }
              if (updateRejection && updateRejection.length) {
                const createRejection = await this.createRejectionRecords({ payload: updateRejection, elementName: 'rejected' });
                if (createRejection) {
                  rejectionAdded = true;
                  await this.postSAPRecords({
                    data: postRecordsSAP,
                    filetype: 'rejection',
                  });
                }
              }
            }
          }
          const { generatebarcode, barcodeprefix } = this.machineDetails;
          let updatePayload = {};
          let semiFinishedBarcode = '';
          updatePayload = {
            id: this.previousGrindingRecord._id,
            payload: {
              producedquantity: producedQuantity,
              rejectedquantity: rejectionQuantity,
              balancequantity: remainingQuantity,
              endTime: new Date().getTime(),
              planstatus: remainingQuantity === 0 ? 'complete' : 'inProgress',
              isrejectionentered: true,
            },
          };
          const listOfBarcodeData = [];
          if (generatebarcode) {
            if (this.previousGrindingRecord.semifinishedbarcode.indexOf('2') === 0) {
              semiFinishedBarcode = `${barcodeprefix}${formattedToday}_${producedQuantity}`;
            } else {
              semiFinishedBarcode = `${barcodeprefix}${formattedToday}_${producedQuantity}`;
            }
            listOfBarcodeData.push({
              linename: this.machineDetails.linename,
              binbarcode: semiFinishedBarcode,
              materialnumber: this.previousGrindingRecord.materialnumber,
              productionorderno: this.previousGrindingRecord.productionorderno,
              batchnumber: this.previousGrindingRecord.batchnumber,
              requirementquantity: this.previousGrindingRecord.requirementquantity,
              fgcode: this.previousGrindingRecord.fgcode,
              fgquantity: this.previousGrindingRecord.fgquantity,
              producedquantity: parseFloat(producedQuantity),
              stagename: this.machineDetails.machinename,
              reservationnumber: this.previousGrindingRecord.reservationnumber,
              scheduleddate: this.previousGrindingRecord.scheduleddate,
              materialdescription: this.previousGrindingRecord.standarddescription,
              storagelocation: this.previousGrindingRecord.storagelocation,
              operatorname: this.selectedOperator.operatorname,
              postingdate: `${currentdate}-${currentMonth}-${currentyear}`,
            });
            if (rejectionAdded) {
              listOfBarcodeData.push({
                linename: this.machineDetails.linename,
                binbarcode: semiFinishedBarcode,
                materialnumber: this.previousGrindingRecord.materialnumber,
                productionorderno: this.previousGrindingRecord.productionorderno,
                batchnumber: this.previousGrindingRecord.batchnumber,
                requirementquantity: this.previousGrindingRecord.requirementquantity,
                fgcode: this.previousGrindingRecord.fgcode,
                fgquantity: this.previousGrindingRecord.fgquantity,
                rejectedquantity: parseFloat(rejectionQuantity),
                stagename: this.machineDetails.machinename,
                reservationnumber: this.previousGrindingRecord.reservationnumber,
                scheduleddate: this.previousGrindingRecord.scheduleddate,
                materialdescription: this.previousGrindingRecord.standarddescription,
                storagelocation: this.previousGrindingRecord.storagelocation,
                operatorname: this.selectedOperator.operatorname,
                postingdate: `${currentdate}-${currentMonth}-${currentyear}`,
              });
            }
          } else {
            semiFinishedBarcode = this.previousGrindingRecord.semifinishedbarcode;
          }
          const filteredMachines = this.nextMachines.filter((obj) => obj.machinename.toLowerCase()
            .includes(this.previousGrindingRecord.materialdescription.toLowerCase()));
          const machineData = Object.assign(...filteredMachines, {});
          const payload = {
            linename: this.previousGrindingRecord.linename,
            materialnumber: this.previousGrindingRecord.materialnumber,
            materialdescription: this.previousGrindingRecord.materialdescription,
            standarddescription: this.previousGrindingRecord.standarddescription,
            plant: this.previousGrindingRecord.plant === null || undefined ? 0
              : this.previousGrindingRecord.plant,
            reservationnumber: this.previousGrindingRecord.reservationnumber,
            scheduleddate: this.previousGrindingRecord.scheduleddate,
            requirementquantity: this.previousGrindingRecord.requirementquantity,
            batchnumber: this.previousGrindingRecord.batchnumber,
            storagelocation: this.previousGrindingRecord.storagelocation,
            productionorderno: this.previousGrindingRecord.productionorderno,
            batchtype: this.previousGrindingRecord.batchtype,
            fgcode: this.previousGrindingRecord.fgcode,
            fgquantity: this.previousGrindingRecord.fgquantity,
            fgdescription: this.previousGrindingRecord.fgdescription,
            materialrecieved: producedQuantity,
            producedquantity: producedQuantity,
            bomquantity: this.previousGrindingRecord.bomquantity,
            rejectedquantity: 0,
            binbarcode: this.previousGrindingRecord.binbarcode,
            startTime: 0,
            endTime: 0,
            semifinishedbarcode: semiFinishedBarcode,
            planstatus: 'notStarted',
            balancequantity: producedQuantity,
            assetid: 10,
            operatorname: this.previousGrindingRecord.operatorname,
            counter: this.previousGrindingRecord.counter,
            activitynumber: this.previousGrindingRecord.activitynumber,
            uom: this.previousGrindingRecord.uom,
          };
          if (machineData && Object.keys(machineData).length > 0) {
            if (machineData.machinename === 'Assembly') {
              payload.producedquantity = 0;
              payload.rejectedquantity = 0;
              payload.producedfgquantity = 0;
              payload.rejectedfgquantity = 0;
              payload.balancefgquantity = parseInt(this.previousGrindingRecord.fgquantity, 10);
            }
            if (machineData.machinename === 'Inner Output' || machineData.machinename === 'Outer Output') {
              payload.planstatus = 'inProgress';
              payload.isrejectionentered = false;
            }
            payload.stagename = machineData.machinename;
            payload.sequence = machineData.sequence;
            if (listOfBarcodeData && listOfBarcodeData.length) {
              listOfBarcodeData.forEach((ele) => {
                ele.nextstage = machineData.machinename;
              });
            }
          } else {
            const machineInfo = Object.assign(...this.nextMachines, {});
            if (machineInfo.machinename === 'Assembly') {
              payload.producedquantity = 0;
              payload.rejectedquantity = 0;
              payload.producedfgquantity = 0;
              payload.rejectedfgquantity = 0;
              payload.balancefgquantity = parseInt(this.previousGrindingRecord.fgquantity, 10);
            }
            if (machineInfo.machinename === 'Inner Output' || machineInfo.machinename === 'Outer Output') {
              payload.planstatus = 'inProgress';
              payload.isrejectionentered = false;
            }
            payload.stagename = machineInfo.machinename;
            payload.sequence = machineInfo.sequence;
            if (listOfBarcodeData && listOfBarcodeData.length) {
              listOfBarcodeData.forEach((ele) => {
                ele.nextstage = machineInfo.machinename;
              });
            }
          }
          if ((payload && updatePayload) || rejectionAdded) {
            const time = formatDate(new Date(this.serverTime), 'HH:mm');
            const createRecord = await this.saveProduction(payload);
            const updateRecord = await this.updateRecord(updatePayload);
            if (createRecord && updateRecord) {
              if (generatebarcode) {
                this.printDataOnSaveModule(listOfBarcodeData);
                this.alert = {
                  show: true,
                  text: `${time}: Data saved successfully! New generated QR code is ${semiFinishedBarcode}`,
                  type: 'success',
                };
              } else {
                this.alert = {
                  show: true,
                  text: `${time}: Data saved successfully!`,
                  type: 'success',
                };
              }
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
        this.loading = false;
      }
    },
    async printDataOnSaveModule(barcodeArr, index = 0) {
      if (barcodeArr.length > index) {
        this.latestBarcodeData = [barcodeArr[index]];
        setTimeout(() => {
          this.print.print(document.getElementById('print'), [this.tableStyle]);
        }, 500);
        index += 1;
        setTimeout(() => {
          this.printDataOnSaveModule(barcodeArr, index);
        }, 2000);
      }
    },
    async assignScanCode() {
      const isValidQRCode = this.scanQrCode && this.scanQrCode.length >= 13;
      if (isValidQRCode) {
        this.fetching = true;
        const { machinename } = this.machineDetails;
        const records = await this.fetchProductionOrder({
          productionorderno: this.selectedProductionOrder.productionorderno,
          materialnumber: this.selectedProductionOrder.materialnumber,
          batchnumber: this.selectedProductionOrder.batchnumber,
          dispatchedquantity: this.selectedProductionOrder.materialrecieved,
          stagename: machinename,
          linename: this.selectedProductionOrder.linename,
        });
        const findQrCodeIndex = records.findIndex((obj) => (obj.semifinishedbarcode
          === this.scanQrCode)
          && obj.materialrecieved === this.selectedProductionOrder.materialrecieved
          && obj.semifinishedbarcode === this.selectedProductionOrder.semifinishedbarcode
          && obj.balancequantity !== 0);
        if (findQrCodeIndex >= 0) {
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
            text: `${time}: Scanned QR Code ${this.scanQrCode} is not issued from store.`,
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
    openBarcodePopup() {
      this.$refs.showBarcodesRef.openDialog();
    },
    openTechnicalDetailPopup() {
      this.$refs.showTechnicalDetailRef.openDialog();
    },
    openPreviewPopup() {
      this.$refs.showPreview.openDialog();
    },
    openChildPopup() {
      this.$refs.showQuantityRef.openDialog();
    },
    closePopup() {
      this.popupVisible = false;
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
  .qr {
    float: left;
    padding-left: 10px;
    padding-top: 10px;
  }
</style>
