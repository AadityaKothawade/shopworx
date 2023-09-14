<template>
  <div>
    <v-card flat class="transparent" style="height:100%">
      <v-card-text class="px-0" :style="`height: calc(100% - ${cardHeight});`">
        <v-row>
          <v-col cols="8">
            <v-row>
              <v-col v-if="materialTypeQuantity && materialTypeQuantity.length" cols="12">
                <v-card
                  flat
                  dark
                  :class="theme.isDark ? 'secondary' : 'primary'"
                >
                <v-card-text>
                  <div>
                    <v-row>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Material Type
                        </v-chip>
                      </v-col>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Batch
                        </v-chip>
                      </v-col>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Available Quantity
                        </v-chip>
                      </v-col>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Scanned Quantity
                        </v-chip>
                      </v-col>
                    </v-row>
                  </div>
                  <div v-for="(item, index) in materialTypeQuantity" :key="index">
                    <v-row>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:16px">
                          {{ item.materialdescription }}
                        </v-chip>
                      </v-col>
                       <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:16px">
                          {{ item.batchnumber }}
                        </v-chip>
                      </v-col>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:16px">
                          {{ item.sumProduced }}
                        </v-chip>
                      </v-col>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:16px">
                          {{ item.sumScanned }}
                        </v-chip>
                      </v-col>
                    </v-row>
                  </div>
                </v-card-text>
                </v-card>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-form ref="form">
                  <!-- <v-row>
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
                  </v-row> -->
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
                        :disabled="!isValidQrCode || !outputQuantity"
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
                        :disabled="!submitted"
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
            </v-row>
          </v-col>
          <v-col cols="4">
            <v-row>
              <v-col
                cols="12">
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
                      <!-- <v-row>
                        <v-col col="1">
                          <span>SAP Quantity</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ selectedProductionOrder.requirementquantity }}
                          </v-chip>
                        </v-col>
                      </v-row> -->
                      <v-row>
                        <v-col col="1">
                          <span>FG Code</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ selectedProductionOrder.fgcode }}
                          </v-chip>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col col="1">
                          <span>FG Quantity</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ selectedProductionOrder.fgquantity }}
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
                      <v-row>
                        <v-col col="1">
                          <span> Output Quantity</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ outputQuantity }}
                          </v-chip>
                        </v-col>
                      </v-row>
                    </div>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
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
    <show-quantity-modal
      :selectedProductionData="selectedProductionOrder"
      :generatedBatchesOfMB="generatedRecords"
      :outputQuantity="outputQuantity"
      @quantity-selected="submitData"
      ref="showQuantityRef"
      @close-popup="closePopup"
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
        </table>
      </div>
      </div>
    </div>
  </div>
</template>

