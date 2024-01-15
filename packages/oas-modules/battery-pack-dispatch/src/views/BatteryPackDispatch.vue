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
          <v-col cols="12" md="12" sm="12">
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
                <input
                style="border: 1px solid;width: 80%;" type="text" v-model="item.batterypackbarcode"
                @change="getData(item.batterypackbarcode, index)">
                <v-icon v-text="'$delete'"  @click="deleteRecord(item, index)"></v-icon>
              </template>
              <!-- eslint-disable-next-line -->
              <template #item.pdiStatus="{ item }">
                {{ item.qualityresult }}
              </template>
              <!-- customer -->
              <template #item.customer="{ item }">
                {{ item.customer }}
              </template>
              <template #item.model="{ item }">
                {{ item.model }}
              </template>
              <!-- eslint-disable-next-line -->
              <template #item.remark="{ item }">
                <v-select style="margin-top: 10px;"
                  dense
                  outlined
                  :items="itemList"
                  v-model="item.action"
                />
              </template>
            </v-data-table>
            <v-row>
              <v-btn class="text-none ml-4" color="danger" @click="cancelAction">
                {{ $t('Cancel') }}
              </v-btn>
              <v-btn class="text-none ml-4" color="secondary" @click="dispcthAction">
                {{ $t('Dispatch') }}
              </v-btn>
            </v-row>
          </v-col>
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
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'battery-pack-assembly-stn-1',
  components: {
    Dialog,
  },
  data() {
    return {
      batterypackdata: [],
      headers: [{
        text: 'Sr.No',
        value: 'srNo',
        sortable: true,
        filterable: false,
        width: '10%',
      }, {
        text: 'Battery Pack Number',
        value: 'bpn',
        sortable: true,
        filterable: false,
        width: '30%',
      }, {
        text: 'PDI Status',
        value: 'pdiStatus',
        sortable: true,
        width: '15%',
      }, {
        text: 'Customer',
        value: 'customer',
        sortable: true,
        filterable: false,
        width: '15%',
      }, {
        text: 'Model',
        value: 'model',
        sortable: true,
        filterable: false,
        width: '15%',
      }, {
        text: 'Remark',
        value: 'remark',
        sortable: true,
        filterable: false,
        width: '30%',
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
      batterypackbarcode: '',
      qualityresult: '',
      customer: '',
      model: '',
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
    itemRowBackground(item) {
      // if (item.batterypackbarcode) {
      //   return 'grey lighten-2';
      // }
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
    async getData(batterypackbarcode, index) {
      let isNotAvailable = true;
      this.batterypackdata.forEach((ele) => {
        if (ele.batterypackbarcode === batterypackbarcode && ele.id) {
          isNotAvailable = false;
        }
      });
      if (isNotAvailable) {
        const res = await this.fetchDispatchData(batterypackbarcode);
        if (res.batterypackbarcode && !res.dispatchstatus) {
          // eslint-disable-next-line no-underscore-dangle
          this.batterypackdata[index].id = res._id;
          this.batterypackdata[index].batterypackbarcode = res.batterypackbarcode;
          this.batterypackdata[index].qualityresult = res.qualityresult ?? '';
          this.batterypackdata[index].customer = res.customer ?? '';
          this.batterypackdata[index].model = res.model ?? '';
          this.batterypackdata[index].dispatchstatus = res.dispatchstatus;
          this.batterypackdata.push({
            id: '',
            batterypackbarcode: '',
            qualityresult: '',
            customer: '',
            model: '',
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
          this.batterypackdata[index].batterypackbarcode = res.batterypackbarcode;
          // this.itemRowBackground(this.batterypackdata[index]);
        }
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'This barcode is already scanned.',
        });
      }
    },
    async dispcthAction() {
      const payload = [];
      const payloadForStatusUpdate = [];
      this.pdiStatusError = false;
      for (let index = 0; index < this.batterypackdata.length - 1; index += 1) {
        const element = this.batterypackdata[index];
        if (element.batterypackbarcode && element.qualityresult === 'OK') {
          const obj = { ...{}, ...element };
          obj.assetid = this.helperMachine.assetid;
          obj.machinename = this.helperMachine.machinename;
          delete obj.id;
          payload.push(obj);
          // code for status update api call create payload
          payloadForStatusUpdate.push({
            id: element.id,
            dispatchstatus: true,
          });
        } else {
          this.pdiStatusError = true;
        }
      }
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
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'NOt OK battery pack cant be dispatched',
        });
      }
    },
    cancelAction() {
      this.batterypackdata = [];
      this.batterypackdata.push({
        id: '',
        batterypackbarcode: '',
        qualityresult: '',
        customer: '',
        model: '',
        action: '',
      });
    },
    deleteRecord(item, index) {
      if (item.batterypackbarcode) {
        this.batterypackdata.splice(index, 1);
        const i = this.batterypackdata.length - 1;
        if (this.batterypackdata[i].id !== '') {
          this.batterypackdata.push({
            id: '',
            batterypackbarcode: '',
            qualityresult: '',
            customer: '',
            model: '',
            action: '',
          });
        }
      }
      if (this.batterypackdata.length === 0) {
        this.batterypackdata.push({
          id: '',
          batterypackbarcode: '',
          qualityresult: '',
          customer: '',
          model: '',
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
