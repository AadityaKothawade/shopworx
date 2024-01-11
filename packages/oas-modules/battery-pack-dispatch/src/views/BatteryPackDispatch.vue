<!-- eslint-disable vue/valid-v-slot -->
<!-- eslint-disable vue/no-unused-vars -->
<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card v-if="!dialog">
      <v-card-text>
        <v-row>
          <v-col cols="3" md="3" sm="3">
            <v-row>
              <h3>Battery Pack Dispatch</h3>
            </v-row>
          </v-col>
          <v-col cols="9" md="9" sm="9">
            <v-data-table
              :items="batterypackdata"
              :headers="headers"
              :items-per-page="10"
              fixed-header
              single-select
              :item-class="itemRowBackground"
            >
              <template #item.srNo="{ item, index }">
                {{ index+1 }}
              </template>
              <template #item.bpn="{ item, index }">
                <input style="border: 1px solid;" type="text" v-model="item.batteryPackNumber"
                @change="getData(item.batteryPackNumber, index)">
                <v-icon v-text="'$delete'"  @click="deleteRecord(item, index)"></v-icon>
              </template>
              <!-- eslint-disable-next-line -->
              <template #item.pdiStatus="{ item }">
                {{ item.qualityresult }}
              </template>
              <!-- customerName -->
              <template #item.customer="{ item }">
                {{ item.customerName }}
              </template>
              <!-- eslint-disable-next-line -->
              <template #item.remark="{ item }">
                <v-select
                  dense
                  outlined
                  :items="itemList"
                  v-model="item.action"
                />
              </template>
            </v-data-table>
          </v-col>
        </v-row>
        <v-row>
          <v-btn class="text-none ml-4" color="danger" @click="cancelAction">
            {{ $t('Cancel') }}
          </v-btn>
          <v-btn class="text-none ml-4" color="secondary" @click="dispcthAction">
            {{ $t('Dispatch') }}
          </v-btn>
        </v-row>
      </v-card-text>
    </v-card>
    <Dialog v-else
      :title="$t('alert')"
      :message="$t('inProgrssPlanningErrorMessage')"
      :btnText="$t('okay')"
      :dialog="dialog"></Dialog>
  </v-flex>
</template>