<script>
import Printd from 'printd';
import { mapState, mapActions, mapGetters } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import ShowQuantityModal from '../components/ShowQuantityModal.vue';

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
      showInfo: false,
      scanQrCode: '',
      outputQuantity: 0,
      barcodeData: {},
      componentQuantity: 1,
      materialTypeQuantity: [],
      allPartsData: [],
      listOfAllParts: [],
      assemblyParts: [],
      latestBarcodeData: [],
      scannedCount: 0,
      generatedRecords: [],
      finalBatches: [],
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
  components: {
    ShowQuantityModal,
  },
  async created() {
    if (this.selectedProductionOrder) {
      const records = await this.fetchProductionByDetails({
        productionorderno: this.selectedProductionOrder.productionorderno,
        fgcode: this.selectedProductionOrder.fgcode,
        stagename: this.machineDetails.machinename,
      });
      console.log('records', records);
      if (records && records.length) {
        const uniqueArray = {};
        this.listOfAllParts = records;
        records.forEach((element) => {
          const {
            batchnumber,
            balancequantity,
          } = element;
          console.log('element', element);
          const key = `${batchnumber}`;
          if (!uniqueArray[key]) {
            uniqueArray[key] = {
              ...element,
              sumProduced: 0,
              sumScanned: 0,
              isComplete: false,
            };
          }
          uniqueArray[key].sumProduced += balancequantity;
        });
        const uniqueArrayList = Object.values(uniqueArray);
        console.log('uniqueArrayList', uniqueArrayList);
        const minValue = uniqueArrayList.reduce((min, current) => (
          current.sumProduced < min ? current.sumProduced : min
        ), uniqueArrayList[0].sumProduced);
        this.materialTypeQuantity = uniqueArrayList;
        this.outputQuantity = minValue;
        if (this.selectedProductionOrder.batchtype === 'MB') {
          this.allPartsData = JSON.parse(JSON.stringify(uniqueArrayList));
          this.createBatches();
        }
      }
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
    ...mapState('assemblyplaninput', ['machineDetails']),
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
  mounted() {
    this.print = new Printd();
  },
  methods: {
    ...mapActions('helper', ['getServerTime']),
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('assemblyplaninput', ['fetchProductionDetails', 'savePackagingRecord', 'fetchProductionByDetails', 'fetchNextMachine', 'updateRecord', 'updateRecordById', 'createBulkRecords']),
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
    createBatches() {
      // Calculate the minimum value for each material description
      const materialMinimums = {};
      console.log('jsons', JSON.stringify(this.allPartsData));
      for (let i = 0; i < this.allPartsData.length; i += 1) {
        const record = this.allPartsData[i];
        const { materialdescription, sumProduced } = record;
        if (!materialMinimums[materialdescription]) {
          materialMinimums[materialdescription] = sumProduced;
        } else {
          materialMinimums[materialdescription] = Math.min(
            materialMinimums[materialdescription],
            sumProduced,
          );
        }
      }
      // Find the minimum value among material descriptions
      const outputQuantity = Math.min(...Object.values(materialMinimums));
      if (Number.isNaN(outputQuantity) || outputQuantity === Infinity || outputQuantity === 0) {
        return;
      }
      const batches = {};
      for (let i = 0; i < this.allPartsData.length; i += 1) {
        const record = this.allPartsData[i];
        const { materialdescription, batchnumber, sumProduced } = record;
        if (sumProduced > 0) {
          if (!batches[materialdescription]) {
            batches[materialdescription] = {};
          }
          const quantityToProduce = Math.min(sumProduced, outputQuantity);
          if (!batches[materialdescription][batchnumber]) {
            batches[materialdescription][batchnumber] = 0;
          }
          if (quantityToProduce > 0) {
            batches[materialdescription][batchnumber] += quantityToProduce;
            this.allPartsData[i].sumProduced -= quantityToProduce;
          }
        }
      }

      this.finalBatches.push(batches);

      // Filter out records with sumProduced > 0
      this.allPartsData = this.allPartsData.filter((record) => record.sumProduced > 0);

      // Recursive call to continue creating batches
      if (this.allPartsData.length > 0) {
        this.createBatches();
      } else {
        this.generateRecordsFromFinalBatches();
      }
      console.log('this.finalBatches', this.finalBatches);
      // Recursive call to continue creating batches
    },
    generateRecordsFromFinalBatches() {
      const bomComponentKeys = ['Inner', 'Outer', 'Cage', 'Roller'];
      // Iterate through finalbatches and generate records
      const batchKeys = Object.keys(this.finalBatches);
      for (let i = 0; i < batchKeys.length; i += 1) {
        const batchKey = batchKeys[i];
        const batch = this.finalBatches[batchKey];
        // Filter material descriptions based on bomComponentKeys
        const filteredMaterialDescriptions = Object.keys(batch)
          .filter((materialdescription) => bomComponentKeys
            .includes(materialdescription));
        // Check if all desired material descriptions are present
        if (bomComponentKeys.every((key) => filteredMaterialDescriptions.includes(key))) {
          // Generate records for each material description
          const generatedRecords = filteredMaterialDescriptions.map((materialdescription) => {
            const batchInfo = batch[materialdescription];
            const batchNumbers = Object.keys(batchInfo);
            // Assuming there's only one batch number per material description
            if (batchNumbers.length === 1) {
              const batchnumber = batchNumbers[0];
              const sumProduced = batchInfo[batchnumber];
              return {
                materialdescription,
                batchnumber,
                sumProduced,
              };
            }
            return null; // Filter out material descriptions with multiple batch numbers
          }).filter((record) => record !== null); // Remove null records
          // Add generated records to generatedRecords
          this.generatedRecords.push(generatedRecords);
        }
      }
    },
    async assignScanCode() {
      const isValidQRCode = this.scanQrCode && this.scanQrCode.length >= 13;
      if (isValidQRCode) {
        this.fetching = true;
        const productionRecords = await this.fetchProductionDetails(this.scanQrCode);
        const indexInArray1 = productionRecords.findIndex((obj1) => this.listOfAllParts
          .some((obj2) => obj1.productionorderno === obj2.productionorderno
          && obj1.fgcode === obj2.fgcode && obj1.materialrecieved === obj2.materialrecieved
          && obj1.semifinishedbarcode === obj2.semifinishedbarcode && obj1.batchnumber
          === obj2.batchnumber));
        console.log('indexInArray1', indexInArray1);
        if (indexInArray1 !== -1) {
          this.isValidQrCode = true;
          this.showInfo = true;
          this.barcodeData = productionRecords[indexInArray1];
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
    },
    openChildPopup() {
      this.$refs.showQuantityRef.openDialog();
    },
    closePopup() {
      this.popupVisible = false;
    },
    async add() {
      this.loading = true;
      if (this.isValidQrCode && this.barcodeData) {
        const materialType = this.barcodeData.materialdescription;
        this.barcodeData.operatorname = this.selectedOperator.operatorname;
        this.barcodeData.operatorcode = this.selectedOperator.operatorcode;
        const findPart = this.listOfAllParts.findIndex((obj) => obj.materialdescription
          === materialType && obj.semifinishedbarcode === this.scanQrCode);
        if (findPart >= 0) {
          this.scannedCount += 1;
          this.listOfAllParts[findPart].scannedcount = this.scannedCount;
        }
        const findMatrialIndex = this.materialTypeQuantity
          .findIndex((obj) => obj.materialdescription
          === materialType && obj.batchnumber === this.barcodeData.batchnumber
          && obj.materialdescription
          === this.barcodeData.materialdescription);
        if (findMatrialIndex >= 0) {
          console.log('mate', this.materialTypeQuantity[findMatrialIndex]);
          const sumproducedquantity = this.materialTypeQuantity[findMatrialIndex].sumProduced;
          console.log('sumproducedquantity', sumproducedquantity);
          const time = formatDate(new Date(this.serverTime), 'HH:mm');
          console.log('assembly', this.assemblyParts);
          const findMaterialInList = this.assemblyParts.findIndex((obj) => obj.semifinishedbarcode
          === this.barcodeData.semifinishedbarcode && obj.batchnumber
          === this.barcodeData.batchnumber);
          if (findMaterialInList < 0) {
            if (this.barcodeData.balancequantity <= sumproducedquantity) {
              this.materialTypeQuantity[findMatrialIndex].sumProduced
                -= this.barcodeData.balancequantity;
              this.materialTypeQuantity[findMatrialIndex].sumScanned
                += this.barcodeData.balancequantity;
              if (this.materialTypeQuantity[findMatrialIndex].sumProduced
                === 0) {
                this.materialTypeQuantity[findMatrialIndex].isComplete = true;
              }
              this.deleteRawFields(this.barcodeData);
              this.assemblyParts.push(this.barcodeData);
            } else {
              this.alert = {
                show: true,
                text: `${time}: Total available quantity consumed.`,
                type: 'error',
              };
            }
          } else {
            this.alert = {
              show: true,
              text: `${time}: Scanned QR Code ${this.scanQrCode} is already added.`,
              type: 'error',
            };
          }
        }
        const findCompletedCount = this.materialTypeQuantity.findIndex((obj) => obj.isComplete
          === false);
        if (findCompletedCount >= 0) {
          this.submitted = false;
        } else {
          this.submitted = true;
        }
      }
      this.loading = false;
    },
    async submitData(outQuantity, generatedbarcode, allGeneratedData, batchType) {
      console.log('parts', this.listOfAllParts, outQuantity, generatedbarcode, batchType);
      if (batchType === 'SB') {
        const listOfBarcodeData = [];
        for (let index = 0; index < generatedbarcode.length; index += 1) {
          const element = generatedbarcode[index];
          listOfBarcodeData.push({
            binbarcode: element.barcode,
            productionorderno: this.selectedProductionOrder.productionorderno,
          });
        }
        const { sequence } = this.machineDetails;
        const nextMachines = await this.fetchNextMachine(sequence + 1);
        const payload = {
          linename: this.selectedProductionOrder.linename,
          stagename: nextMachines[0].machinename,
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
          materialrecieved: parseInt(outQuantity, 10),
          producedquantity: parseInt(outQuantity, 10),
          rejectedquantity: 0,
          binbarcode: this.selectedProductionOrder.binbarcode,
          startTime: 0,
          endTime: 0,
          semifinishedbarcode: generatedbarcode[0].barcode,
          planstatus: 'notStarted',
          balancequantity: parseInt(outQuantity, 10),
          assetid: 10,
        };
        const updatebarcodepayload = {
          id: generatedbarcode[0].id,
          payload: {
            latestbatchcode: generatedbarcode[0].barcode,
          },
        };
        console.log('materialtype', this.materialTypeQuantity);
        const remainingQuantity = [];
        this.materialTypeQuantity.forEach((obj) => {
          remainingQuantity.push({
            [obj.materialdescription]: parseInt(outQuantity, 10),
          });
        });
        console.log('remainingQuantity', remainingQuantity);
        const remainingToSubtract = Object.assign(...remainingQuantity, {});
        let currentScancount = 1;
        // Sort the materials by scancount in ascending order
        this.listOfAllParts.sort((a, b) => a.scannedcount - b.scannedcount);
        console.log('remainingToSubtract', remainingToSubtract);
        const updateDataPayload = [];
        for (let index = 0; index < this.listOfAllParts.length; index += 1) {
          const element = this.listOfAllParts[index];
          const description = element.materialdescription;
          if (element.scannedcount === currentScancount && remainingToSubtract[description] > 0) {
            if (element.balancequantity >= remainingToSubtract[description]) {
              element.balancequantity -= remainingToSubtract[description];
              element.producedquantity += remainingToSubtract[description];
              remainingToSubtract[description] = 0;
            } else {
              remainingToSubtract[description] -= element.balancequantity;
              element.balancequantity = 0;
            }
            currentScancount += 1;
          }
        }
        for (let index = 0; index < this.listOfAllParts.length; index += 1) {
          const element = this.listOfAllParts[index];
          const updatePayloadObject = {
            id: element._id,
            balancequantity: element.balancequantity,
            producedquantity: element.producedquantity,
          };
          updateDataPayload.push(updatePayloadObject);
        }
        console.log('payload', payload, updateDataPayload);
        if (payload && updateDataPayload) {
          const createPackageRecord = await this.savePackagingRecord(payload);
          const updateLatestBarcode = await this.updateRecordById(updatebarcodepayload);
          const updateAsemblyRecords = await this.updateRecord(updateDataPayload);
          const time = formatDate(new Date(this.serverTime), 'HH:mm');
          if (createPackageRecord && updateAsemblyRecords && updateLatestBarcode) {
            this.printDataOnSaveModule(listOfBarcodeData);
            this.alert = {
              show: true,
              text: `${time}: Data saved successfully!`,
              type: 'success',
            };
          } else {
            this.alert = {
              show: true,
              text: `${time}: Data submission failed!`,
              type: 'error',
            };
          }
        }
      }
      if (batchType === 'MB') {
        console.log('ALL', allGeneratedData);
        if (allGeneratedData && allGeneratedData.length) {
          const listOfBarcodeData = [];
          const packagingRecords = [];
          const updateDataPayload = [];
          const { sequence } = this.machineDetails;
          const nextMachines = await this.fetchNextMachine(sequence + 1);
          this.listOfAllParts.sort((a, b) => a.scannedcount - b.scannedcount);
          // let currentScancount = 1;
          for (let index = 0; index < allGeneratedData.length; index += 1) {
            const element = allGeneratedData[index];
            const noofPallets = parseInt(element.binQuantity, 10);
            for (let index2 = 0; index2 < noofPallets; index2 += 1) {
              listOfBarcodeData.push({
                binbarcode: element.batchcode.barcode,
                productionorderno: this.selectedProductionOrder.productionorderno,
              });
            }
            const payload = {
              linename: this.selectedProductionOrder.linename,
              stagename: nextMachines[0].machinename,
              materialnumber: this.selectedProductionOrder.materialnumber,
              materialdescription: element.materialdescription,
              plant: this.selectedProductionOrder.plant === null || undefined ? 0
                : this.selectedProductionOrder.plant,
              reservationnumber: this.selectedProductionOrder.reservationnumber,
              scheduleddate: this.selectedProductionOrder.scheduleddate,
              requirementquantity: this.selectedProductionOrder.requirementquantity,
              batchnumber: element.batchnumber,
              storagelocation: this.selectedProductionOrder.storagelocation,
              productionorderno: this.selectedProductionOrder.productionorderno,
              fgcode: this.selectedProductionOrder.fgcode,
              fgquantity: this.selectedProductionOrder.fgquantity,
              materialrecieved: parseInt(element.updatedQuantity, 10),
              producedquantity: parseInt(element.updatedQuantity, 10),
              rejectedquantity: 0,
              binbarcode: this.selectedProductionOrder.binbarcode,
              startTime: 0,
              endTime: 0,
              semifinishedbarcode: element.batchcode.barcode,
              planstatus: 'notStarted',
              balancequantity: parseInt(element.updatedQuantity, 10),
              assetid: 10,
            };
            packagingRecords.push(payload);
          }
          const deductedMap = {};
          for (let index1 = 0; index1 < this.listOfAllParts.length; index1 += 1) {
            const element1 = this.listOfAllParts[index1];
            const findMaterialIndex = allGeneratedData.findIndex((obj) => obj.materialdescription
              === element1.materialdescription && obj.batchnumber === element1.batchnumber);
            if (findMaterialIndex >= 0) {
              const description = allGeneratedData[findMaterialIndex].materialdescription;
              const batchNumber = allGeneratedData[findMaterialIndex].batchnumber;
              const producedQuantity = parseInt(allGeneratedData[findMaterialIndex]
                .updatedQuantity, 10);
              const combinationKey = `${description}-${batchNumber}`;
              if (!deductedMap[combinationKey] && element1.balancequantity >= producedQuantity) {
                element1.balancequantity -= producedQuantity;
                element1.producedquantity += producedQuantity;
                deductedMap[combinationKey] = true; // Mark combination as deducted
              }
            }
          }
          for (let index = 0; index < this.listOfAllParts.length; index += 1) {
            const element = this.listOfAllParts[index];
            const updatePayloadObject = {
              id: element._id,
              balancequantity: element.balancequantity,
              producedquantity: element.producedquantity,
            };
            updateDataPayload.push(updatePayloadObject);
          }
          const lastIndex = allGeneratedData.lastIndexOf(allGeneratedData
            .find((index) => index !== -1));
          const updatebarcodepayload = {
            id: allGeneratedData[lastIndex].batchcode.id,
            payload: {
              latestbatchcode: allGeneratedData[lastIndex].batchcode.barcode,
            },
          };
          console.log('packaginrecords', packagingRecords);
          console.log('listofparts', updateDataPayload);
          console.log('updatebarcodepayload', updatebarcodepayload);
          if (packagingRecords && packagingRecords.length && updatebarcodepayload
            && updateDataPayload) {
            const createPackageRecord = await this.createBulkRecords(packagingRecords);
            const updateLatestBarcode = await this.updateRecordById(updatebarcodepayload);
            const updateAsemblyRecords = await this.updateRecord(updateDataPayload);
            const time = formatDate(new Date(this.serverTime), 'HH:mm');
            if (createPackageRecord && updateAsemblyRecords && updateLatestBarcode) {
              this.printDataOnSaveModule(listOfBarcodeData);
              this.alert = {
                show: true,
                text: `${time}: Data saved successfully!`,
                type: 'success',
              };
            } else {
              this.alert = {
                show: true,
                text: `${time}: Data submission failed!`,
                type: 'error',
              };
            }
          }
        }
      }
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
    async submit() {
      this.openChildPopup();
    },
    deleteRow(index) {
      const findMaterialquantity = this.materialTypeQuantity.findIndex((obj) => obj.materialtype
        === this.listOfChildParts[index].materialdescription);
      if (findMaterialquantity >= 0) {
        this.materialTypeQuantity[findMaterialquantity].producedquantity
          -= this.listOfChildParts[index].producedquantity;
        this.materialTypeQuantity[findMaterialquantity].remainingquantity
          += this.listOfChildParts[index].producedquantity;
      }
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
