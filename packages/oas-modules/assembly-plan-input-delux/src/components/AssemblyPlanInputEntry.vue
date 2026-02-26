<template>
  <div>
    <div>
      <v-btn
          color="primary"
          class="white--text"
          style="margin-top: -1%"
          @click="$router.push({
            name: 'assemblyPlanInput',
          })"
          :loading="loading"
        >
        <v-icon left small>mdi-arrow-left</v-icon>
       Back
      </v-btn>
      <v-btn
          color="secondary"
          class="white--text"
          style="margin-top: -1%; margin-left: 1%"
          @click="openBarcodePopup"
          :loading="loading"
        >
       Show Details
      </v-btn>
      <v-btn
          color="secondary"
          class="white--text"
          style="margin-left: 1%; margin-top: -1%;"
          @click="openTechnicalDetailPopup"
          :loading="loading"
        >
       Other Details
      </v-btn>
       <v-btn
          color="secondary"
          class="white--text"
          style="margin-left: 1%; margin-top: -1%;"
          @click="openPreviewPopup"
          :loading="loading"
        >
       SOP Details
      </v-btn>
    </div>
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
                      <v-col cols="5">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Material Type
                        </v-chip>
                      </v-col>
                      <v-col cols="3">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Batch
                        </v-chip>
                      </v-col>
                      <v-col cols="2">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Available Qty
                        </v-chip>
                      </v-col>
                      <v-col cols="2">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Scanned Qty
                        </v-chip>
                      </v-col>
                    </v-row>
                  </div>
                  <div v-for="(item, index) in materialTypeQuantity" :key="index">
                    <v-row v-if="item.sumProduced > 0">
                      <v-col cols="5">
                        <div class="float-left transparent bold" style="color: white;">
                          {{ item.standarddescription }}
                        </div>
                      </v-col>
                      <v-col cols="3">
                         <!-- <v-tooltip bottom>
                          <template v-slot:activator="{ on }">
                            <v-chip small label v-on="on" class="float-left transparent"
                              style="font-size:16px">
                              {{ item.batchnumber }}
                            </v-chip>
                          </template> -->
                        <div class="float-left transparent bold"
                          style="color: white; margin-left: 5%;">
                          {{ item.batchnumber }}
                        </div>
                        <!-- </v-tooltip> -->
                      </v-col>
                      <v-col cols="2">
                        <v-chip small label class="float-left transparent" style="font-size:16px">
                          {{ item.sumProduced }}
                        </v-chip>
                      </v-col>
                      <v-col cols="2">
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
                  <v-row>
                    <v-col cols="3">
                      <v-btn
                        color="secondary"
                        class="white--text"
                        style="width: 80%;"
                        @click="clear"
                        :disabled="loading"
                      >
                        Clear
                      </v-btn>
                    </v-col>
                    <v-col cols="3">
                      <v-btn
                        color="secondary"
                        class="white--text"
                        style="width: 80%;"
                        @click="add"
                        :disabled="!isValidQrCode"
                        :loading="loading"
                      >
                        Add
                      </v-btn>
                    </v-col>
                    <v-col cols="3">
                      <v-btn
                        color="primary"
                        class="white--text"
                        style="width: 80%;"
                        @click="submit"
                        :disabled="!submitted"
                        :loading="loading"
                      >
                        Validate
                      </v-btn>
                    </v-col>
                    <v-col cols="3">
                      <v-btn
                        color="secondary"
                        class="white--text"
                        style="width: 80%;"
                        @click="submitMarkingData"
                        :disabled="!marking"
                        :loading="loading"
                      >
                      Send To Marking
                      </v-btn>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col cols="3">
                    </v-col>
                    <v-col cols="3">
                    </v-col>
                    <v-col cols="3">
                    </v-col>
                    <v-col cols="3">
                      <v-btn
                        color="secondary"
                        class="white--text"
                        style="width: 80%;"
                        @click="skipMarkingData"
                        :disabled="!skipMarking"
                        :loading="loading"
                      >
                        Without Marking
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
            <v-row>
              <v-col
                cols="6">
                <v-card
                  flat
                  dark
                  :class="theme.isDark ? 'secondary' : 'primary'"
                >
                  <v-card-text v-if="(packingInfo && packingInfo.packagingQuantity > 0)">
                    <div>
                      <v-row>
                        <v-col col="1">
                          <span>Box Quantity from SAP</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ actualBoxDetails.perBoxQuantity }}
                          </v-chip>
                        </v-col>
                      </v-row>
                      <v-row style="margin-top:-3%;">
                        <v-col col="1">
                          <span>Remaining Qty</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ actualBoxDetails.remainingQuantity }}
                          </v-chip>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col col="1">
                          <span>Output Qty</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ actualBoxDetails.outputQuantity}}
                          </v-chip>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col col="1">
                          <span>Sticker Printed</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ parseInt(actualBoxDetails.stickercount, 10) }}
                          </v-chip>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col col="1">
                          <span>Sticker Print Qty</span>
                        </v-col>
                        <v-col cols="6">
                          <v-text-field
                            dense
                            outlined
                            v-model="actualBoxDetails.materialIssuedQuantity"
                            type="number"
                            min="1"
                            style="margin-top:-3%;width: 80%;"
                            @change="validateBoxData"
                          >
                          </v-text-field>
                        </v-col>
                      </v-row>
                      <v-row v-if="this.actualBoxDetails.weightrequired === 'YES'">
                        <v-col col="1">
                          <span>Weight Of Box</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ actualBoxDetails.weight > 0 ? actualBoxDetails.weight : 0 }}
                            <v-icon v-if="actualBoxDetails.weightOk"
                              large color="secondary" style="margin-left: 20%; margin-top: -3%;">
                              mdi-check-bold
                            </v-icon>
                            <v-icon v-else large color="red" style="margin-left: 20%;
                              margin-top: -3%;">
                              mdi-close-thick
                            </v-icon>
                          </v-chip>
                        </v-col>
                      </v-row>
                      <v-row v-else style="margin-top: 6%;">
                        <v-col col="12">
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col col="1">
                        </v-col>
                        <v-col col="6">
                          <v-btn
                              color="secondary"
                              class="white--text"
                              style="width: 80%;"
                              :disabled="!validated || !weightValidaton"
                              @click="submitBoxData"
                              :loading="loading"
                            >
                              Print Box
                          </v-btn>
                        </v-col>
                      </v-row>
                    </div>
                  </v-card-text>
                </v-card>
              </v-col>
              <v-col
                cols="6">
                <v-card
                  flat
                  dark
                  :class="theme.isDark ? 'secondary' : 'primary'"
                >
                  <v-card-text v-if="(packingInfo && packingInfo.packagingQuantity)">
                    <div>
                      <v-row>
                        <v-col col="1">
                          <span>Pallet Quantity from SAP</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ actualPalletDetails.perPalletQuantity }}
                          </v-chip>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col col="1">
                          <span>Available Qty</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ actualPalletDetails.availableQuantity }}
                          </v-chip>
                        </v-col>
                      </v-row>
                      <v-row style="margin-top:-3%;">
                        <v-col col="1">
                          <span>Remaining Qty</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ actualPalletDetails.remainingQuantity }}
                          </v-chip>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col col="1">
                          <span>Output Qty</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ actualPalletDetails.outputQuantity}}
                          </v-chip>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col col="1">
                          <span>Sticker Printed</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ parseInt(actualPalletDetails.stickercount, 10) }}
                          </v-chip>
                        </v-col>
                      </v-row>
                      <v-row>
                         <v-col col="1">
                          <span>Sticker Print Qty</span>
                        </v-col>
                        <v-col cols="6">
                          <v-text-field
                            dense
                            outlined
                            v-model="actualPalletDetails.materialIssuedQuantity"
                            type="number"
                            min="1"
                            style="margin-top:-3%;width: 80%;"
                            @change="validatePalletData"
                          >
                          </v-text-field>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col col="1">
                        </v-col>
                        <v-col col="6">
                          <v-btn
                            color="secondary"
                            class="white--text"
                            style="width: 80%;"
                            :disabled="!printPallet && blockTiming"
                            @click="submitAllData"
                            :loading="loading"
                          >
                            Print Pallet
                          </v-btn>
                        </v-col>
                      </v-row>
                    </div>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="4">
             <v-row>
              <v-col v-if="allPreviousRecords && allPreviousRecords.length" cols="12">
                <v-card
                  flat
                  dark
                  :class="theme.isDark ? 'secondary' : 'primary'"
                >
                <v-card-text>
                  <div>
                    <v-row>
                      <v-col cols="3">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Code
                        </v-chip>
                      </v-col>
                      <v-col cols="3">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Type
                        </v-chip>
                      </v-col>
                      <v-col cols="3">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Batch
                        </v-chip>
                      </v-col>
                      <v-col cols="3">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Quantity
                        </v-chip>
                      </v-col>
                    </v-row>
                  </div>
                  <div v-for="(item, index) in allPreviousRecords" :key="index">
                    <v-row>
                      <v-col cols="3">
                        <v-chip small label class="float-left transparent"
                          style="font-size:16px">
                          {{ item.batchcode.barcode }}
                        </v-chip>
                      </v-col>
                      <v-col cols="3">
                        <v-tooltip bottom>
                          <template v-slot:activator="{ on }">
                            <v-chip small label v-on="on" class="float-left transparent"
                              style="font-size:16px">
                              {{ item.materialdescription }}
                            </v-chip>
                          </template>
                          {{ item.materialdescription }}
                        </v-tooltip>
                      </v-col>
                       <v-col cols="3">
                        <v-tooltip bottom>
                          <template v-slot:activator="{ on }">
                            <v-chip small label  v-on="on" class="float-left transparent"
                              style="font-size:16px;">
                              {{ item.batchnumber }}
                            </v-chip>
                          </template>
                          {{ item.batchnumber }}
                        </v-tooltip>
                      </v-col>
                      <v-col cols="3">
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
              <v-col
                cols="12">
                <v-card
                  flat
                  dark
                  :class="theme.isDark ? 'secondary' : 'primary'"
                >
                  <v-card-title> Assembly Plan Details </v-card-title>
                  <v-card-text v-if="selectedProductionOrder">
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
                          <span>FG Description</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ selectedProductionOrder.fgdescription }}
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
                      <!-- <v-row>
                        <v-col col="1">
                          <span> Output Quantity</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ outputQuantity }}
                          </v-chip>
                        </v-col>
                      </v-row> -->
                    </div>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
            <v-row>
              <v-col col="6">
                <v-btn
                  color="secondary"
                  class="white--text"
                  style="width: 60%; margin-left: 20%; margin-top: 5%;"
                  @click="submitIndividualBox"
                  :loading="loading"
                >
                  Print Individual Box
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <show-marking-modal
      :selectedProductionData="selectedProductionOrder"
      :desplaybatchrecord="allDisplayRecords"
      :allgeneratedbatches="allGenratedMBData"
      @marking-quantity-selected="submitMarkData"
      @complete-marking="completeMarking"
      :submitType="submitMarkingType"
      :packagingDetails="packingInfo"
      :actualPalletDetails="actualPalletDetails"
      :lineMarkingDetails="LineMarkingMachineDetails"
      ref="showMarkingRef"
    />
    <show-barcodes-modal
      ref="showBarcodesRef"
      :materialTypeQuantity="listOfAllParts"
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
    <div id="printIndivisualBox" class="d-none d-print-block">
      <div v-for="(item, index) in latestBarcodeIndData"
      :key="index">
        <div class="modulestring">
          <div v-html="printIndividualBoxTable(item)" />
        </div>
      </div>
    </div>
    <div id="printBox" class="d-none d-print-block">
      <div v-for="(item, index) in latestBarcodeBoxData"
      :key="index">
      <div class="modulestring">
        <div v-html="printBoxTable(item)" />
      </div>
      </div>
    </div>
    <div id="print" class="d-none d-print-block">
      <div v-for="(item, index) in latestBarcodePalletData"
      :key="index">
        <div class="qr" v-if="actualPalletDetails.labeltype === 'Pallet'">
          <qr-code :text="item.binbarcode" :size=120 ></qr-code>
        </div>
        <div class="modulestring">
          <div v-html="printPalletTable(item)" />
        </div>
      </div>
    </div>
    <auth-by-role role="ADMIN" :openAuthDialog="openAuthDialog"
        @updateOpenAuthDialog="openAuthDialog=false" @success="successResponse" />
  </div>
</template>