<script>
import {
  mapState,
  mapActions,
  mapMutations,
} from 'vuex';
import { getStartDate } from '@shopworx/services/util/date.service';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'battery-pack-assembly-stn-1',
  components: {
    // ChildPart,
    // Torqueing,
    // Sop,
    Dialog,
    // Barcode  ,
  },
  data() {
    return {
      batterypackdata: [],
      headers: [{
        text: 'Sr.No',
        value: 'srNo',
        sortable: true,
        filterable: false,
      }, {
        text: 'Battery Pack Number',
        value: 'bpn',
        sortable: true,
        filterable: false,
      }, {
        text: 'PDI Status',
        value: 'pdiStatus',
        sortable: true,
      }, {
        text: 'Customer',
        value: 'customer',
        sortable: true,
        filterable: false,
      }, {
        text: 'Model',
        value: 'm',
        sortable: true,
        filterable: false,
      }, {
        text: 'Remark',
        value: 'remark',
        sortable: true,
        filterable: false,
      }],
      itemList: [],
      model: '',
      customer: '',
      isPreviousStaionOK: false,
      qrcodeOptions: {
        color: '#000',
        bgColor: '#FFF',
        size: 80,
        errorLevel: 'L',
      },
      barcodeOptions: {
        format: 'CODE128',
        barWidth: 2,
        barHeight: 100,
        height: 80,
        width: 1,
        fontSize: 30,
        displayValue: true,
        background: '#fff',
        lineColor: '#000',
        fontOptions: 'bold',
      },
      machinename: '',
      packbarcode: '',
      batterypackbarcode: '',
      batterypackDetails: {
        batterypackbarcode: '',
      },
      childPartMasterData: [],
      childPartData: [
        {
          title: 'Test',
        },
      ],
      torqueMasterData: [],
      torqueMasterDataArr: {},
      torqueData: {},
      torqueAllData: [],
      noOfScrew: 0,
      successTorque: 0,
      errorTorque: 0,
      sopList: [],
      plan: {},
      dialog: false,
      totalScrews: 0,
      pdiStatusError: false,
      tableStyle: `
      .br {
        float: left;
      }
      .qr {
        float: left;
        padding-left: 10px;
        padding-top: 10px;
      }`,
    };
  },
  async created() {
    this.machinename = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    await this.getHelperMachine({ elementName: 'machine', machinename: this.machinename, linename: this.linename });
    const dayThreshold = await this.getBarcodeVerificationDayThreshold({ elementName: 'barcodeverificationdaythreshold' });
    this.dayThreshold = dayThreshold.day || 10;
    this.batterypackdata.push({
      id: '',
      batteryPackNumber: '',
      qualityresult: '',
      customerName: '',
      modal: '',
      action: '',
      dispatchstatus: '',
    });
    this.getDispatchRemark();
  },
  computed: {
    ...mapState('user', ['me']),
    ...mapState('calendar', ['businessTime']),
    ...mapState('batteryPackDispatch', ['loading', 'dispatchList']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator', 'helperMachine']),
  },
  methods: {
    ...mapActions('helper', ['getHelperMachine', 'getBarcodeVerificationDayThreshold']),
    ...mapMutations('helper', ['setAlert']),
    // ...mapMutations('batteryPackDispatch', ['setLoading']),
    ...mapActions('batteryPackDispatch', ['fetchDispatchData', 'saveBatteryPackDiapcthData', 'fetchDispatchRemark', 'updateBattryPackDispatchStatus']),
    ...mapActions('calendar', ['getBusinessTime']),
    async saveData() {
      console.log(getStartDate);
      // save data
    },
    itemRowBackground(item) {
      if (item.batteryPackNumber) {
        return 'grey lighten-2';
      }
      if (item.qualityresult === 'NOTOK') {
        return 'red';
      }
      return 'white';
    },
    async getDispatchRemark() {
      const res = await this.fetchDispatchRemark();
      res.forEach((ele) => {
        this.itemList.push({
          text: ele.name,
          value: ele.name,
        });
      });
    },
    async getData(batteryPackNumber, index) {
      debugger;
      const res = await this.fetchDispatchData(batteryPackNumber);
      if (res.batterypackbarcode && !res.dispatchstatus) {
        // eslint-disable-next-line no-underscore-dangle
        this.batterypackdata[index].id = res._id;
        this.batterypackdata[index].batteryPackNumber = res.batterypackbarcode;
        this.batterypackdata[index].qualityresult = res.qualityresult ?? '';
        this.batterypackdata[index].customerName = res.customerId ?? '';
        this.batterypackdata[index].modal = res.modal ?? '';
        this.batterypackdata[index].dispatchstatus = res.dispatchstatus;
        this.batterypackdata.push({
          id: '',
          batteryPackNumber: '',
          qualityresult: '',
          customerName: '',
          modal: '',
          action: '',
        });
      } else {
        let msg = '';
        if (res.dispatchstatus) {
          msg = 'Battery Pack already dispatched';
        } else {
          msg = 'Barcode Data not available';
        }
        this.setAlert({
          show: true,
          type: 'error',
          message: msg,
        });
        this.batterypackdata[index].dispatchstatus = res.dispatchstatus;
        this.batterypackdata[index].batteryPackNumber = res.batterypackbarcode;
        // this.itemRowBackground(this.batterypackdata[index]);
      }
    },
    async dispcthAction() {
      const payload = [];
      const payloadForStatusUpdate = [];
      this.pdiStatusError = false;
      this.batterypackdata.forEach((element) => {
        if (element.batteryPackNumber && element.qualityresult === 'OK') {
          const obj = element;
          obj.assetid = this.helperMachine.assetid;
          obj.machinename = this.helperMachine.machinename;
          payload.push(obj);
          // code for status update api call create payload
          payloadForStatusUpdate.push({
            id: element.id,
            dispatchstatus: true,
          });
        }
      });
      if (payload.length > 0 && !this.pdiStatusError) {
        const response = await this.saveBatteryPackDiapcthData(payload);
        if (response) {
          this.updateBattryPackDispatchStatus(payloadForStatusUpdate);
          this.cancelAction();
          this.setAlert({
            show: true,
            type: 'success',
            message: 'Successfully Dispatched',
          });
        } else {
          this.setAlert({
            show: true,
            type: 'error',
            message: 'Something went wrong',
          });
        }
      }
    },
    cancelAction() {
      this.batterypackdata = [];
      this.batterypackdata.push({
        id: '',
        batteryPackNumber: '',
        qualityresult: '',
        customerName: '',
        modal: '',
        action: '',
      });
    },
    deleteRecord(item, index) {
      if (item.batteryPackNumber) {
        this.batterypackdata.splice(index, 1);
      }
      if (this.batterypackdata.length === 0) {
        this.batterypackdata.push({
          id: '',
          batteryPackNumber: '',
          qualityresult: '',
          customerName: '',
          modal: '',
          action: '',
        });
      }
    },
  },
};
</script>
<style scoped>
tr.v-data-table__selected {
    background: #e65f5f !important;
  }
</style>