<script>
import socketioclient from 'socket.io-client';
import Printd from 'printd';
import JsBarcode from 'jsbarcode';
// import Barcode from 'vue-barcode';
import { mapState, mapActions, mapGetters } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import ShowMarkingModal from '../components/ShowMarkingModal.vue';
import ShowBarcodesModal from '../components/ShowBarcodesModal.vue';
import ShowTechnicalDetailsModal from '../components/ShowTechnicalDetailsModal.vue';
import Preview from '../components/Preview.vue';
import AuthByRole from '../../../../ui-components/widgets/Auth/AuthByRole.vue';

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
      barcodeOptions: {
        format: 'CODE39',
        barWidth: 2,
        barHeight: 100,
        height: 60,
        width: 5,
        fontSize: 25,
        displayValue: true,
        background: '#fff',
        lineColor: '#000',
        fontOptions: 'bold',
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
      generateNewBatch: false,
      submitted: false,
      scanQrCode: '',
      validated: false,
      marking: false,
      skipMarking: false,
      outputQuantity: 0,
      barcodeData: {},
      allMarkingDetails: {},
      allLineMarkingDetails: {},
      LineMarkingMachineDetails: [],
      componentQuantity: 1,
      materialTypeQuantity: [],
      allPartsData: [],
      listOfAllParts: [],
      assemblyParts: [],
      latestBarcodePalletData: [],
      latestBarcodeBoxData: [],
      latestBarcodeIndData: [],
      scannedCount: 0,
      generatedRecords: [],
      finalBatches: [],
      groupedMaterialDescriptions: [],
      allDisplayRecords: [],
      allGenratedMBData: [],
      allPreviousRecords: [],
      previouPackagingRecords: [],
      previousMarkingRecords: [],
      previousScanningRecords: [],
      allUniquePreviousRecords: [],
      allScannedParts: [],
      bomComponentData: [],
      sapProductionOrders: [],
      packingInfo: {},
      selectedProductionOrder: null,
      fgdescription: null,
      maxPalletNo: 0,
      newMonthStarted: false,
      showMarketDrop: false,
      afterMarket: false,
      previousMarkingFound: false,
      selectedFGData: {},
      packagingDetails: {},
      actualBoxDetails: {
        weight: 0,
        weightOk: false,
      },
      actualPalletDetails: {},
      printPallet: false,
      blockTiming: false,
      weightValidaton: false,
      openAuthDialog: false,
      submitMarkingType: '',
      printBoxTemplate: '',
      printPalletTemplate: '',
      printIndBoxTemplate: '',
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
        font-size: 28px;
        letter-spacing: 0.5px;
        margin-left: 10px;
      }
      .modulestring {
        float: left;
        padding-left: 20px;
        padding-top: 10px;
        font-weight: bold;
        font-size: 28px;
      }`,
    };
  },
  components: {
    ShowBarcodesModal,
    ShowTechnicalDetailsModal,
    ShowMarkingModal,
    Preview,
    AuthByRole,
  },
  async created() {
    this.selectedProductionOrder = this.$route.params.selectedItem;
    if (!this.selectedProductionOrder) {
      await this.fetchMachine();
      this.selectedProductionOrder = await this.fetchProductionById(this.id);
    }
    this.fetchMarkData();
    // console.log('this.actualBoxDetails', this.actualBoxDetails);
    this.socket = socketioclient.connect('http://');
    this.socket.on('connect', () => {
      console.log('Connected');
    });
    this.socket.on('update_weight', async (data) => {
      // console.log('data', data);
      if (data && this.actualBoxDetails.weightrequired === 'YES') {
        this.actualBoxDetails.weight = data.weight.toFixed(3);
        if (data.isOk) {
          this.actualBoxDetails.weightOk = true;
          this.weightValidaton = true;
        } else {
          this.weightValidaton = false;
          this.actualBoxDetails.weightOk = false;
        }
      }
    });
    await this.getMe();
  },
  beforeDestroy() {
    this.alert = {
      show: false,
      text: '',
      type: '',
    };
    this.assemblyParts = [];
    this.groupedMaterialDescriptions = [];
    this.assemblyParts = [];
    this.materialTypeQuantity = [];
    this.allPartsData = [];
    this.listOfAllParts = [];
    this.latestBarcodePalletData = [];
    this.latestBarcodeBoxData = [];
    this.latestBarcodeIndData = [];
    this.scannedCount = 0;
    this.generatedRecords = [];
    this.finalBatches = [];
    this.groupedMaterialDescriptions = [];
    this.allDisplayRecords = [];
    this.allGenratedMBData = [];
    this.allPreviousRecords = [];
    this.previouPackagingRecords = [];
    this.allUniquePreviousRecords = [];
    this.allScannedParts = [];
    this.LineMarkingMachineDetails = [];
    // this.clearAllData();
  },
  computed: {
    ...mapGetters('user', ['siteName']),
    ...mapGetters('assemblyplaninput', ['toCode39FullASCII']),
    ...mapState('calendar', ['businessTime']),
    ...mapState('helper', ['serverTime', 'selectedOperator', 'selectedAsset']),
    ...mapState('assemblyplaninput', ['machineDetails']),
    id() {
      return this.$route.params.id;
    },
    disableClearBtn() {
      return (!this.scanQrCode)
        || this.submitted;
    },
  },
  mounted() {
    this.print = new Printd();
  },
  methods: {
    ...mapActions('helper', ['getServerTime']),
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('user', ['getMe']),
    ...mapActions('assemblyplaninput', [
      'savePackagingRecord',
      'fetchRecordsByLineQuery',
      'fetchNextMachine',
      'updateRecord',
      'updateRecordById',
      'createBulkRecords',
      'fetchYearDetails',
      'fetchMonthDetails',
      'fetchLatestBarcode',
      'fetchPackingDetails',
      'fetchProductionById',
      'fetchMachine',
      'fetchSAPData',
      'postSAPRecords',
      'fetchStorageLocation',
      'fetchBarcodeLocation',
      'fetchMarkingDetails',
      'saveMarkingRecord',
      'createScannedRecords',
      'createPackRecords',
      'fetchLineMarkingDetails',
      'fetchMarkingOutputDetails',
      'fetchFGCodeDetails',
      'updatePreviousFGCodeRecord',
      'updatePreviousScanningRecord',
      'updatePreviousMarkingRecord',
      'createPackingBoxRecords',
      'savePackingInfo',
      'fetchPackingInfo',
    ]),
    printPalletTable(item) {
      let template;
      template = this.printPalletTemplate.replace(/\$\{item\.(\w+)\}/g, (_, key) => item[key] || '');
      template = template.replace(/\$\{this\.\$t\('(\w+)'\)\}/g, (_, key) => this.$t(key) || '');
      return template;
    },
    printBoxTable(item) {
      let template;
      template = this.printBoxTemplate.replace(/\$\{item\.(\w+)\}/g, (_, key) => item[key] || '');
      template = template.replace(/\$\{this\.\$t\('(\w+)'\)\}/g, (_, key) => this.$t(key) || '');
      return template;
    },
    printIndividualBoxTable(item) {
      let template;
      template = this.printIndBoxTemplate.replace(/\$\{item\.(\w+)\}/g, (_, key) => item[key] || '');
      template = template.replace(/\$\{this\.\$t\('(\w+)'\)\}/g, (_, key) => this.$t(key) || '');
      return template;
    },
    async submitIndividualBox() {
      this.latestBarcodeIndData = [];
      const listOfBarcodeData = [];
      const fetchSingleBox = await this.fetchRecordsByLineQuery({
        elementName: 'labeldesign',
        query: `?query=labelname=="${this.actualBoxDetails.individuallabeltype}"`,
      });
      if (fetchSingleBox && fetchSingleBox.length) {
        const boxDetails = fetchSingleBox[0];
        this.printIndBoxTemplate = boxDetails.template;
        listOfBarcodeData.push({
          binbarcode: this.packingInfo.barcode,
          productionorderno: this.selectedProductionOrder.productionorderno,
          fgcode: this.selectedProductionOrder.fgcode,
          fgquantity: this.selectedProductionOrder.fgquantity,
          producedquantity: parseFloat(this.actualBoxDetails.materialIssuedQuantity, 10),
          fgdescription: this.fgdescription,
          customernumber: this.actualBoxDetails.customernumber,
          customervendorcode: this.actualBoxDetails.customervendorcode,
          catalogreferenceno: this.actualBoxDetails.catalogreferenceno,
          internaldiameter: this.actualBoxDetails.innerdiameterlabel,
          externaldiameter: this.actualBoxDetails.outerdiameterlabel,
          height: this.actualBoxDetails.heightlabel,
        });
        this.printDataOnIndividualBox(listOfBarcodeData);
      }
    },
    async printDataOnIndividualBox(barcodeArr, index = 0) {
      if (barcodeArr.length > index) {
        this.latestBarcodeIndData = [barcodeArr[index]];
        const latestBarcode = { ...this.latestBarcodeIndData[0] };
        this.$nextTick(() => {
          // Generate barcodes after the HTML has been rendered
          this.generateBarcode('fgbarcode2', latestBarcode.fgdescription, true);
          this.generateBarcode('fgcodebarcode2', latestBarcode.fgcode, true);
          this.generateBarcode('producedqtybarcode2', latestBarcode.producedquantity, true);
          this.generateBarcode('binbarcode2', latestBarcode.binbarcode, false);
          this.generateBarcode('productionorderno2', latestBarcode.productionorderno, true);
          this.generateBarcode('supplier2', latestBarcode.customervendorcode, true);
          this.generateBarcode('customerno2', latestBarcode.customernumber, true);
          this.generateBarcode('catalogreferenceno2', latestBarcode.catalogreferenceno, true);
        });
        setTimeout(() => {
          this.print.print(document.getElementById('printIndivisualBox'), [this.tableStyle]);
        }, 500);
        index += 1;
        setTimeout(() => {
          this.printDataOnIndividualBox(barcodeArr, index);
        }, 2000);
      }
    },
    async printDataOnSaveModule(showMarketDrop, afterMarket,
      selectedFGData, barcodeArr, labelType, index = 0) {
      if (barcodeArr.length > index) {
        let showBarcodeValue = true;
        this.latestBarcodePalletData = [barcodeArr[index]];
        if (showMarketDrop && afterMarket && selectedFGData) {
          this.latestBarcodePalletData[0].fgcode = selectedFGData.tofgcode;
          this.latestBarcodePalletData[0].fgdescription = selectedFGData.catelognumber;
        }
        if (labelType === 'NTN') {
          showBarcodeValue = false;
        }
        const latestBarcode = { ...this.latestBarcodePalletData[0] };
        this.$nextTick(() => {
          // Generate barcodes after the HTML has been rendered
          this.generateBarcode('fgbarcode1', latestBarcode.fgdescription, showBarcodeValue);
          this.generateBarcode('fgcodebarcode1', latestBarcode.fgcode, showBarcodeValue);
          this.generateBarcode('producedqtybarcode1', latestBarcode.producedquantity, showBarcodeValue);
          this.generateBarcode('binbarcode1', latestBarcode.binbarcode, showBarcodeValue);
          this.generateBarcode('productionorderno1', latestBarcode.productionorderno, showBarcodeValue);
          this.generateBarcode('supplier1', latestBarcode.customervendorcode, showBarcodeValue);
          this.generateBarcode('customerno1', latestBarcode.customernumber, showBarcodeValue);
          this.generateBarcode('catalogreferenceno1', latestBarcode.catalogreferenceno, showBarcodeValue);
        });
        setTimeout(() => {
          this.print.print(document.getElementById('print'), [this.tableStyle]);
        }, 500);
        index += 1;
        setTimeout(() => {
          this.printDataOnSaveModule(showMarketDrop, afterMarket,
            selectedFGData, barcodeArr, labelType, index);
        }, 2000);
      }
    },
    generateBarcode(id, value, dispVal) {
      this.$nextTick(() => {
        const svgElement = document.getElementById(id);
        if (svgElement) {
          JsBarcode(svgElement, value, {
            format: 'CODE39',
            ascii: true,
            displayValue: dispVal,
            textMargin: 2,
            fontSize: 25,
            width: 2,
            height: 60,
            background: '#fff',
            lineColor: '#000',
            fontOptions: 'bold',
          });
        } else {
          console.error(`No SVG element found for id: ${id}`);
        }
      });
    },
    isValidCode39FullASCII(value) {
      return /^[\x20-\x7E]*$/.test(value);
    },
    async printDataOnSaveModuleBox(showMarketDrop, afterMarket,
      selectedFGData, barcodeArr, labelType, index = 0) {
      if (barcodeArr.length > index) {
        let showBarcodeValue = true;
        this.latestBarcodeBoxData = [barcodeArr[index]];
        if (showMarketDrop && afterMarket && selectedFGData) {
          this.latestBarcodeBoxData[0].fgcode = selectedFGData.tofgcode;
          this.latestBarcodeBoxData[0].fgdescription = selectedFGData.catelognumber;
        }
        if (labelType === 'NTN') {
          showBarcodeValue = false;
        }
        const latestBarcode = { ...this.latestBarcodeBoxData[0] };
        this.$nextTick(() => {
          // Generate barcodes after the HTML has been rendered
          this.generateBarcode('fgbarcode', latestBarcode.fgdescription, showBarcodeValue);
          this.generateBarcode('fgcodebarcode', latestBarcode.fgcode, showBarcodeValue);
          this.generateBarcode('producedqtybarcode', latestBarcode.producedquantity, showBarcodeValue);
          this.generateBarcode('binbarcode', latestBarcode.binbarcode, showBarcodeValue);
          this.generateBarcode('productionorderno', latestBarcode.productionorderno, showBarcodeValue);
          this.generateBarcode('supplier', latestBarcode.customervendorcode, showBarcodeValue);
          this.generateBarcode('customerno', latestBarcode.customernumber, showBarcodeValue);
          this.generateBarcode('catalogreferenceno', latestBarcode.catalogreferenceno, showBarcodeValue);
        });
        setTimeout(() => {
          this.print.print(document.getElementById('printBox'), [this.tableStyle]);
        }, 500);
        index += 1;
        setTimeout(() => {
          this.printDataOnSaveModuleBox(showMarketDrop, afterMarket,
            selectedFGData, barcodeArr, labelType, index);
        }, 2000);
      }
    },
    async fetchMarkOutput(linemarkingDetails) {
      const markingOutputFirst = await this.fetchMarkingOutputDetails({
        markingmachinename: linemarkingDetails.markingmachinename,
        productionorderno: this.selectedProductionOrder.productionorderno,
        markingstatus: 'complete',
      });
      // console.log('machine', linemarkingDetails.markingmachinename);
      // this.marking = true;
      // console.log('markingOutputFirst', markingOutputFirst);
      // console.log('allDis', this.allDisplayRecords[0]);
      if (markingOutputFirst && Object.keys(markingOutputFirst).length
        && this.allDisplayRecords && this.allDisplayRecords.length) {
        if (markingOutputFirst.marking_indication === 1) {
          if (markingOutputFirst.produce && markingOutputFirst.produce > 0) {
            const updateMarkingOutput = {
              id: markingOutputFirst._id,
              payload: {
                marking_status: 'closed',
              },
              elementName: 'markingoutput',
            };
            if (this.allDisplayRecords[0].packagingQuantity === 0) {
              this.allDisplayRecords[0].packagingQuantity = parseFloat(markingOutputFirst
                .produce);
            } else {
              this.allDisplayRecords[0].packagingQuantity = parseFloat(markingOutputFirst
                .produce) + parseFloat(this.allDisplayRecords[0].packagingQuantity);
            }
            this.allDisplayRecords[0].updatedQuantity = parseFloat(this.allDisplayRecords[0]
              .sumScanned) - (parseFloat(this.allDisplayRecords[0].packagingQuantity));
            if (this.allDisplayRecords[0].updatedQuantity < 0) {
              this.allDisplayRecords[0].updatedQuantity = 0;
            }
            if (this.actualBoxDetails.remainingQuantity === 0) {
              this.actualBoxDetails.remainingQuantity = parseFloat(markingOutputFirst.produce);
            } else {
              this.actualBoxDetails.remainingQuantity += parseFloat(markingOutputFirst.produce);
            }
            if (this.actualPalletDetails.remainingQuantity === 0) {
              this.actualPalletDetails.remainingQuantity = parseFloat(markingOutputFirst.produce);
            } else {
              this.actualPalletDetails.remainingQuantity += parseFloat(markingOutputFirst.produce);
            }
            if (this.packingInfo.packagingQuantity === 0) {
              this.packingInfo.packagingQuantity = parseFloat(markingOutputFirst.produce);
            } else {
              this.packingInfo.packagingQuantity = parseFloat(markingOutputFirst.produce)
                + parseFloat(this.packingInfo.packagingQuantity);
            }
            let updatePreviousMark = true;
            const updatePrevMarkRecords = [];
            const allGeneratedDataLength = this.allGenratedMBData.length;
            if (this.allGenratedMBData && allGeneratedDataLength > 0) {
              for (let index2 = 0; index2 < allGeneratedDataLength; index2 += 1) {
                const element = this.allGenratedMBData[index2];
                const updatePreviousMarking = {
                  id: element._id,
                };
                if (parseFloat(this.allDisplayRecords[0].sumScanned) === parseFloat(this
                  .allDisplayRecords[0].packagingQuantity)) {
                  updatePreviousMarking.planstatus = 'completed';
                  updatePrevMarkRecords.push(updatePreviousMarking);
                }
                if (parseFloat(this.allDisplayRecords[0].packagingQuantity) > parseFloat(this
                  .allDisplayRecords[0].sumScanned)) {
                  updatePreviousMarking.planstatus = 'completed';
                  updatePrevMarkRecords.push(updatePreviousMarking);
                }
              }
            }
            if (updatePrevMarkRecords && updatePrevMarkRecords.length) {
              const updatePrevMarking = await this
                .updatePreviousMarkingRecord(updatePrevMarkRecords);
              if (updatePrevMarking) {
                updatePreviousMark = true;
              }
            }
            const updatePrevMarkObj = {
              id: this.allDisplayRecords[0]._id,
              payload: {
                packagingQuantity: parseFloat(this.allDisplayRecords[0].packagingQuantity),
                updatedQuantity: parseFloat(this.allDisplayRecords[0].updatedQuantity),
              },
              elementName: 'markingdetails',
            };
            const updatePrevPackObj = {
              id: this.packingInfo._id,
              payload: {
                packagingQuantity: parseFloat(this.packingInfo.packagingQuantity),
              },
              elementName: 'packinginformation',
            };
            const updatePrevScanData = [];
            const remainingQuantity = [];
            this.allGenratedMBData.forEach((obj) => {
              remainingQuantity.push({
                [obj.materialdescription]: (parseFloat(markingOutputFirst.produce, 10)
                  * parseFloat([obj.bomquantity], 10)),
              });
            });
            const scannedLength = this.allScannedParts.length;
            const remainingToSubtract = Object.assign(...remainingQuantity, {});
            for (let index1 = 0; index1 < scannedLength; index1 += 1) {
              const element = this.allScannedParts[index1];
              const description = element.materialdescription;
              if (remainingToSubtract[description] > 0 && element.balancequantity >= 0) {
                if (element.balancequantity >= remainingToSubtract[description]) {
                  element.balancequantity -= remainingToSubtract[description];
                  element.producedquantity += remainingToSubtract[description];
                  remainingToSubtract[description] = 0;
                } else {
                  element.producedquantity += element.balancequantity;
                  remainingToSubtract[description] -= element.balancequantity;
                  element.balancequantity = 0;
                }
              }
            }
            const updatedDataSub = [];
            for (let l = 0; l < this.allScannedParts.length; l += 1) {
              const element = this.allScannedParts[l];
              const updatePayloadObject = {
                id: element.scanningid,
                balancequantity: element.balancequantity,
                producedquantity: element.producedquantity,
              };
              updatedDataSub.push(updatePayloadObject);
              const updatePreviousScanned = {
                id: element._id,
                balancequantity: element.balancequantity,
                producedquantity: element.producedquantity,
              };
              if (parseFloat(this.allDisplayRecords[0].sumScanned) === parseFloat(this
                .allDisplayRecords[0].packagingQuantity)) {
                updatePreviousScanned.planstatus = 'completed';
              }
              if (parseFloat(this.allDisplayRecords[0].packagingQuantity) > parseFloat(this
                .allDisplayRecords[0].sumScanned)) {
                updatePreviousScanned.planstatus = 'completed';
              }
              updatePrevScanData.push(updatePreviousScanned);
            }
            if (updatePrevScanData && updatePrevScanData.length
              && updatedDataSub && updatedDataSub.length) {
              const updatedScanningData = await this.updateRecord(updatedDataSub);
              if (updatedScanningData) {
                const updatePrevScanned = await this
                  .updatePreviousScanningRecord(updatePrevScanData);
                if (updatePrevScanned) {
                  const updatedPrev = await this.updateRecordById(updatePrevMarkObj);
                  if (updatedPrev && updatePreviousMark) {
                    const updatePrevPack = await this.updateRecordById(updatePrevPackObj);
                    if (updatePrevPack) {
                      const updateMarkOutput = await this
                        .updateRecordById(updateMarkingOutput);
                      if (updateMarkOutput) {
                        await this.init();
                        this.marking = true;
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
      const markingOutputinProgress = await this.fetchMarkingOutputDetails({
        markingmachinename: linemarkingDetails.markingmachinename,
        productionorderno: this.selectedProductionOrder.productionorderno,
        markingstatus: 'inProgress',
      });
      // console.log('previo', this.previousMarkingFound, markingOutputinProgress);
      if (markingOutputinProgress
        && Object.keys(markingOutputinProgress).length) {
        this.marking = false;
      } else {
        const markingOutputClosed = await this.fetchMarkingOutputDetails({
          markingmachinename: linemarkingDetails.markingmachinename,
          productionorderno: this.selectedProductionOrder.productionorderno,
          markingstatus: 'closed',
        });
        // console.log('markingOutputClosed', markingOutputClosed);
        if (markingOutputClosed
          && Object.keys(markingOutputClosed).length
          && this.allDisplayRecords.length && this.allDisplayRecords[0].updatedQuantity > 0) {
          this.marking = true;
        }
      }
      if ((parseFloat(this.actualBoxDetails.materialIssuedQuantity) <= this.actualBoxDetails
        .remainingQuantity) && (this.actualBoxDetails.remainingQuantity > 0)
        && (this.actualBoxDetails.materialIssuedQuantity > 0)
        && (parseFloat(this.actualBoxDetails.materialIssuedQuantity) <= parseFloat(this
          .actualBoxDetails.perBoxQuantity) || (parseFloat(this.actualBoxDetails.perBoxQuantity)
            === 0 || undefined))
        && !(parseFloat(this.actualPalletDetails.availableQuantity) >= parseFloat(this
          .actualPalletDetails.perPalletQuantity))) {
        this.validated = true;
        this.alert.show = false;
      }
      if (parseFloat(this.actualBoxDetails.perBoxQuantity) === 0
        && parseFloat(this.actualPalletDetails.remainingQuantity) > 0
        && parseFloat(this.actualPalletDetails.materialIssuedQuantity) <= parseFloat(this
          .actualPalletDetails.remainingQuantity)
        && parseFloat(this.actualPalletDetails.materialIssuedQuantity) <= parseFloat(this
          .actualPalletDetails.perPalletQuantity)) {
        this.printPallet = true;
      }
      if (this.previousMarkingFound) {
        this.skipMarking = true;
      }
    },
    async fetchMarkData() {
      const linemarkingDetails = await this.fetchLineMarkingDetails();
      const linemarkingElement = 'linemarkingmachinemapping';
      const linemarkingQuery = `?query=linename=="${this.selectedAsset}"`;
      const allLineMarkingData = await this.fetchRecordsByLineQuery({
        elementName: linemarkingElement,
        query: linemarkingQuery,
      });
      if (allLineMarkingData && allLineMarkingData.length) {
        this.LineMarkingMachineDetails = allLineMarkingData;
      }
      const markingDetails = await this.fetchMarkingDetails(this.selectedProductionOrder
        .productionorderno);
      // // console.log('linemarkingDetails', linemarkingDetails);
      if (linemarkingDetails && Object.keys(linemarkingDetails).length) {
        this.allLineMarkingDetails = linemarkingDetails;
        if (markingDetails && Object.keys(markingDetails).length) {
          this.actualBoxDetails.perBoxQuantity = markingDetails.unitperboxmaster;
          this.actualBoxDetails.materialIssuedQuantity = markingDetails.unitperboxmaster;
          this.actualBoxDetails.individuallabeltype = markingDetails.indivisuallabeltype
            !== undefined || null ? markingDetails.indivisuallabeltype : 'Individual Box';
          this.actualBoxDetails.labeltype = markingDetails.industrialboxlabeltype
            !== undefined || null ? markingDetails.industrialboxlabeltype : 'Single Box';
          this.actualBoxDetails.catalogreferenceno = markingDetails.catalogreferenceno;
          this.actualBoxDetails.customernumber = markingDetails.customernumber;
          this.actualBoxDetails.customervendorcode = markingDetails.customervendorcode;
          this.actualBoxDetails.innerdiameterlabel = markingDetails.innerdiameterlabel;
          this.actualBoxDetails.outerdiameterlabel = markingDetails.outerdiameterlabel;
          this.actualBoxDetails.heightlabel = markingDetails.heightlabel;
          this.actualBoxDetails.weightrequired = markingDetails.weightrequired;
          this.actualBoxDetails.packaginglocation = markingDetails.packaginglocation3
            !== undefined || null ? markingDetails.packaginglocation3 : '-';
          if (this.actualBoxDetails.weightrequired === 'NO' || this.actualBoxDetails.weightrequired === '-') {
            this.weightValidaton = true;
          }
          if (this.actualBoxDetails.perBoxQuantity === '-') {
            this.actualBoxDetails.perBoxQuantity = 0;
            this.actualBoxDetails.materialIssuedQuantity = 0;
          }
          this.actualPalletDetails.perPalletQuantity = markingDetails.unitperboxpalet;
          this.actualPalletDetails.materialIssuedQuantity = markingDetails.unitperboxpalet;
          this.actualPalletDetails.labeltype = markingDetails.palletlabeltype !== undefined || null
            ? markingDetails.palletlabeltype : 'Pallet';
          this.actualPalletDetails.catalogreferenceno = markingDetails.catalogreferenceno;
          this.actualPalletDetails.partweight = markingDetails.weight;
          this.actualPalletDetails.customernumber = markingDetails.customernumber;
          this.actualPalletDetails.customervendorcode = markingDetails.customervendorcode;
          if (this.actualPalletDetails.perPalletQuantity === '-') {
            this.actualPalletDetails.perPalletQuantity = 0;
            this.actualPalletDetails.materialIssuedQuantity = 0;
          }
          this.actualPalletDetails.availableQuantity = 0;
          this.actualPalletDetails.stickercount = 0;
          this.actualPalletDetails.outputQuantity = 0;
        } else {
          this.actualBoxDetails.stickercount = 0;
          this.actualBoxDetails.perBoxQuantity = 0;
          this.actualBoxDetails.outputQuantity = 0;
          this.actualPalletDetails.stickercount = 0;
          this.actualPalletDetails.outputQuantity = 0;
          this.actualPalletDetails.perPalletQuantity = 0;
          this.actualPalletDetails.availableQuantity = 0;
        }
        this.allMarkingDetails = markingDetails;
        const miliSeconds = parseInt(linemarkingDetails.checkintervalsec, 10) * 1000;
        setInterval(async () => {
          await this.fetchMarkOutput(linemarkingDetails);
        }, miliSeconds);
        await this.init();
      }
    },
    async init() {
      // this.alert.show = false;
      this.loading = true;
      await this.getServerTime();
      if (this.selectedProductionOrder) {
        this.validated = false;
        this.submitted = false;
        const produtionElement = 'production';
        const productionQuery = `?query=productionorderno=="${this.selectedProductionOrder.productionorderno}"
          %26%26fgcode=="${this.selectedProductionOrder.fgcode}"%26%26linename=="${this.selectedAsset}"
          %26%26stagename=="${this.machineDetails.machinename}"`;
        const records = await this.fetchRecordsByLineQuery({
          elementName: produtionElement,
          query: productionQuery,
        });
        const sapElement = 'sapproductionorder';
        const sapQuery = `?query=productionorderno=="${this.selectedProductionOrder.productionorderno}"`;
        const sapproductiondata = await this.fetchRecordsByLineQuery({
          elementName: sapElement,
          query: sapQuery,
        });
        if (sapproductiondata && sapproductiondata.length) {
          this.sapProductionOrders = sapproductiondata;
          const bomKeys = [];
          if (sapproductiondata[0].fgdescription !== undefined || null) {
            this.fgdescription = sapproductiondata[0].fgdescription;
          }
          sapproductiondata.forEach((obj) => {
            if (bomKeys.indexOf(obj.materialdescription) === -1 && obj.receivingloc !== '9999') {
              bomKeys.push(obj.materialdescription);
            }
          });
          if (bomKeys && bomKeys.length) {
            this.bomComponentData = bomKeys;
          }
        }
        const { sequence } = this.machineDetails;
        const nextMachine = await this.fetchNextMachine(sequence + 1);
        const previousSingleRecords = await this.fetchPackingDetails({
          productionorderno: this.selectedProductionOrder.productionorderno,
          fgcode: this.selectedProductionOrder.fgcode,
          stagename: nextMachine[0].machinename,
        });
        if (previousSingleRecords && Object.keys(previousSingleRecords).length) {
          this.maxPalletNo = previousSingleRecords.palletno;
          const currentmonth = new Date(this.serverTime).getMonth() + 1;
          if (currentmonth !== previousSingleRecords.month) {
            this.newMonthStarted = true;
          }
        } else {
          this.maxPalletNo = 0;
        }
        const markingElement = 'markingdetails';
        const markingQuery = `?query=productionorderno=="${this.selectedProductionOrder.productionorderno}"
          %26%26stagename=="${nextMachine[0].machinename}"%26%26fgcode=="${this.selectedProductionOrder.fgcode}"
          %26%26linename=="${this.selectedAsset}"%26%26planstatus=="notStarted"&sortquery=createdTimestamp==-1`;
        const previousMarkingData = await this.fetchRecordsByLineQuery({
          elementName: markingElement,
          query: markingQuery,
        });
        const previousBoxElement = 'packingboxstickers';
        const previousBoxQuery = `?query=productionorderno=="${this.selectedProductionOrder.productionorderno}"
          %26%26stagename=="${nextMachine[0].machinename}"%26%26fgcode=="${this.selectedProductionOrder.fgcode}
          "%26%26linename=="${this.selectedAsset}"%26%26planstatus=="notStarted"&sortquery=createdTimestamp==-1`;
        const previousPrintedStickers = await this.fetchRecordsByLineQuery({
          elementName: previousBoxElement,
          query: previousBoxQuery,
        });
        if (previousPrintedStickers && previousPrintedStickers) {
          const sumOutQuant = previousPrintedStickers.reduce((accumulator,
            currentItem) => accumulator + currentItem.producedquantity, 0);
          this.actualBoxDetails.stickercount = previousPrintedStickers.length;
          this.actualBoxDetails.outputQuantity = sumOutQuant;
        } else {
          this.actualBoxDetails.stickercount = 0;
          this.actualBoxDetails.outputQuantity = 0;
        }
        const scanningElement = 'scanneddetails';
        const scanningQuery = `?query=productionorderno=="${this.selectedProductionOrder.productionorderno}"
          %26%26stagename=="Assembly"%26%26fgcode=="${this.selectedProductionOrder.fgcode}"
          %26%26linename=="${this.selectedAsset}"%26%26planstatus=="notStarted"&sortquery=createdTimestamp==-1`;
        const previousScannedData = await this.fetchRecordsByLineQuery({
          elementName: scanningElement,
          query: scanningQuery,
        });
        const assemblyPackingElement = 'assemblyproduction';
        const assemblyPackingQuery = `?query=productionorderno=="${this.selectedProductionOrder.productionorderno}"
          %26%26stagename=="${nextMachine[0].machinename}"%26%26fgcode=="${this.selectedProductionOrder.fgcode}"
          %26%26linename=="${this.selectedAsset}"%26%26semifinishedbarcode=="${previousSingleRecords.semifinishedbarcode}"&sortquery=createdTimestamp==-1`;
        const previousRecords = await this.fetchRecordsByLineQuery({
          elementName: assemblyPackingElement,
          query: assemblyPackingQuery,
        });
        const fgcodeElement = 'fgcodedetails';
        const fgcodeQuery = `?query=productionorderno=="${this.selectedProductionOrder.productionorderno}"
          %26%26fgcode=="${this.selectedProductionOrder.fgcode}"%26%26linename=="${this.selectedAsset}"
          %26%26planstatus=="notStarted"&sortquery=createdTimestamp==-1`;
        const previousFGCodeRecords = await this.fetchRecordsByLineQuery({
          elementName: fgcodeElement,
          query: fgcodeQuery,
        });
        if (previousFGCodeRecords && previousFGCodeRecords.length) {
          const previousFgRecord = previousFGCodeRecords[0];
          this.selectedFGData = previousFgRecord;
          this.afterMarket = previousFgRecord.afterMarket;
          this.showMarketDrop = previousFgRecord.showMarketDrop;
        }
        let allData = [];
        const prevSingleQuery = `?query=productionorderno=="${this.selectedProductionOrder.productionorderno}"
        %26%26stagename=="${nextMachine[0].machinename}"%26%26fgcode=="${this.selectedProductionOrder.fgcode}"
        %26%26linename=="${this.selectedAsset}"&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`;
        const previousSingleMarkData = await this.fetchRecordsByLineQuery({
          elementName: markingElement,
          query: prevSingleQuery,
        });
        // console.log('previousSingleMarkData', previousSingleMarkData);
        if (previousSingleMarkData && previousSingleMarkData.length) {
          const previousPackingInfo = await this.fetchPackingInfo({
            productionorderno: this.selectedProductionOrder.productionorderno,
            fgcode: this.selectedProductionOrder.fgcode,
            batchcode: previousSingleMarkData[0].barcode,
          });
          // console.log('previousPackingInfo', previousPackingInfo);
          if (previousPackingInfo) {
            this.packingInfo = previousPackingInfo;
            this.actualBoxDetails.remainingQuantity = this.packingInfo.packagingQuantity;
            this.actualPalletDetails.remainingQuantity = this.packingInfo.packagingQuantity;
            if (parseFloat(this.actualBoxDetails.remainingQuantity)
              <= parseFloat(this.actualBoxDetails.perBoxQuantity)
              && parseFloat(this.actualBoxDetails.remainingQuantity) !== 0) {
              this.actualBoxDetails.materialIssuedQuantity = this.actualBoxDetails
                .remainingQuantity;
            }
            if (parseFloat(this.actualPalletDetails.remainingQuantity)
              <= parseFloat(this.actualPalletDetails.perPalletQuantity)
              && parseFloat(this.actualBoxDetails.remainingQuantity) !== 0) {
              this.actualPalletDetails.materialIssuedQuantity = this.actualPalletDetails
                .remainingQuantity;
            }
          }
        }
        // console.log('previousSingleMarkData', previousSingleMarkData);
        if (previousMarkingData && previousMarkingData.length) {
          previousMarkingData.forEach((element) => {
            element.batchcode = {
              barcode: element.barcode,
              batchcodeid: element.batchcodeid,
              update: element.update,
            };
            element.id = element._id;
          });
          // console.log('previousMarkingData', previousMarkingData);
          this.previousMarkingRecords = previousMarkingData;
          this.allPreviousRecords = this.previousMarkingRecords;
          this.allUniquePreviousRecords = this.previousMarkingRecords;
          const minObject = this.previousMarkingRecords.reduce((min, obj) => {
            if (parseFloat(obj.packagingQuantity) > 0 || parseFloat(obj.remainingQuantity) > 0) {
              return obj;
            }
            return (obj.sumScanned
              < min.sumScanned ? obj : min);
          });
          this.allDisplayRecords = [minObject];
          // console.log('minObject', minObject);
          // if (minObject.remainingQuantity > 0) {
          //   this.marking = true;
          // }
          // console.log('this.allDis', this.allDisplayRecords);
          this.actualPalletDetails.stickercount = minObject.stickercount > 0
            ? minObject.stickercount : 0;
          this.allGenratedMBData = this.previousMarkingRecords;
          this.previousMarkingFound = true;
        } else {
          this.allPreviousRecords = [];
          this.allUniquePreviousRecords = [];
        }
        if (previousScannedData && previousScannedData.length) {
          // console.log('previousScannedData', previousScannedData);
          this.allScannedParts = previousScannedData;
          this.previousScanningRecords = previousScannedData;
        }
        if (previousRecords && previousRecords.length) {
          const uniqueArrayData = {};
          const filteredRecords = previousRecords.filter((obj) => obj.storagelocation !== '9999');
          filteredRecords.forEach((ele) => {
            const {
              batchnumber,
              semifinishedbarcode,
              producedquantity,
            } = ele;
            const key = `${semifinishedbarcode}-${batchnumber}`;
            if (!uniqueArrayData[key]) {
              uniqueArrayData[key] = {
                outquantity: 0,
                stickercount: 0,
              };
            }
            uniqueArrayData[key].stickercount += 1;
            uniqueArrayData[key].outquantity += producedquantity;
          });
          const uniqueArrayDataList = Object.values(uniqueArrayData);
          // console.log('uniqueArrayDataList', uniqueArrayDataList);
          const minValue = uniqueArrayDataList.reduce((min, current) => (
            current.outquantity < min ? current.outquantity : min
          ), uniqueArrayDataList[0].outquantity);
          this.actualPalletDetails.outputQuantity = minValue;
          this.actualPalletDetails.stickercount = uniqueArrayDataList[0].stickercount;
        }
        if (this.previousMarkingRecords.length === 0 && previousRecords && previousRecords.length) {
          allData = previousRecords;
        }
        if (previousRecords && previousRecords.length) {
          this.previouPackagingRecords = previousRecords;
        }
        if (allData && allData.length) {
          const allGeneratedMBRecords = [];
          for (let k = 0; k < allData.length; k += 1) {
            const element1 = allData[k];
            if (element1.storagelocation !== '9999') {
              const objectData = {
                batchcode: { barcode: element1.semifinishedbarcode },
                materialdescription: element1.materialdescription,
                batchnumber: element1.batchnumber,
                sumScanned: element1.producedquantity,
              };
              allGeneratedMBRecords.push(objectData);
            }
          }
          const uniqueArrayData = {};
          allGeneratedMBRecords.forEach((element) => {
            const {
              batchnumber,
              batchcode,
              sumScanned,
            } = element;
            const key = `${batchcode.barcode}-${batchnumber}`;
            if (!uniqueArrayData[key]) {
              uniqueArrayData[key] = {
                ...element,
                sumScanned: 0,
                isComplete: false,
              };
            }
            uniqueArrayData[key].sumScanned += sumScanned;
          });
          const uniqueArrayDataList = Object.values(uniqueArrayData);
          this.allPreviousRecords = uniqueArrayDataList;
          this.allUniquePreviousRecords = uniqueArrayDataList;
        }
        if (records && records.length) {
          const uniqueArray = {};
          this.listOfAllParts = records;
          records.forEach((element) => {
            const {
              batchnumber,
              balancequantity,
            } = element;
            const key = `${batchnumber}`;
            if (!uniqueArray[key]) {
              uniqueArray[key] = {
                ...element,
                sumProduced: 0,
                sumScanned: 0,
                sumConsumed: 0,
                isComplete: false,
                // isPreviusBatch: false,
                // binwiseQty: '',
              };
            }
            uniqueArray[key].sumProduced += balancequantity;
          });
          const uniqueArrayList = Object.values(uniqueArray);
          const minValue = uniqueArrayList.reduce((min, current) => (
            current.sumProduced < min ? current.sumProduced : min
          ), uniqueArrayList[0].sumProduced);
          this.materialTypeQuantity = uniqueArrayList;
          this.outputQuantity = minValue;
        }
      }
      // console.log('this.actualPalletDetails', this.actualPalletDetails);
      this.fetching = false;
      this.loading = false;
    },
    sumByKey(arr) {
      const res = Array.from(arr.reduce((acc, { sumScanned, ...r }) => {
        const key = r.materialdescription;
        const current = acc.get(key) || { ...r, sumScanned: 0 };
        return acc.set(key, { ...current, sumScanned: current.sumScanned + sumScanned });
      }, new Map()).values());
      return res;
    },
    createBatches() {
      // Calculate the minimum value for each material description
      const materialMinimums = {};
      let processData = this.allPartsData;
      if (this.selectedProductionOrder.batchtype === 'SB') {
        processData = this.sumByKey(processData);
      }
      for (let i = 0; i < processData.length; i += 1) {
        const record = processData[i];
        // console.log('record', record);
        const { materialdescription, bomquantity } = record;
        let { sumScanned } = record;
        sumScanned = Math.floor(parseFloat(sumScanned, 10) / (bomquantity !== undefined || null
          ? parseFloat(bomquantity, 10) : 1));
        // console.log('sumScanned', sumScanned);
        if (!materialMinimums[materialdescription]) {
          materialMinimums[materialdescription] = sumScanned;
        } else {
          materialMinimums[materialdescription] = Math.min(
            materialMinimums[materialdescription],
            sumScanned,
          );
        }
      }
      // console.log('materialMinimums', materialMinimums);
      // Find the minimum value among material descriptions
      const outputQuantity = Math.min(...Object.values(materialMinimums));
      // console.log('outputQuantity', outputQuantity);
      if (Number.isNaN(outputQuantity) || outputQuantity === Infinity || outputQuantity === 0) {
        return;
      }
      const batches = {};
      const processMaterials = [];
      for (let i = 0; i < processData.length; i += 1) {
        const record = processData[i];
        const {
          materialdescription,
          batchnumber,
          sumScanned,
          materialnumber,
          requirementquantity,
          storagelocation,
          binbarcode,
          reservationnumber,
          scheduleddate,
          activitynumber,
          standarddescription,
        } = record;
        let { bomquantity } = record;
        bomquantity = parseFloat(bomquantity !== undefined || null ? bomquantity : 1);
        if (sumScanned > 0) {
          if (!batches[materialdescription]) {
            batches[materialdescription] = {};
          }
          // const quantityToProduce = Math.min(sumScanned, outputQuantity);
          if (!batches[materialdescription][batchnumber]) {
            batches[materialdescription][batchnumber] = 0;
          }
          if (outputQuantity > 0 && processMaterials.indexOf(materialdescription) === -1) {
            batches[materialdescription][batchnumber] += outputQuantity;
            batches[materialdescription][bomquantity] = bomquantity;
            batches[materialdescription].materialnumber = materialnumber;
            batches[materialdescription].requirementquantity = requirementquantity;
            batches[materialdescription].storagelocation = storagelocation;
            batches[materialdescription].binbarcode = binbarcode;
            batches[materialdescription].reservationnumber = reservationnumber;
            batches[materialdescription].scheduleddate = scheduleddate;
            batches[materialdescription].activitynumber = activitynumber;
            batches[materialdescription].standarddescription = standarddescription;
            processData[i].sumScanned -= outputQuantity;
            processMaterials.push(materialdescription);
          }
        }
      }
      // console.log('bathes', batches);
      this.finalBatches.push(batches);

      // Filter out records with sumScanned > 0
      this.allPartsData = processData.filter((record) => record.sumScanned > 0);

      // Recursive call to continue creating batches
      // if (processData.length > 0) {
      //   this.createBatches();
      // } else {
      this.generateRecordsFromFinalBatches();
      // }
      // Recursive call to continue creating batches
    },
    sortingOfKeys(obj) {
      const keys = Object.keys(obj).sort((a, b) => {
        const isNumericA = !Number.isNaN(Number(a));
        const isNumericB = !Number.isNaN(Number(b));
        if (isNumericA && isNumericB) {
          // If both are numeric, sort them numerically
          return parseFloat(a) - parseFloat(b);
        }
        if (isNumericA) {
          // If only a is numeric, it should come first
          return -1;
        }
        if (isNumericB) {
          // If only b is numeric, it should come first
          return 1;
        }
        // If neither is numeric, keep the original order
        return 0;
      });
      return keys;
    },
    async generateRecordsFromFinalBatches() {
      const bomComponentKeys = this.bomComponentData;
      // Iterate through finalbatches and generate records
      // console.log('this.finalBatches', this.finalBatches);
      const batchKeys = Object.keys(this.finalBatches);
      for (let i = 0; i < batchKeys.length; i += 1) {
        const batchKey = batchKeys[i];
        const batch = this.finalBatches[batchKey];
        // console.log('batch', batch);
        // console.log('bomComponentKeys', bomComponentKeys);
        // Filter material descriptions based on bomComponentKeys
        const filteredMaterialDescriptions = Object.keys(batch)
          .filter((materialdescription) => bomComponentKeys
            .includes(materialdescription));
        if (bomComponentKeys.every((key) => filteredMaterialDescriptions.includes(key))) {
          // Generate records for each material description
          const generatedRecords = filteredMaterialDescriptions.map((materialdescription) => {
            const batchInfo = batch[materialdescription];
            // console.log('batchInfo', batchInfo);
            // const sortedKeys = this.sortingOfKeys(batchInfo);
            // console.log('sortedKeys', sortedKeys);
            const batchNumbers = this.sortingOfKeys(batchInfo);
            // console.log('batchNumbers', batchNumbers);
            const {
              scheduleddate,
              reservationnumber,
              binbarcode,
              storagelocation,
              materialnumber,
              requirementquantity,
              activitynumber,
              standarddescription,
            } = batchInfo;
            // Assuming there's only one batch number per material description
            // const scheduledDate = batchInfo.scheduleddate;
            // const reservationNumber = batchInfo.reservationnumber;
            // const binBarcode = batchInfo.binbarcode;
            // const storageLocation = batchInfo.storagelocation;
            // const materialNumber = batchInfo.materialnumber;
            // const requirementQuantity = batchInfo.requirementquantity;
            const batchnumber = batchNumbers[1];
            const bomquantity = batchNumbers[0];
            // const [bomquantity, batchnumber] = batchNumbers;
            const sumScanned = batchInfo[batchnumber];
            return {
              materialdescription,
              batchnumber,
              bomquantity,
              requirementquantity,
              materialnumber,
              storagelocation,
              reservationnumber,
              scheduleddate,
              binbarcode,
              sumScanned,
              activitynumber,
              standarddescription,
            };
            // Filter out material descriptions with multiple batch numbers
          }).filter((record) => record !== null); // Remove null records
          // Add generated records to generatedRecords
          this.generatedRecords.push(generatedRecords);
        }
      }
      // console.log('this.generatedRecords', this.generatedRecords);
      if (this.generatedRecords && this.generatedRecords.length) {
        await this.getServerTime();
        const currentyear = new Date(this.serverTime).getFullYear();
        // const currentmonth = new Date(this.serverTime).toLocaleString('en-US',
        // { month: 'short' });
        const yearDetails = await this.fetchYearDetails({
          currentYear: currentyear,
          locationName: this.siteName,
        });
        // const monthDetails = await this.fetchMonthDetails(currentmonth);
        const latestBatchCode = await this.fetchLatestBarcode();
        // console.log('latestBatchCode', latestBatchCode);
        let currentCode = latestBatchCode.latestbatchcode.substring(2, 8);
        // const barcodeLoc = await this.fetchBarcodeLocation();
        const modifiedMonth = parseInt(latestBatchCode.modifiedtimestamp.split('-')[1], 10);
        const currentMonth = new Date(this.serverTime).getMonth() + 1;
        if (modifiedMonth !== currentMonth) {
          this.newMonthStarted = true;
        }
        const increment = true;
        const allGeneratedMBRecords = [];
        const allDataToPush = [];
        let generateNewBatchCode = false;
        let batchcode = '';
        for (let index = 0; index < this.generatedRecords.length; index += 1) {
          const element = this.generatedRecords[index];
          if (this.allUniquePreviousRecords && this.allUniquePreviousRecords.length) {
            if (this.selectedProductionOrder.batchtype === 'SB') {
              generateNewBatchCode = false;
              batchcode = this.allUniquePreviousRecords[0].batchcode.barcode;
              currentCode = batchcode;
            } else {
              const previousBatchNumbers = this.allUniquePreviousRecords
                .map((batch) => batch.batchnumber);
              const currentBatchNumbers = element.map((batch) => batch.batchnumber);
              const indexInArray1 = this.batchNumbersHaveChanged(previousBatchNumbers,
                currentBatchNumbers);
              if (indexInArray1) {
                generateNewBatchCode = true;
              }
              if (!generateNewBatchCode) {
                batchcode = this.allUniquePreviousRecords[0].batchcode.barcode;
                currentCode = batchcode;
              } else {
                generateNewBatchCode = true;
                batchcode = this.generateBatchCodes(currentCode, increment);
                currentCode = batchcode;
              }
            }
          } else {
            generateNewBatchCode = true;
            batchcode = this.generateBatchCodes(currentCode, increment);
            currentCode = batchcode;
          }
          for (let k = 0; k < element.length; k += 1) {
            const element1 = element[k];
            // const location = barcodeLoc.code;
            const generatedCode = generateNewBatchCode
              ? `${yearDetails.code}${yearDetails.locationcode}${batchcode}` : `${batchcode}`;
            element1.batchcode = {
              barcode: generatedCode,
              batchcodeid: latestBatchCode._id,
              update: generateNewBatchCode,
            };
            element1.id = element1._id;
            element1.remainingQuantity = 0;
            element1.packagingQuantity = 0;
            element1.binQuantity = 0;
            element1.quantBinPer = 0;
            element1.listOfPallets = [];
            element1.updatedQuantity = (parseFloat((element1.sumScanned.toFixed(0)), 10));
            element1.sumScanned = (parseFloat(element1.sumScanned, 10)
              * (element1.bomquantity !== undefined || null
                ? parseFloat(element1.bomquantity, 10) : 1));
            allGeneratedMBRecords.push(element1);
          }
          // console.log('allGeneratedMBRecords', allGeneratedMBRecords);
          const minObjectNB = element.reduce((min, obj) => (obj.sumScanned
            < min.sumScanned ? obj : min), element[0]);
          // console.log('minObject', minObjectNB);
          // console.log('generateNewBatchCode', generateNewBatchCode);
          // console.log('hello');
          allDataToPush.push(minObjectNB);
          this.allDisplayRecords = allDataToPush;
          if (this.allPreviousRecords && this.allPreviousRecords.length) {
            this.allPreviousRecords = [...allGeneratedMBRecords];
            this.allGenratedMBData = allGeneratedMBRecords;
          } else {
            this.allGenratedMBData = allGeneratedMBRecords;
            this.allPreviousRecords = allGeneratedMBRecords;
          }
        }
        // console.log('this.previousMarkingRecords', this.previousMarkingRecords);
        // console.log('allGeneratedMBRecords', allGeneratedMBRecords);
        // console.log('this.allDisplayRecords', this.allDisplayRecords);
        const markingDetails = await this.fetchMarkingDetails(this.selectedProductionOrder
          .productionorderno);
        const linemarkingDetails = await this.fetchLineMarkingDetails();
        // // console.log('markingDetails', markingDetails);
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        if (linemarkingDetails && markingDetails && Object.keys(markingDetails).length) {
          const markingOutputFirst = await this.fetchMarkingOutputDetails({
            markingmachinename: linemarkingDetails.markingmachinename,
            productionorderno: this.selectedProductionOrder.productionorderno,
            markingstatus: 'closed',
          });
          // // console.log('markingOutputFirst', markingOutputFirst);
          if (markingOutputFirst && Object.keys(markingOutputFirst).length) {
            if (markingOutputFirst.marking_indication === 1) {
              this.marking = true;
              this.skipMarking = true;
            }
          } else {
            this.marking = true;
            this.skipMarking = true;
          }
          this.allLineMarkingDetails = linemarkingDetails;
          this.allMarkingDetails = markingDetails;
        } else {
          this.skipMarking = true;
          this.alert = {
            show: true,
            text: `${time}: Marking details not found.`,
            type: 'error',
          };
        }
      }
    },
    batchNumbersHaveChanged(previousBatchNumbers, currentBatchNumbers) {
      let newBatchRequired = false;
      const batchMatched = currentBatchNumbers.filter((cb) => previousBatchNumbers.includes(cb));
      if (batchMatched.length !== previousBatchNumbers.length) {
        newBatchRequired = true;
      }
      return newBatchRequired;
    },
    generateBatchCodes(currentCode, increment) {
      const code = this.incrementCode(currentCode, increment);
      return code;
    },
    incrementCode(code, increment) {
      // Convert the code to a number
      let num = code;
      // Increment the number
      if (increment) {
        const incrementedText = this.getNextStringId(num);
        // console.log('incrementedText', incrementedText);
        num = incrementedText;
      }
      return num;
    },
    // getNextStringId(str) {
    //   // Assuming 'str' is a string of uppercase letters
    //   if ((str === 'ZZ') || (this.newMonthStarted)) {
    //     return 'AA';
    //   }
    //   const baseCode = str.charCodeAt(str.length - 1);
    //   let nextCode = baseCode + 1;
    //   if (nextCode > 90) {
    //     nextCode = 65;
    //   }
    //   const nextChar = String.fromCharCode(nextCode);
    //   if (nextChar === 'A' && str.length > 1) {
    //     const prefix = this.getNextStringId(str.slice(0, -1));
    //     return `${prefix}A`;
    //   }
    //   return str.slice(0, -1) + nextChar;
    // },
    getNextStringId(str) {
      // Reset to 'AAAAA' if reached 'ZZZZZ'
      // console.log('string', str);
      if (str === 'ZZZZZ') {
        return 'AAAAA';
      }
      const chars = str.split('');
      let carry = true;
      /* eslint-disable-next-line no-plusplus */
      for (let i = chars.length - 1; i >= 0 && carry; i--) {
        let code = chars[i].charCodeAt(0) + 1;
        if (code > 90) { // 'Z'
          code = 65; // reset to 'A'
          carry = true;
        } else {
          carry = false;
        }
        chars[i] = String.fromCharCode(code);
      }
      return chars.join('');
    },
    async assignScanCode() {
      const isValidQRCode = this.scanQrCode && this.scanQrCode.length >= 13;
      if (isValidQRCode) {
        const productionElement = 'production';
        const productionQuery = `?query=semifinishedbarcode=="${this.scanQrCode}"`;
        if (this.selectedProductionOrder.batchtype === 'SB') {
          this.fetching = true;
          const productionRecords = await this.fetchRecordsByLineQuery({
            elementName: productionElement,
            query: productionQuery,
          });
          const indexInArray1 = productionRecords.findIndex((obj1) => this.listOfAllParts
            .some((obj2) => obj1.productionorderno === obj2.productionorderno
            && obj1.fgcode === obj2.fgcode && obj1.materialrecieved === obj2.materialrecieved
            && obj1.semifinishedbarcode === obj2.semifinishedbarcode && obj1.batchnumber
            === obj2.batchnumber));
          if (indexInArray1 !== -1) {
            this.isValidQrCode = true;
            this.barcodeData = productionRecords[indexInArray1];
          } else {
            this.isValidQrCode = false;
          }
          if (this.allDisplayRecords && this.allDisplayRecords.length) {
            if (parseFloat(this.allDisplayRecords[0].updatedQuantity) > 0) {
              this.isValidQrCode = false;
            } else {
              this.isValidQrCode = true;
            }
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
              text: `${time}: ${this.allDisplayRecords && this.allDisplayRecords.length
                ? 'Please complete previous batch output quantity.' : `Scanned QR Code ${this.scanQrCode} is invalid.`}`,
              type: 'error',
            };
            this.$refs.scanQrCode.focus();
          }
          this.fetching = false;
        } else {
          this.fetching = true;
          const productionRecords = await this.fetchRecordsByLineQuery({
            elementName: productionElement,
            query: productionQuery,
          });
          const indexInArray1 = productionRecords.findIndex((obj1) => this.listOfAllParts
            .some((obj2) => obj1.productionorderno === obj2.productionorderno
            && obj1.fgcode === obj2.fgcode && obj1.materialrecieved === obj2.materialrecieved
            && obj1.semifinishedbarcode === obj2.semifinishedbarcode && obj1.batchnumber
            === obj2.batchnumber));
          if (indexInArray1 !== 1) {
            const findZeroIndex = this.materialTypeQuantity.findIndex((obj) => obj.sumProduced
              === 0 && obj.materialdescription
              === productionRecords[indexInArray1].materialdescription);
            if (findZeroIndex >= 0) {
              if (this.materialTypeQuantity[findZeroIndex].materialdescription
                === productionRecords[indexInArray1].materialdescription) {
                this.isValidQrCode = true;
                this.barcodeData = productionRecords[indexInArray1];
              } else if (this.previouPackagingRecords && this.previouPackagingRecords.length) {
                const findPreviousRecord = this.previouPackagingRecords.findIndex((obj) => obj
                  .productionorderno
                  === productionRecords[indexInArray1].productionorderno && obj.materialdescription
                  === productionRecords[indexInArray1].materialdescription && obj.batchnumber
                  === productionRecords[indexInArray1].batchnumber);
                if (findPreviousRecord >= 0) {
                  this.isValidQrCode = true;
                  this.barcodeData = productionRecords[indexInArray1];
                } else {
                  this.isValidQrCode = false;
                }
              }
            } else if (this.previouPackagingRecords && this.previouPackagingRecords.length) {
              const findPreviousRecord = this.previouPackagingRecords.findIndex((obj) => obj
                .productionorderno
                === productionRecords[indexInArray1].productionorderno && obj.materialdescription
                === productionRecords[indexInArray1].materialdescription && obj.batchnumber
                === productionRecords[indexInArray1].batchnumber);
              if (findPreviousRecord >= 0) {
                this.isValidQrCode = true;
                this.barcodeData = productionRecords[indexInArray1];
              } else {
                this.isValidQrCode = false;
              }
            } else {
              this.isValidQrCode = true;
              this.barcodeData = productionRecords[indexInArray1];
            }
            if (this.allDisplayRecords && this.allDisplayRecords.length) {
              if (parseFloat(this.allDisplayRecords[0].updatedQuantity) > 0) {
                this.isValidQrCode = false;
              } else {
                this.isValidQrCode = true;
              }
            }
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
              text: `${time}: ${this.previouPackagingRecords && this.previouPackagingRecords.length
                ? 'Please Scan Previous Batchnumber Bins.' : `Scanned QR Code ${this.scanQrCode} is invalid.`}`,
              type: 'error',
            };
            this.$refs.scanQrCode.focus();
          }
          this.fetching = false;
        }
      } else {
        this.isValidQrCode = false;
        this.alert.show = false;
      }
    },
    async clear() {
      this.alert.show = false;
      this.scanQrCode = '';
      this.assemblyParts = [];
      this.materialTypeQuantity = [];
      this.allPartsData = [];
      this.listOfAllParts = [];
      this.scannedCount = 0;
      this.generatedRecords = [];
      this.finalBatches = [];
      this.groupedMaterialDescriptions = [];
      this.allDisplayRecords = [];
      this.allGenratedMBData = [];
      this.allPreviousRecords = [];
      this.previouPackagingRecords = [];
      this.allUniquePreviousRecords = [];
      this.allScannedParts = [];
      this.bomComponentData = [];
      this.marking = false;
      // this.clearAllData();
      await this.init();
      await this.fetchMarkData();
    },
    openChildPopup() {
      this.$refs.showQuantityRef.openDialog();
    },
    openMarkingPopup() {
      this.$refs.showMarkingRef.openDialog();
    },
    openBoxPopup() {
      this.$refs.showBoxRef.openDialog();
    },
    openBarcodePopup() {
      this.openAuthDialog = true;
    },
    async successResponse() {
      this.$refs.showBarcodesRef.openDialog();
    },
    openTechnicalDetailPopup() {
      this.$refs.showTechnicalDetailRef.openDialog();
    },
    openPreviewPopup() {
      this.$refs.showPreview.openDialog();
    },
    closePopup() {
      this.popupVisible = false;
    },
    async add() {
      this.loading = true;
      const time = formatDate(new Date(this.serverTime), 'HH:mm');
      if (this.isValidQrCode && this.barcodeData) {
        const bomComponentKeys = this.bomComponentData;
        const materialType = this.barcodeData.materialdescription;
        // const bomQuantity = this.barcodeData.bomquantity;
        this.barcodeData.operatorname = this.selectedOperator.operatorname;
        this.barcodeData.operatorcode = this.selectedOperator.operatorcode;
        const findMatrialIndex = this.materialTypeQuantity
          .findIndex((obj) => obj.materialdescription
          === materialType && obj.batchnumber === this.barcodeData.batchnumber);
        const findMaterialInBom = bomComponentKeys.findIndex((ele) => ele
          === this.barcodeData.materialdescription);
        if (findMaterialInBom >= 0) {
          if (findMatrialIndex >= 0) {
            const sumproducedquantity = this.materialTypeQuantity[findMatrialIndex].sumProduced;
            const findMaterialInList = this.assemblyParts.findIndex((obj) => obj.materialdescription
              === this.barcodeData.materialdescription);
            if (findMaterialInList >= 0) {
              if (this.selectedProductionOrder.batchtype === 'MB') {
                const findBatchInList = this.assemblyParts.findIndex((obj) => obj.batchnumber
                  === this.barcodeData.batchnumber);
                if (findBatchInList >= 0) {
                  const findMaterialBatch = this.allScannedParts.findIndex((obj) => obj.batchnumber
                    === this.barcodeData.batchnumber && obj.semifinishedbarcode
                    === this.barcodeData.semifinishedbarcode);
                  if (findMaterialBatch < 0) {
                    if (this.barcodeData.balancequantity <= sumproducedquantity
                      && sumproducedquantity > 0 && this.barcodeData.balancequantity > 0) {
                      this.materialTypeQuantity[findMatrialIndex].sumProduced
                        -= this.barcodeData.balancequantity;
                      this.materialTypeQuantity[findMatrialIndex].sumScanned
                        += this.barcodeData.balancequantity;
                      this.materialTypeQuantity[findMatrialIndex].sumConsumed
                        += this.barcodeData.balancequantity;
                      if (this.materialTypeQuantity[findMatrialIndex].sumProduced
                        === 0) {
                        this.materialTypeQuantity[findMatrialIndex].isComplete = true;
                      }
                      this.deleteRawFields(this.barcodeData);
                      this.assemblyParts.push(this.materialTypeQuantity[findMatrialIndex]);
                      this.allScannedParts.push(this.barcodeData);
                      this.groupedMaterialDescriptions.push(this.barcodeData.materialdescription);
                      this.scanQrCode = '';
                      this.$refs.scanQrCode.focus();
                    } else {
                      this.alert = {
                        show: true,
                        text: `${time}: Qty consumed fully.`,
                        type: 'error',
                      };
                    }
                  } else {
                    this.alert = {
                      show: true,
                      text: `${time}: ${this.scanQrCode} is already scanned.`,
                      type: 'error',
                    };
                  }
                } else {
                  this.alert = {
                    show: true,
                    text: `${time}: ${this.barcodeData.materialdescription} is already added.`,
                    type: 'error',
                  };
                }
              } else {
                const findMaterialBatch = this.allScannedParts.findIndex((obj) => obj.batchnumber
                  === this.barcodeData.batchnumber && obj.semifinishedbarcode
                  === this.barcodeData.semifinishedbarcode);
                if (findMaterialBatch < 0) {
                  if (this.barcodeData.balancequantity <= sumproducedquantity
                    && sumproducedquantity > 0 && this.barcodeData.balancequantity > 0) {
                    this.materialTypeQuantity[findMatrialIndex].sumProduced
                      -= this.barcodeData.balancequantity;
                    this.materialTypeQuantity[findMatrialIndex].sumScanned
                      += this.barcodeData.balancequantity;
                    this.materialTypeQuantity[findMatrialIndex].sumConsumed
                      += this.barcodeData.balancequantity;
                    if (this.materialTypeQuantity[findMatrialIndex].sumProduced
                      === 0) {
                      this.materialTypeQuantity[findMatrialIndex].isComplete = true;
                    }
                    this.deleteRawFields(this.barcodeData);
                    this.assemblyParts.push(this.materialTypeQuantity[findMatrialIndex]);
                    this.allScannedParts.push(this.barcodeData);
                    this.groupedMaterialDescriptions.push(this.barcodeData.materialdescription);
                    this.scanQrCode = '';
                    this.$refs.scanQrCode.focus();
                  } else {
                    this.alert = {
                      show: true,
                      text: `${time}:  Qty consumed fully.`,
                      type: 'error',
                    };
                  }
                } else {
                  this.alert = {
                    show: true,
                    text: `${time}: ${this.scanQrCode} is already added.`,
                    type: 'error',
                  };
                }
              }
            }
            if (findMaterialInList === -1) {
              if (this.barcodeData.balancequantity <= sumproducedquantity
                && sumproducedquantity > 0 && this.barcodeData.balancequantity > 0) {
                this.materialTypeQuantity[findMatrialIndex].sumProduced
                  -= this.barcodeData.balancequantity;
                this.materialTypeQuantity[findMatrialIndex].sumScanned
                  += this.barcodeData.balancequantity;
                this.materialTypeQuantity[findMatrialIndex].sumConsumed
                  += this.barcodeData.balancequantity;
                if (this.materialTypeQuantity[findMatrialIndex].sumProduced
                  === 0) {
                  this.materialTypeQuantity[findMatrialIndex].isComplete = true;
                }
                this.deleteRawFields(this.barcodeData);
                this.allScannedParts.push(this.barcodeData);
                this.assemblyParts.push(this.materialTypeQuantity[findMatrialIndex]);
                this.groupedMaterialDescriptions.push(this.barcodeData.materialdescription);
                this.scanQrCode = '';
                this.$refs.scanQrCode.focus();
              } else {
                this.alert = {
                  show: true,
                  text: `${time}: Qty consumed fully.`,
                  type: 'error',
                };
              }
            }
          }
        } else {
          this.alert = {
            show: true,
            text: `${time}: Box Material cannot be added.`,
            type: 'error',
          };
        }
        // const capitalizedArray = this.groupedMaterialDescriptions
        //   .map(this.capitalizeFirstLetterIfNeeded);
        const allMatched = bomComponentKeys.every((desc) => this.groupedMaterialDescriptions
          .includes(desc));
        if (allMatched) {
          this.submitted = true;
        } else {
          this.submitted = false;
        }
        // }
      } else {
        this.alert = {
          show: true,
          text: `${time}: Marking Process is not completed.`,
          type: 'error',
        };
      }
      this.loading = false;
    },
    // capitalizeFirstLetterIfNeeded(string) {
    //   if (string.charAt(0) === string.charAt(0).toLowerCase()) {
    //     return string.charAt(0).toUpperCase() + string.slice(1);
    //   }
    //   return string;
    // },
    deleteRawFields(data) {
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
    async submitMarkData(allRecords, showMarketDrop, afterMarket, selectedFGData,
      allGeneratedData, submitType, selectedMarkMachine) {
      // console.log('submitT', submitType);
      // console.log('allGeneratedData', allGeneratedData);
      this.loading = true;
      const allDataToPush = [];
      const allScannedDataToPush = [];
      const time = formatDate(new Date(this.serverTime), 'HH:mm');
      const allGeneratedDataLength = allGeneratedData.length;
      const { sequence } = this.machineDetails;
      const nextMachines = await this.fetchNextMachine(sequence + 1);
      for (let index2 = 0; index2 < allGeneratedDataLength; index2 += 1) {
        const element = allGeneratedData[index2];
        if (!this.previousMarkingFound) {
          const addMarkingObj = {
            ...element.batchcode,
            assetid: 10,
            linename: this.selectedProductionOrder.linename,
            productionorderno: this.selectedProductionOrder.productionorderno,
            stagename: nextMachines[0].machinename,
            fgcode: this.selectedProductionOrder.fgcode,
            remainingQuantity: 0,
            ...element,
          };
          if (submitType === 'skipmarking') {
            if (parseFloat(allRecords[0].sumScanned) === parseFloat(allRecords[0]
              .updatedQuantity)) {
              addMarkingObj.planstatus = 'completed';
            } else {
              addMarkingObj.planstatus = 'notStarted';
            }
            if (parseFloat(allRecords[0].updatedQuantity) > parseFloat(allRecords[0].sumScanned)) {
              addMarkingObj.planstatus = 'completed';
            }
          } else {
            addMarkingObj.planstatus = 'notStarted';
          }
          allDataToPush.push(addMarkingObj);
        }
      }
      if (!this.previousMarkingFound && (submitType === 'sendtomarking')) {
        allDataToPush.forEach((ele) => {
          delete ele.batchcode;
        });
        const scannedLength = this.allScannedParts.length;
        for (let index2 = 0; index2 < scannedLength; index2 += 1) {
          const element = this.allScannedParts[index2];
          this.deleteRawFields(element);
          const scanningId = element._id;
          delete element._id;
          const addScannedObj = {
            assetid: 10,
            scanningid: scanningId,
            ...element,
            planstatus: 'notStarted',
          };
          allScannedDataToPush.push(addScannedObj);
        }
        const minObject = allDataToPush.reduce((min, obj) => (obj.sumScanned
          < min.sumScanned ? obj : min));
        const createPack = await this.createPackRecords(allDataToPush);
        if (createPack) {
          const createScanned = await this.createScannedRecords(allScannedDataToPush);
          if (createScanned) {
            let createPackInfo = true;
            let updateLatestBarcode = true;
            if (minObject.update) {
              const updatebarcodepayload = {
                id: minObject.batchcodeid,
                payload: {
                  latestbatchcode: minObject.barcode,
                },
                elementName: 'latestbarcode',
              };
              updateLatestBarcode = await this.updateRecordById(updatebarcodepayload);
              createPackInfo = await this.savePackingInfo(minObject);
            }
            if (createPackInfo && updateLatestBarcode) {
              this.alert = {
                show: true,
                text: `${time}: Data saved successfully!`,
                type: 'success',
              };
            }
          }
        }
      }
      if (!this.previousMarkingFound && submitType === 'skipmarking') {
        allDataToPush.forEach((ele) => {
          delete ele.batchcode;
        });
        const remainingQuantity = [];
        allGeneratedData.forEach((obj) => {
          remainingQuantity.push({
            [obj.materialdescription]: (parseFloat(allRecords[0].updatedQuantity)
              * parseFloat([obj.bomquantity], 10)),
          });
        });
        const scannedLength = this.allScannedParts.length;
        const remainingToSubtract = Object.assign(...remainingQuantity, {});
        for (let index1 = 0; index1 < scannedLength; index1 += 1) {
          const element = this.allScannedParts[index1];
          const description = element.materialdescription;
          if (remainingToSubtract[description] > 0 && element.balancequantity >= 0) {
            if (element.balancequantity >= remainingToSubtract[description]) {
              element.balancequantity -= remainingToSubtract[description];
              element.producedquantity += remainingToSubtract[description];
              remainingToSubtract[description] = 0;
            } else {
              element.producedquantity += element.balancequantity;
              remainingToSubtract[description] -= element.balancequantity;
              element.balancequantity = 0;
            }
          }
        }
        const updatedDataSub = [];
        for (let index2 = 0; index2 < scannedLength; index2 += 1) {
          const element = this.allScannedParts[index2];
          this.deleteRawFields(element);
          const scanningId = element._id;
          const updatePayloadObject = {
            id: scanningId,
            balancequantity: element.balancequantity,
            producedquantity: element.producedquantity,
          };
          updatedDataSub.push(updatePayloadObject);
          delete element._id;
          const addScannedObj = {
            assetid: 10,
            scanningid: scanningId,
            ...element,
          };
          if (parseFloat(allRecords[0].sumScanned) === parseFloat(allRecords[0]
            .updatedQuantity)) {
            addScannedObj.planstatus = 'completed';
          }
          if (parseFloat(allRecords[0].updatedQuantity) > parseFloat(allRecords[0].sumScanned)) {
            addScannedObj.planstatus = 'completed';
          }
          allScannedDataToPush.push(addScannedObj);
        }
        const minObject = allDataToPush.reduce((min, obj) => (obj.sumScanned
          < min.sumScanned ? obj : min));
        minObject.packagingQuantity = parseFloat(allRecords[0]
          .updatedQuantity);
        minObject.updatedQuantity = parseFloat(allRecords[0]
          .sumScanned) - (parseFloat(allRecords[0].updatedQuantity));
        if (this.actualBoxDetails.remainingQuantity === 0) {
          this.actualBoxDetails.remainingQuantity = parseFloat(allRecords[0]
            .updatedQuantity);
        } else {
          this.actualBoxDetails.remainingQuantity += parseFloat(allRecords[0]
            .updatedQuantity);
        }
        if (this.actualPalletDetails.remainingQuantity === 0) {
          this.actualPalletDetails.remainingQuantity = parseFloat(allRecords[0]
            .updatedQuantity);
        } else {
          this.actualPalletDetails.remainingQuantity += parseFloat(allRecords[0]
            .updatedQuantity);
        }
        if (this.actualPalletDetails.remainingQuantity <= this
          .actualPalletDetails.perPalletQuantity) {
          this.actualPalletDetails.materialIssuedQuantity = this
            .actualPalletDetails.remainingQuantity;
        } else {
          this.actualPalletDetails.materialIssuedQuantity = this
            .actualPalletDetails.perPalletQuantity;
        }
        if (parseFloat(allRecords[0].sumScanned) === parseFloat(allRecords[0]
          .updatedQuantity)) {
          this.skipMarking = false;
        }
        // allRecords[0].updatedQuantity = minObject.updatedQuantity;
        // console.log('allDataToPush', allDataToPush);
        // console.log('allScannedDataToPush', allScannedDataToPush);
        // console.log('minObject', minObject);
        // console.log('allRecords', allRecords);
        const createPack = await this.createPackRecords(allDataToPush);
        if (createPack) {
          const updatedScanningData = await this.updateRecord(updatedDataSub);
          if (updatedScanningData) {
            const createScanned = await this.createScannedRecords(allScannedDataToPush);
            if (createScanned) {
              let createPackInfo;
              let updateLatestBarcode = true;
              if (minObject.update) {
                const updatebarcodepayload = {
                  id: minObject.batchcodeid,
                  payload: {
                    latestbatchcode: minObject.barcode,
                  },
                  elementName: 'latestbarcode',
                };
                updateLatestBarcode = await this.updateRecordById(updatebarcodepayload);
                createPackInfo = await this.savePackingInfo(minObject);
              } else {
                if (this.packingInfo.packagingQuantity === 0) {
                  this.packingInfo.packagingQuantity = parseFloat(allRecords[0]
                    .updatedQuantity);
                } else {
                  this.packingInfo.packagingQuantity = parseFloat(allRecords[0]
                    .updatedQuantity) + parseFloat(this.packingInfo.packagingQuantity);
                }
                const updatePrevPackObj = {
                  id: this.packingInfo._id,
                  payload: {
                    packagingQuantity: parseFloat(this.packingInfo.packagingQuantity),
                  },
                  elementName: 'packinginformation',
                };
                createPackInfo = await this.updateRecordById(updatePrevPackObj);
              }
              if (createPackInfo && updateLatestBarcode) {
                this.alert = {
                  show: true,
                  text: `${time}: Data saved successfully!`,
                  type: 'success',
                };
              }
            }
          }
        }
      }
      if (showMarketDrop && afterMarket && selectedFGData) {
        let fgCodeObj = {};
        this.deleteRawFields(selectedFGData);
        delete selectedFGData._id;
        fgCodeObj = { ...selectedFGData };
        fgCodeObj.productionorderno = this.selectedProductionOrder.productionorderno;
        fgCodeObj.fgcode = this.selectedProductionOrder.fgcode;
        fgCodeObj.planstatus = 'notStarted';
        fgCodeObj.showMarketDrop = showMarketDrop;
        fgCodeObj.afterMarket = afterMarket;
        if (showMarketDrop && afterMarket && selectedFGData) {
          await this.saveFGCodeRecord(fgCodeObj);
        }
      }
      if (submitType === 'sendtomarking') {
        this.deleteRawFields(this.allMarkingDetails);
        delete this.allMarkingDetails._id;
        Object.keys(this.allMarkingDetails).forEach((element) => {
          if (this.allMarkingDetails[element] === '[OB]') {
            this.allMarkingDetails[element] = allRecords[0].batchcode.barcode;
          }
        });
        this.allMarkingDetails.quantity = parseFloat(allRecords[0].updatedQuantity, 10);
        this.allMarkingDetails.batchcode = allRecords[0].batchcode.barcode;
        const payloadObject = { ...this.allMarkingDetails };
        payloadObject.marking_status = 'pending';
        payloadObject.marking_indication = 0;
        payloadObject.markingmachinename = selectedMarkMachine.markingmachinename;
        payloadObject.sqlip = selectedMarkMachine.sqlip;
        payloadObject.sqlusername = selectedMarkMachine.sqlusername;
        payloadObject.sqlpassword = selectedMarkMachine.sqlpassword;
        payloadObject.checkintervalsec = selectedMarkMachine.checkintervalsec;
        payloadObject.remark = '';
        const postMarkingRecords = await this.saveMarkingRecord(payloadObject);
        // // console.log('postMarkingRecords', postMarkingRecords);
        if (postMarkingRecords) {
          this.alert = {
            show: true,
            text: `${time}: Data send to marking machine successfully!`,
            type: 'success',
          };
        }
        this.marking = false;
      } else {
        // eslint-disable-next-line
        if (this.previousMarkingFound && this.previousMarkingRecords
          && this.previousMarkingRecords.length && this.packingInfo
            && submitType === 'skipmarking') {
          // console.log('hello');
          if (allRecords[0].packagingQuantity === 0) {
            allRecords[0].packagingQuantity = parseFloat(allRecords[0]
              .updatedQuantity);
          } else {
            allRecords[0].packagingQuantity = parseFloat(allRecords[0]
              .updatedQuantity) + parseFloat(allRecords[0].packagingQuantity);
          }
          if (this.packingInfo.packagingQuantity === 0) {
            this.packingInfo.packagingQuantity = parseFloat(allRecords[0]
              .updatedQuantity);
          } else {
            this.packingInfo.packagingQuantity = parseFloat(allRecords[0]
              .updatedQuantity) + parseFloat(this.packingInfo.packagingQuantity);
          }
          if (this.actualBoxDetails.remainingQuantity === 0) {
            this.actualBoxDetails.remainingQuantity = parseFloat(allRecords[0]
              .updatedQuantity);
          } else {
            this.actualBoxDetails.remainingQuantity += parseFloat(allRecords[0]
              .updatedQuantity);
          }
          if (this.actualPalletDetails.remainingQuantity === 0) {
            this.actualPalletDetails.remainingQuantity = parseFloat(allRecords[0]
              .updatedQuantity);
          } else {
            this.actualPalletDetails.remainingQuantity += parseFloat(allRecords[0]
              .updatedQuantity);
          }
          if (this.actualPalletDetails.remainingQuantity <= this
            .actualPalletDetails.perPalletQuantity) {
            this.actualPalletDetails.materialIssuedQuantity = this
              .actualPalletDetails.remainingQuantity;
          } else {
            this.actualPalletDetails.materialIssuedQuantity = this
              .actualPalletDetails.perPalletQuantity;
          }
          if (parseFloat(allRecords[0].sumScanned) === parseFloat(allRecords[0]
            .updatedQuantity)) {
            this.skipMarking = false;
          }
          // console.log('allRecords', allRecords);
          let updatePreviousMark = true;
          const updatePrevMarkRecords = [];
          const updatePrevScanData = [];
          if (allGeneratedData && allGeneratedDataLength > 0) {
            for (let index2 = 0; index2 < allGeneratedDataLength; index2 += 1) {
              const element = allGeneratedData[index2];
              const updatePreviousMarking = {
                id: element._id,
              };
              if (parseFloat(allRecords[0].sumScanned) === parseFloat(allRecords[0]
                .packagingQuantity)) {
                updatePreviousMarking.planstatus = 'completed';
                updatePrevMarkRecords.push(updatePreviousMarking);
              }
              if (parseFloat(allRecords[0].packagingQuantity) > parseFloat(allRecords[0]
                .sumScanned)) {
                updatePreviousMarking.planstatus = 'completed';
                updatePrevMarkRecords.push(updatePreviousMarking);
              }
            }
          }
          const updatePrevPackObj = {
            id: this.packingInfo._id,
            payload: {
              packagingQuantity: parseFloat(this.packingInfo.packagingQuantity),
            },
            elementName: 'packinginformation',
          };
          const remainingQuantity = [];
          allGeneratedData.forEach((obj) => {
            remainingQuantity.push({
              [obj.materialdescription]: (parseFloat(allRecords[0].updatedQuantity, 10)
                * parseFloat([obj.bomquantity], 10)),
            });
          });
          const scannedLength = this.allScannedParts.length;
          const remainingToSubtract = Object.assign(...remainingQuantity, {});
          for (let index1 = 0; index1 < scannedLength; index1 += 1) {
            const element = this.allScannedParts[index1];
            const description = element.materialdescription;
            if (remainingToSubtract[description] > 0 && element.balancequantity >= 0) {
              if (element.balancequantity >= remainingToSubtract[description]) {
                element.balancequantity -= remainingToSubtract[description];
                element.producedquantity += remainingToSubtract[description];
                remainingToSubtract[description] = 0;
              } else {
                element.producedquantity += element.balancequantity;
                remainingToSubtract[description] -= element.balancequantity;
                element.balancequantity = 0;
              }
            }
          }
          const updatedDataSub = [];
          for (let l = 0; l < this.allScannedParts.length; l += 1) {
            const element = this.allScannedParts[l];
            const updatePayloadObject = {
              id: element.scanningid,
              balancequantity: element.balancequantity,
              producedquantity: element.producedquantity,
            };
            updatedDataSub.push(updatePayloadObject);
            const updatePreviousScanned = {
              id: element._id,
              balancequantity: element.balancequantity,
              producedquantity: element.producedquantity,
            };
            if (parseFloat(allRecords[0].sumScanned) === parseFloat(allRecords[0]
              .packagingQuantity)) {
              updatePreviousScanned.planstatus = 'completed';
            }
            if (parseFloat(allRecords[0].packagingQuantity) > parseFloat(allRecords[0]
              .sumScanned)) {
              updatePreviousScanned.planstatus = 'completed';
            }
            updatePrevScanData.push(updatePreviousScanned);
          }
          allRecords[0].updatedQuantity = parseFloat(allRecords[0]
            .sumScanned) - (parseFloat(allRecords[0].packagingQuantity));
          if (allRecords[0].updatedQuantity < 0) {
            allRecords[0].updatedQuantity = 0;
          }
          const updatePrevMarkObj = {
            id: allRecords[0]._id,
            payload: {
              packagingQuantity: parseFloat(allRecords[0].packagingQuantity),
              updatedQuantity: parseFloat(allRecords[0].updatedQuantity),
            },
            elementName: 'markingdetails',
          };
          if (updatePrevScanData && updatePrevScanData.length
            && updatedDataSub && updatedDataSub.length) {
            if (updatePrevMarkRecords && updatePrevMarkRecords.length) {
              const updatePrevMarking = await this
                .updatePreviousMarkingRecord(updatePrevMarkRecords);
              if (updatePrevMarking) {
                updatePreviousMark = true;
              }
            }
            const updatedScanningData = await this.updateRecord(updatedDataSub);
            if (updatedScanningData) {
              const updatePrevScanned = await this.updatePreviousScanningRecord(updatePrevScanData);
              if (updatePrevScanned) {
                const updatePrevPack = await this.updateRecordById(updatePrevPackObj);
                if (updatePrevPack) {
                  const updatedPrev = await this.updateRecordById(updatePrevMarkObj);
                  if (updatedPrev) {
                    if (updatePreviousMark) {
                      this.alert = {
                        show: true,
                        text: `${time}: Data updated successfully!`,
                        type: 'success',
                      };
                    }
                  }
                }
              }
            }
          }
        }
      }
      this.loading = false;
      await this.init();
    },
    async completeMarking() {
      if (this.previousMarkingRecords && this.previousMarkingRecords.length
        && this.previousScanningRecords && this.previousScanningRecords.length) {
        const markingRecords = [];
        const scanningRecords = [];
        this.previousMarkingRecords.forEach((element) => {
          const updatePreviousMarking = {
            id: element._id,
            planstatus: 'completed',
          };
          markingRecords.push(updatePreviousMarking);
        });
        this.previousScanningRecords.forEach((element) => {
          const updatePreviousMarking = {
            id: element._id,
            planstatus: 'completed',
          };
          scanningRecords.push(updatePreviousMarking);
        });
        if (markingRecords && markingRecords.length) {
          await this.updatePreviousMarkingRecord(markingRecords);
        }
        if (scanningRecords && scanningRecords.length) {
          await this.updatePreviousScanningRecord(scanningRecords);
        }
        this.clear();
      } else {
        this.alert = {
          show: true,
          text: 'No batch records found!',
          type: 'warning',
        };
      }
    },
    async submit() {
      const uniqueArrayData = {};
      this.assemblyParts.forEach((element) => {
        const {
          batchnumber,
        } = element;
        const key = `${batchnumber}`;
        if (!uniqueArrayData[key]) {
          uniqueArrayData[key] = {
            ...element,
          };
        }
      });
      const uniqueArrayDataList = Object.values(uniqueArrayData);
      this.allPartsData = uniqueArrayDataList;
      this.createBatches();
      this.scanQrCode = '';
      this.submitted = false;
      // }
    },
    async submitAllData() {
      this.loading = true;
      // // console.log('this.allGenratedMBData', this.allGenratedMBData);
      await this.getServerTime();
      const listOfBarcodeData = [];
      this.latestBarcodePalletData = [];
      const packagingRecords = [];
      const updateDataPayload = [];
      const sapProductionRecords = [];
      const listOfAfterMarketData = [];
      const updateBoxRecords = [];
      const updatePrevScannings = [];
      let prevPackMarkData = [];
      let prevSingleMarkData = [];
      let boxbalance = false;
      let labelType = '';
      if (this.packingInfo && parseFloat(this.packingInfo.packagingQuantity) > 0) {
        const previousMarkElement = 'markingdetails';
        const previousMarkQuery = `?query=productionorderno=="${this.selectedProductionOrder.productionorderno}"
          %26%26fgcode=="${this.selectedProductionOrder.fgcode}"%26%26linename=="${this.selectedAsset}"
          %26%26barcode=="${this.packingInfo.barcode}"&sortquery=createdTimestamp==-1`;
        const previousMarkingInfo = await this.fetchRecordsByLineQuery({
          elementName: previousMarkElement,
          query: previousMarkQuery,
        });
        const previousScannedElement = 'scanneddetails';
        const previousScannedQuery = `?query=productionorderno=="${this.selectedProductionOrder.productionorderno}"
          %26%26fgcode=="${this.selectedProductionOrder.fgcode}"%26%26linename=="${this.selectedAsset}"
          &sortquery=createdTimestamp==-1`;
        const previousScanningInfo = await this.fetchRecordsByLineQuery({
          elementName: previousScannedElement,
          query: previousScannedQuery,
        });
        // console.log('previousMarkingInfo', previousMarkingInfo);
        // console.log('previousScanningInfo', previousScanningInfo);
        const filteredArray = [];
        const filteredPrevMarkData = [];
        if (previousMarkingInfo && previousMarkingInfo.length) {
          previousMarkingInfo.forEach((obj) => {
            const { barcode, batchnumber } = obj;
            const key = `${barcode}-${batchnumber}`;
            if (!filteredArray.includes(key)) {
              filteredPrevMarkData.push({ ...obj });
              filteredArray.push(key);
            }
          });
          const minObject = filteredPrevMarkData.reduce((min, obj) => {
            if (parseFloat(obj.packagingQuantity) > 0 || parseFloat(obj.remainingQuantity) > 0) {
              return obj;
            }
            return (obj.sumScanned
              < min.sumScanned ? obj : min);
          });
          prevPackMarkData = [...filteredPrevMarkData];
          prevSingleMarkData = [minObject];
        }
        this.packingInfo.packagingQuantity = parseFloat(this.packingInfo.packagingQuantity)
          - parseFloat(this.actualPalletDetails.materialIssuedQuantity, 10);
        if (this.packingInfo.packagingQuantity < 0) {
          this.packingInfo.packagingQuantity = 0;
        }
        const { sequence } = this.machineDetails;
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        const nextMachines = await this.fetchNextMachine(sequence + 1);
        // let currentScancount = 1;
        this.actualPalletDetails.remainingQuantity -= parseFloat(this.actualPalletDetails
          .materialIssuedQuantity, 10);
        this.actualPalletDetails.outputQuantity += parseFloat(this.actualPalletDetails
          .materialIssuedQuantity, 10);
        if (this.actualPalletDetails.remainingQuantity < 0) {
          this.actualPalletDetails.remainingQuantity = 0;
        }
        this.actualPalletDetails.stickercount = parseInt(this.actualPalletDetails
          .stickercount, 10) + 1;
        const sumBalanceQuantity = parseFloat(this.actualPalletDetails.materialIssuedQuantity, 10);
        // const allGenDataLength = prevPackMarkData.length;
        const remainingQuantity = [];
        prevPackMarkData.forEach((obj) => {
          remainingQuantity.push({
            [obj.materialdescription]: (parseFloat(sumBalanceQuantity, 10)
              * parseFloat(obj.bomquantity, 10)),
          });
        });
        const remainingToSubtract = Object.assign(...remainingQuantity, {});
        // console.log('previousScanningInfo', previousScanningInfo);
        // Use a for loop to iterate over the allScannedParts array
        for (let i = 0; i < previousScanningInfo.length; i += 1) {
          const element = previousScanningInfo[i];
          const description = element.materialdescription;
          const findSAPData = this.sapProductionOrders.findIndex((obj) => obj.materialnumber
            === element.materialnumber && obj.batchnumber === element.batchnumber
            && obj.productionorderno === this.selectedProductionOrder.productionorderno);
          if (findSAPData >= 0 && remainingToSubtract[description] > 0
            && element.producedquantity > 0) {
            if (element.producedquantity >= remainingToSubtract[description]) {
              element.producedquantity -= remainingToSubtract[description];
              const sapAllPayload = {
                productionorderno: this.selectedProductionOrder.productionorderno,
                operation: this.sapProductionOrders[findSAPData].activitynumber || '0110',
                yeild: (parseFloat(remainingToSubtract[description], 10)),
                materialnumber: element.materialnumber,
                storagelocation: this.sapProductionOrders[findSAPData].receivingloc,
                batchnumber: element.batchnumber,
                movementtype: '261',
                entryquantity: (parseFloat(remainingToSubtract[description], 10)),
                uom: this.sapProductionOrders[findSAPData].uom,
                plant: this.selectedProductionOrder.plant === null || undefined ? 0
                  : this.selectedProductionOrder.plant,
              };
              const findSapIndex = sapProductionRecords.findIndex((obj) => obj.batchnumber
                === element.batchnumber);
              if (findSapIndex >= 0) {
                sapProductionRecords[findSapIndex].yeild
                  += (parseFloat(remainingToSubtract[description], 10));
                sapProductionRecords[findSapIndex].entryquantity
                  += (parseFloat(remainingToSubtract[description], 10));
              } else {
                sapProductionRecords.push(sapAllPayload);
              }
              const payload = {
                linename: this.selectedProductionOrder.linename,
                stagename: nextMachines[0].machinename,
                materialnumber: element.materialnumber,
                materialdescription: element.materialdescription,
                standarddescription: element.standarddescription,
                plant: this.selectedProductionOrder.plant === null || undefined ? 0
                  : this.selectedProductionOrder.plant,
                reservationnumber: element.reservationnumber,
                scheduleddate: element.scheduleddate,
                requirementquantity: element.requirementquantity,
                batchnumber: element.batchnumber,
                storagelocation: element.storagelocation,
                productionorderno: this.selectedProductionOrder.productionorderno,
                fgcode: this.selectedProductionOrder.fgcode,
                fgquantity: this.selectedProductionOrder.fgquantity,
                fgdescription: this.fgdescription !== undefined || null ? this.fgdescription : '',
                binbarcode: element.binbarcode,
                // TODO - repeated bomquantity check use single variable
                materialrecieved: parseFloat(remainingToSubtract[description]),
                producedquantity: parseFloat(remainingToSubtract[description]),
                rejectedquantity: 0,
                startTime: 0,
                batchtype: this.selectedProductionOrder.batchtype,
                bomquantity: element.bomquantity,
                endTime: 0,
                semifinishedbarcode: prevSingleMarkData[0].barcode,
                planstatus: 'notStarted',
                balancequantity: parseFloat(remainingToSubtract[description]),
                assetid: 10,
                operatorname: this.selectedOperator.operatorname,
                operatorcode: this.selectedOperator.operatorcode,
              };
              const findPackIndex = packagingRecords.findIndex((obj) => obj.batchnumber
                === element.batchnumber);
              if (findPackIndex >= 0) {
                packagingRecords[findPackIndex].materialrecieved
                  += (parseFloat(remainingToSubtract[description], 10));
                packagingRecords[findPackIndex].producedquantity
                  += (parseFloat(remainingToSubtract[description], 10));
                packagingRecords[findPackIndex].balancequantity
                  += (parseFloat(remainingToSubtract[description], 10));
              } else {
                packagingRecords.push(payload);
              }
              const updatePrevScan = {
                id: element._id,
                producedquantity: parseFloat(element.producedquantity),
              };
              updatePrevScannings.push(updatePrevScan);
              remainingToSubtract[description] = 0;
            } else {
              const sapAllPayload = {
                productionorderno: this.selectedProductionOrder.productionorderno,
                operation: this.sapProductionOrders[findSAPData].activitynumber || '0110',
                yeild: (parseFloat(element.producedquantity, 10)),
                materialnumber: element.materialnumber,
                storagelocation: this.sapProductionOrders[findSAPData].receivingloc,
                batchnumber: element.batchnumber,
                movementtype: '261',
                entryquantity: (parseFloat(element.producedquantity, 10)),
                uom: this.sapProductionOrders[findSAPData].uom,
                plant: this.selectedProductionOrder.plant === null || undefined ? 0
                  : this.selectedProductionOrder.plant,
              };
              const findSapIndex = sapProductionRecords.findIndex((obj) => obj.batchnumber
                === element.batchnumber);
              if (findSapIndex >= 0) {
                sapProductionRecords[findSapIndex].yeild
                  += (parseFloat(element.producedquantity, 10));
                sapProductionRecords[findSapIndex].entryquantity
                  += (parseFloat(element.producedquantity, 10));
              } else {
                sapProductionRecords.push(sapAllPayload);
              }
              const payload = {
                linename: this.selectedProductionOrder.linename,
                stagename: nextMachines[0].machinename,
                materialnumber: element.materialnumber,
                materialdescription: element.materialdescription,
                standarddescription: element.standarddescription,
                plant: this.selectedProductionOrder.plant === null || undefined ? 0
                  : this.selectedProductionOrder.plant,
                reservationnumber: element.reservationnumber,
                scheduleddate: element.scheduleddate,
                requirementquantity: element.requirementquantity,
                batchnumber: element.batchnumber,
                storagelocation: element.storagelocation,
                productionorderno: this.selectedProductionOrder.productionorderno,
                fgcode: this.selectedProductionOrder.fgcode,
                fgquantity: this.selectedProductionOrder.fgquantity,
                fgdescription: this.fgdescription !== undefined || null ? this.fgdescription : '',
                binbarcode: element.binbarcode,
                // TODO - repeated bomquantity check use single variable
                materialrecieved: parseFloat(element.producedquantity, 10),
                producedquantity: parseFloat(element.producedquantity, 10),
                rejectedquantity: 0,
                startTime: 0,
                batchtype: this.selectedProductionOrder.batchtype,
                bomquantity: element.bomquantity,
                endTime: 0,
                semifinishedbarcode: prevSingleMarkData[0].barcode,
                planstatus: 'notStarted',
                balancequantity: parseFloat(element.producedquantity, 10),
                assetid: 10,
                operatorname: this.selectedOperator.operatorname,
                operatorcode: this.selectedOperator.operatorcode,
              };
              const findPackIndex = packagingRecords.findIndex((obj) => obj.batchnumber
                === element.batchnumber);
              if (findPackIndex >= 0) {
                packagingRecords[findPackIndex].materialrecieved
                  += parseFloat(element.producedquantity, 10);
                packagingRecords[findPackIndex].producedquantity
                  += parseFloat(element.producedquantity, 10);
                packagingRecords[findPackIndex].balancequantity
                  += parseFloat(element.producedquantity, 10);
              } else {
                packagingRecords.push(payload);
              }
              remainingToSubtract[description] -= element.producedquantity;
              element.producedquantity = 0;
              const updatePrevScan = {
                id: element._id,
                producedquantity: parseFloat(element.producedquantity),
              };
              updatePrevScannings.push(updatePrevScan);
            }
          }
        }
        const fetchSinglePallet = await this.fetchRecordsByLineQuery({
          elementName: 'labeldesign',
          query: `?query=labelname=="${this.actualPalletDetails.labeltype}"`,
        });
        // console.log('fetchSingleBox', fetchSingleBox);
        if (fetchSinglePallet && fetchSinglePallet.length) {
          const palletDetails = fetchSinglePallet[0];
          this.printPalletTemplate = palletDetails.template;
        }
        if (this.actualPalletDetails.labeltype.includes('NTN')) {
          labelType = 'NTN';
        }
        // for (let index = 0; index < previousScanningInfo.length; index += 1) {
        //   const element = previousScanningInfo[index];
        //   const updatePrevScan = {
        //     id: element._id,
        //     producedquantity: parseFloat(element.producedquantity),
        //   };
        //   updatePrevScannings.push(updatePrevScan);
        // }
        if (this.sapProductionOrders && this.sapProductionOrders.length) {
          const sapOrderLength = this.sapProductionOrders.length;
          for (let index = 0; index < sapOrderLength; index += 1) {
            const element = this.sapProductionOrders[index];
            const findAssemblyRecord = this.listOfAllParts.findIndex((obj) => obj.productionorderno
              === element.productionorderno && obj.materialnumber === element.materialnumber
              && obj.materialdescription === element.materialdescription
              && obj.batchnumber === element.batchnumber);
            if (element.receivingloc === '9999' && findAssemblyRecord >= 0) {
              const payload = {
                linename: this.selectedProductionOrder.linename,
                stagename: nextMachines[0].machinename,
                materialnumber: element.materialnumber,
                materialdescription: element.materialdescription,
                plant: element.plant === null || undefined ? 0
                  : element.plant,
                reservationnumber: element.reservationnumber,
                scheduleddate: element.scheduleddate,
                requirementquantity: element.requirementquantity,
                batchnumber: element.batchnumber,
                storagelocation: element.receivingloc,
                productionorderno: element.productionorderno,
                fgcode: element.fgcode,
                fgquantity: element.fgquantity,
                fgdescription: element.standarddescription,
                binbarcode: prevSingleMarkData[0].barcode,
                // TODO - repeated bomquantity check use single variable
                materialrecieved: parseFloat(((sumBalanceQuantity, 10)
                  * element.bomquantity).toFixed(2)),
                producedquantity: parseFloat(((sumBalanceQuantity, 10)
                  * element.bomquantity).toFixed(2)),
                rejectedquantity: 0,
                startTime: 0,
                batchtype: this.selectedProductionOrder.batchtype,
                bomquantity: element.bomquantity,
                endTime: 0,
                semifinishedbarcode: prevSingleMarkData[0].barcode,
                planstatus: 'notStarted',
                balancequantity: parseFloat(((sumBalanceQuantity, 10)
                  * element.bomquantity).toFixed(2)),
                assetid: 10,
                operatorname: this.selectedOperator.operatorname,
                operatorcode: this.selectedOperator.operatorcode,
              };
              packagingRecords.push(payload);
              const updatedbalancequantity = this.listOfAllParts[findAssemblyRecord].balancequantity
                - (parseFloat(sumBalanceQuantity, 10)
                  * element.bomquantity);
              const updatedproducedquantity = this.listOfAllParts[findAssemblyRecord]
                .producedquantity
                  + (parseFloat(sumBalanceQuantity, 10)
                    * element.bomquantity);
              const updateBoxData = {
                id: this.listOfAllParts[findAssemblyRecord]._id,
                balancequantity: updatedbalancequantity,
                producedquantity: updatedproducedquantity,
              };
              updateBoxRecords.push(updateBoxData);
              const sapAllPayload = {
                productionorderno: element.productionorderno,
                operation: element.activitynumber || '0110',
                yeild: parseFloat(((sumBalanceQuantity, 10)
                  * element.bomquantity).toFixed(2)),
                materialnumber: element.materialnumber,
                storagelocation: element.receivingloc,
                batchnumber: element.batchnumber,
                movementtype: '261',
                entryquantity: parseFloat(((sumBalanceQuantity, 10)
                  * element.bomquantity).toFixed(2)),
                uom: element.uom !== undefined || null ? element.uom : 'EA',
                plant: element.plant === null || undefined ? 0
                  : element.plant,
              };
              sapProductionRecords.push(sapAllPayload);
            }
          }
        }
        let storageData = {};
        const storageLocationData = await this.fetchStorageLocation();
        if (storageLocationData) {
          storageData = storageLocationData;
        }
        const currentyear = new Date(this.serverTime).getFullYear();
        const currentMonth = new Date(this.serverTime).getMonth() + 1 < 10
          ? `0${new Date(this.serverTime).getMonth() + 1}` : new Date(this.serverTime).getMonth() + 1;
        const currentdate = new Date(this.serverTime).getDate();
        const currentHours = new Date(this.serverTime).getHours();
        const currentMinutes = new Date(this.serverTime).getMinutes();
        for (let i = 0; i < prevSingleMarkData.length; i += 1) {
          const element1 = prevSingleMarkData[i];
          // console.log('ele', element1);
          listOfBarcodeData.push({
            binbarcode: element1.barcode,
            productionorderno: this.selectedProductionOrder.productionorderno,
            fgcode: this.selectedProductionOrder.fgcode,
            fgquantity: this.selectedProductionOrder.fgquantity,
            producedquantity: parseFloat(this.actualPalletDetails.materialIssuedQuantity, 10),
            fgdescription: this.fgdescription,
            customernumber: this.actualPalletDetails.customernumber,
            catalogreferenceno: this.actualPalletDetails.catalogreferenceno,
            customervendorcode: this.actualPalletDetails.customervendorcode,
            currentdate: `${currentdate}-${currentMonth}-${currentyear} ${currentHours}:${currentMinutes}`,
            stickercount: this.actualPalletDetails.stickercount,
            partweight: this.actualPalletDetails.partweight * parseFloat(this.actualPalletDetails
              .materialIssuedQuantity, 10),
          });
          const yeildquantity = parseFloat(this.actualPalletDetails.materialIssuedQuantity, 10);
          const sapFirstPayload = {
            productionorderno: this.selectedProductionOrder.productionorderno,
            operation: element1.activitynumber || '0110',
            yeild: parseFloat(yeildquantity, 10),
            materialnumber: this.selectedProductionOrder.fgcode,
            storagelocation: this.actualBoxDetails.packaginglocation !== '-' ? this
              .actualBoxDetails.packaginglocation : storageData.locationcode,
            batchnumber: element1.barcode,
            movementtype: '101',
            entryquantity: parseFloat(yeildquantity, 10),
            uom: 'EA',
            plant: this.selectedProductionOrder.plant === null || undefined ? 0
              : this.selectedProductionOrder.plant,
          };
          if (this.showMarketDrop && this.afterMarket && this.selectedFGData) {
            const sapMarketPayload = {
              postingdate: `${currentdate}.${currentMonth}.${currentyear}`,
              frommaterial: this.selectedProductionOrder.fgcode,
              fromplant: this.selectedProductionOrder.plant,
              fromstoragelocation: storageData.locationcode,
              frombatch: element1.barcode,
              movementtype: '309',
              quantity: parseFloat(yeildquantity, 10),
              tomaterial: this.selectedFGData.tofgcode,
              toplant: this.selectedFGData.toplant,
              tostoragelocation: this.selectedFGData.tostoragelocation,
              tobatch: element1.barcode,
            };
            listOfAfterMarketData.push(sapMarketPayload);
          }
          sapProductionRecords.push(sapFirstPayload);
        }
        for (let index = 0; index < this.listOfAllParts.length; index += 1) {
          const element = this.listOfAllParts[index];
          element.balancefgquantity -= parseFloat(sumBalanceQuantity, 10);
          element.producedfgquantity += parseFloat(sumBalanceQuantity, 10);
          const updatePayloadObject = {
            id: element._id,
            balancefgquantity: element.balancefgquantity,
            producedfgquantity: element.producedfgquantity,
          };
          updateDataPayload.push(updatePayloadObject);
        }
        if (updateBoxRecords && updateBoxRecords.length) {
          const findMinusIndex = updateBoxRecords.findIndex((obj) => obj.balancequantity < 0);
          if (findMinusIndex >= 0) {
            boxbalance = true;
          }
        }
        const updatePrevPackObj = {
          id: this.packingInfo._id,
          payload: {
            packagingQuantity: parseFloat(this.packingInfo.packagingQuantity),
          },
          elementName: 'packinginformation',
        };
        const startNumber = 1;
        const palletNo = startNumber + parseInt(this.maxPalletNo, 10);
        packagingRecords.forEach((obj) => {
          obj.palletno = palletNo;
        });
        // console.log('updatePrevPackObj', updatePrevPackObj);
        // console.log('updatePrevScannings', updatePrevScannings);
        // console.log('packagingRecords', packagingRecords);
        // console.log('sapProductionRecords', sapProductionRecords);
        // console.log('time', time);
        // console.log('boxbalance', boxbalance);
        // console.log('allDisplay', prevSingleMarkData);
        if (!boxbalance) {
          if (packagingRecords && packagingRecords.length && updateDataPayload.length > 0
            && sapProductionRecords && updatePrevPackObj) {
            const updatePrevPack = await this.updateRecordById(updatePrevPackObj);
            const updatePrevScanned = await this
              .updatePreviousScanningRecord(updatePrevScannings);
            const updateAsemblyRecords = await this.updateRecord(updateDataPayload);
            const createSAPRecords = await this.postSAPRecords({
              data: sapProductionRecords,
              filetype: 'production',
            });
            if (listOfAfterMarketData.length) {
              await this.postSAPRecords({
                data: listOfAfterMarketData,
                filetype: 'material',
              });
            }
            const createPackageRecord = await this.createBulkRecords(packagingRecords);
            if (updateBoxRecords && updateBoxRecords.length) {
              await this.updateRecord(updateBoxRecords);
            }
            if (updatePrevPack
              && updatePrevScanned
              && createPackageRecord
              && updateAsemblyRecords
              && createSAPRecords) {
              this.printDataOnSaveModule(this.showMarketDrop, this.afterMarket,
                this.selectedFGData, listOfBarcodeData, labelType);
              this.alert = {
                show: true,
                text: `${time}: Data saved successfully!`,
                type: 'success',
              };
              this.clear();
            } else {
              this.alert = {
                show: true,
                text: `${time}: Data submission failed!`,
                type: 'error',
              };
            }
          }
        } else {
          this.alert = {
            show: true,
            text: `${time}: Box quantity is not sufficient!`,
            type: 'error',
          };
        }
      }
      this.loading = false;
      this.printPallet = false;
      this.blockTiming = true;
      setTimeout(() => {
        this.blockTiming = false;
      }, 70000);
    },
    submitMarkingData() {
      this.submitMarkingType = 'sendtomarking';
      this.openMarkingPopup();
    },
    skipMarkingData() {
      this.submitMarkingType = 'skipmarking';
      this.openMarkingPopup();
    },
    validateBoxData() {
      const time = formatDate(new Date(this.serverTime), 'HH:mm');
      if (parseFloat(this.actualBoxDetails.materialIssuedQuantity) <= parseFloat(this
        .actualBoxDetails.remainingQuantity) && parseFloat(this.actualBoxDetails
        .materialIssuedQuantity) <= parseFloat(this.actualBoxDetails.perBoxQuantity)) {
        this.validated = true;
        this.alert.show = false;
      } else {
        this.alert = {
          show: true,
          text: `${time}: Sticker Qty should be less than Box Quantity!`,
          type: 'error',
        };
        this.validated = false;
        // const outputqty = parseFloat(this.allDisplayRecords[0].updatedQuantity)
        //   - parseFloat(this.actualBoxDetails.remainingQuantity);
        // if (outputqty === this.packagingDetails.palletquantity) {
        //   this.printPallet = true;
        // }
      }
    },
    validatePalletData() {
      const time = formatDate(new Date(this.serverTime), 'HH:mm');
      if (parseFloat(this.actualPalletDetails.materialIssuedQuantity) <= parseFloat(this
        .actualPalletDetails.remainingQuantity) && parseFloat(this.actualPalletDetails
        .materialIssuedQuantity) <= parseFloat(this.actualPalletDetails.perPalletQuantity)) {
        this.printPallet = true;
        this.alert.show = false;
      } else {
        this.alert = {
          show: true,
          text: `${time}: Sticker Qty should be less than Pallet Quantity!`,
          type: 'error',
        };
        this.printPallet = false;
        // const outputqty = parseFloat(this.allDisplayRecords[0].updatedQuantity)
        //   - parseFloat(this.actualPalletDetails.remainingQuantity);
        // if (outputqty === this.packagingDetails.palletquantity) {
        //   this.printPallet = true;
        // }
      }
    },
    async submitBoxData() {
      if (this.packingInfo && Object.keys(this.packingInfo).length) {
        await this.getServerTime();
        this.latestBarcodeBoxData = [];
        const listOfBarcodeData = [];
        const boxpackingRecords = [];
        let labelType = '';
        const currentyear = new Date(this.serverTime).getFullYear();
        const currentMonth = new Date(this.serverTime).getMonth() + 1 < 10
          ? `0${new Date(this.serverTime).getMonth() + 1}` : new Date(this.serverTime).getMonth() + 1;
        const currentdate = new Date(this.serverTime).getDate();
        const currentHours = new Date(this.serverTime).getHours();
        const currentMinutes = new Date(this.serverTime).getMinutes();
        const { sequence } = this.machineDetails;
        const nextMachines = await this.fetchNextMachine(sequence + 1);
        const fetchSingleBox = await this.fetchRecordsByLineQuery({
          elementName: 'labeldesign',
          query: `?query=labelname=="${this.actualBoxDetails.labeltype}"`,
        });
        // console.log('fetchSingleBox', fetchSingleBox);
        if (fetchSingleBox && fetchSingleBox.length) {
          const boxDetails = fetchSingleBox[0];
          this.printBoxTemplate = boxDetails.template;
        }
        if (this.actualBoxDetails.labeltype.includes('NTN')) {
          labelType = 'NTN';
        }
        // // console.log('this.allDisplayRecords', this.allDisplayRecords);
        // // console.log('this.selectedProductionOrder', this.selectedProductionOrder);
        this.actualBoxDetails.remainingQuantity -= parseFloat(this.actualBoxDetails
          .materialIssuedQuantity, 10);
        this.actualPalletDetails.availableQuantity += parseFloat(this.actualBoxDetails
          .materialIssuedQuantity, 10);
        if (this.actualBoxDetails.remainingQuantity < 0) {
          this.actualBoxDetails.remainingQuantity = 0;
        }
        this.actualBoxDetails.outputQuantity += parseFloat(this.actualBoxDetails
          .materialIssuedQuantity, 10);
        this.actualBoxDetails.stickercount = parseInt(this.actualBoxDetails.stickercount, 10) + 1;
        listOfBarcodeData.push({
          binbarcode: this.packingInfo.barcode,
          productionorderno: this.selectedProductionOrder.productionorderno,
          fgcode: this.selectedProductionOrder.fgcode,
          fgquantity: this.selectedProductionOrder.fgquantity,
          producedquantity: parseFloat(this.actualBoxDetails.materialIssuedQuantity, 10),
          fgdescription: this.fgdescription,
          customernumber: this.actualBoxDetails.customernumber,
          customervendorcode: this.actualBoxDetails.customervendorcode,
          catalogreferenceno: this.actualBoxDetails.catalogreferenceno,
          currentdate: `${currentdate}-${currentMonth}-${currentyear} ${currentHours}:${currentMinutes}`,
          stickercount: this.actualBoxDetails.stickercount,
        });
        const payload = {
          linename: this.selectedProductionOrder.linename,
          stagename: nextMachines[0].machinename,
          materialnumber: this.packingInfo.materialnumber,
          materialdescription: this.packingInfo.materialdescription,
          plant: this.selectedProductionOrder.plant === null || undefined ? 0
            : this.selectedProductionOrder.plant,
          reservationnumber: this.packingInfo.reservationnumber,
          scheduleddate: this.packingInfo.scheduleddate,
          requirementquantity: this.packingInfo.requirementquantity,
          batchnumber: this.packingInfo.batchnumber,
          storagelocation: this.packingInfo.storagelocation,
          productionorderno: this.selectedProductionOrder.productionorderno,
          fgcode: this.selectedProductionOrder.fgcode,
          fgquantity: this.selectedProductionOrder.fgquantity,
          fgdescription: this.fgdescription !== undefined || null ? this.fgdescription : '',
          binbarcode: this.packingInfo.binbarcode,
          // TODO - repeated bomquantity check use single variable
          materialrecieved: parseFloat(this.actualBoxDetails.materialIssuedQuantity, 10),
          producedquantity: parseFloat(this.actualBoxDetails.materialIssuedQuantity, 10),
          rejectedquantity: 0,
          startTime: 0,
          batchtype: this.selectedProductionOrder.batchtype,
          endTime: 0,
          semifinishedbarcode: this.packingInfo.barcode,
          planstatus: 'notStarted',
          balancequantity: parseFloat(this.actualBoxDetails.materialIssuedQuantity, 10),
          assetid: 10,
          operatorname: this.selectedOperator.operatorname,
          operatorcode: this.selectedOperator.operatorcode,
          stickercount: this.actualBoxDetails.stickercount,
        };
        // console.log('pay', payload);
        boxpackingRecords.push(payload);
        if (boxpackingRecords && boxpackingRecords.length) {
          await this.createPackingBoxRecords(boxpackingRecords);
          this.printPallet = true;
          if (this.actualBoxDetails.remainingQuantity === 0 || this.actualBoxDetails
            .materialIssuedQuantity > this.actualBoxDetails.remainingQuantity) {
            this.validated = false;
          }
          if (this.actualBoxDetails.remainingQuantity < this.actualBoxDetails.perBoxQuantity) {
            this.actualBoxDetails.materialIssuedQuantity = this.actualBoxDetails.remainingQuantity;
          }
          if (parseFloat(this.actualPalletDetails.availableQuantity) >= parseFloat(this
            .actualPalletDetails.perPalletQuantity)) {
            this.validated = false;
          }
          this.printDataOnSaveModuleBox(this.showMarketDrop, this.afterMarket,
            this.selectedFGData, listOfBarcodeData, labelType);
        }
      }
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
