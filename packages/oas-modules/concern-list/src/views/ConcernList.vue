<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card>
      <v-card-text>
        <div>
        <v-row>
          <v-col cols="3" md="2" sm="4">
            <v-row>
              <v-col cols="12">
                <span><strong>{{ $t('batteryModuleNo') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense @change="verifyBarcode" v-model="modulebarcode">
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ plan.moduledescription }}</strong></pre>
                <div class="mt-4"><span><strong>{{ $t('altLabel') }}</strong></span></div>
                <!-- TODO remove v-if for display the device status -->
                <v-col class="pa-2 pt-5">
                  <v-row v-for="(item, key, index) in deviceStatus" v-bind:key="index">
                    <strong :class="getStatus(item)"> {{ key }}  </strong>
                  </v-row>
                </v-col>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="10" sm="8">
            <v-row>
              <v-col class="pb-0">
                <v-card class="pa-1">
                  <v-card-title>
                    <h3>{{$t('concernTitle')}}</h3>
                  </v-card-title>
                  <v-card-text>
                    <v-row>
                      <v-col cols="12" md="12" sm="12">
                        <v-data-table
                          :headers="headers"
                          :items="defectDataList"
                          hide-default-footer
                          class="elevation-1 tableColor"
                          width="100%"
                          :loading="defectListLoading"
                        >
                          <template #item.status="{ item }">
                            <v-switch
                              hide-details
                              v-model="item.status"
                              label="Status"
                            ></v-switch>
                          </template>
                        </v-data-table>
                      </v-col>
                    </v-row>
                  </v-card-text>
                </v-card>
                <v-btn class="text-none mt-4" color="secondary" @click="addConcern"
                  :disabled="!isAddDisable">
                  {{ $t('addC') }}
                </v-btn>
                <v-btn class="text-none mt-4 ml-4" color="secondary" @click="submitConcern"
                :disabled="!defectDataList.length">
                  {{ $t('submit') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
        </v-row>
        </div>
      </v-card-text>
    </v-card>
    <v-dialog
      id="addConcern"
      v-model="concernDialog"
      persistent
      scrollable
      max-width="500px"
      transition="dialog-transition"
    >
      <v-card>
        <v-card-title class="primary">
          <span class="white--text">
            {{ $t('dialogTitle') }}
          </span>
        </v-card-title>
        <v-card-text style="height: 150px;">
          <v-form ref="form" v-model="valid" lazy-validation>
          <v-autocomplete
            clearable
            :label="$t('concern')"
            :items="defectList"
            :disabled="saving"
            v-model="concernObj.defect"
            item-text="defectname"
            item-value="defectcode"
            return-object
            :loading="defectLoading"
            :rules="rules.concern"
            outlined
          >
            <template v-slot:item="{ item }">
              <v-list-item-content>
                <v-list-item-title v-text="item.defectcode"></v-list-item-title>
              </v-list-item-content>
            </template>
          </v-autocomplete>
          <v-text-field v-if="concernObj.defect.defectname === 'Others'"
            label="Other value"
            outlined
            v-model="concernObj.other"></v-text-field>
          <v-switch
            hide-details
            v-model="concernObj.status"
            :label="$t('status')"
          ></v-switch>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="red" text class="text-none" @click="clear">
            {{ $t('cancel') }}
          </v-btn>
          <v-btn
            color="primary"
            class="text-none"
            :disabled="
              !concernObj.defect"
            :loading="saving"
            @click="saveConcern"
          >
            {{ $t('save') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-flex>
</template>

<script>
import {
  mapState,
  mapActions,
  mapMutations,
} from 'vuex';

export default {
  name: 'concern-list',
  components: {
  },
  data() {
    return {
      isAddDisable: false,
      saving: false,
      valid: false,
      concernDialog: false,
      concernObj: {
        status: false,
        defect: {
          defectname: '',
        },
      },
      linename: null,
      rules: {
        concern: [(v) => !!v || 'Concern is required'],
      },
      headers: [
        { text: 'Sr. No', value: 'index', sortable: false },
        {
          text: 'Concern',
          value: 'defectname',
          sortable: false,
        },
        {
          text: 'Status',
          value: 'status',
          sortable: false,
        },
      ],
      modulebarcode: '',
      batteryPackBarCode: '',
      plan: {},
      deviceStatus: {},
      tableStyle: `
      td {
        padding: 4px;
      }`,
    };
  },
  mounted() {
  },
  async created() {
    this.machinename = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    await this.getHelperMachine({ elementName: 'machine', machinename: this.machinename, linename: this.linename });
  },
  computed: {
    ...mapState('concernList', ['loading', 'defectDataList', 'defectList', 'defectLoading', 'barcodeData', 'defectListLoading',
      'previousMachineStatus']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator', 'helperMachine']),
  },
  methods: {
    ...mapActions('helper', ['getHelperMachine']),
    ...mapMutations('helper', ['setAlert']),
    ...mapMutations('concernList', ['setDefectDataList']),
    ...mapActions('concernList', [
      'fetchDefects',
      'createDefect',
      'fetchDefectData',
      'fetchBarcodeData',
      'updateDefectData']),
    clear() {
      this.concernObj.defect.defectname = '';
      this.concernDialog = false;
    },
    async addConcern() {
      const {
        machinename,
      } = this.helperMachine;
      await this.fetchDefects(machinename);
      this.concernDialog = true;
    },
    async verifyBarcode() {
      console.log('inside verify barcode');
      if (this.modulebarcode) {
        this.isAddDisable = true;
        await this.fetchBarcodeData(this.modulebarcode);
        await this.fetchDefectData(this.modulebarcode);
      }
    },
    async saveConcern() {
      console.log('inside save concern');
      const {
        machinename, linename, assetid,
      } = this.helperMachine;
      const payload = {
        machinename,
        customer: this.barcodeData.customer,
        key: 'modulebarcode',
        model: this.barcodeData.model,
        variant: this.barcodeData.variant,
        barcode: this.modulebarcode,
        parametername: '',
        defectname: this.concernObj.defect.defectname,
        defectcode: this.concernObj.defect.defectcode,
        status: this.concernObj.status,
        assetid,
        linename,
        saveStatus: 'Save',
      };
      if (this.concernObj.defect.defectname === 'Others') {
        payload.defectname = this.concernObj.other;
      }
      this.saving = true;
      const defect = await this.createDefect(payload);
      if (defect) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'CREATE_CONCERN',
        });
        await this.fetchDefectData(this.modulebarcode);
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'ERROR_CONCERN',
        });
        this.concernDialog = false;
      }
      this.concernObj.defect.defectname = '';
      this.saving = false;
      this.concernDialog = false;
    },
    async submitConcern() {
      const updateStatus = this.defectDataList.map(async (data) => {
        const update = await this.updateDefectData({ id: data._id, postData: { saveStatus: 'Submit' } });
        return update;
      });
      const results = await Promise.all(updateStatus);
      if (results.every((res) => res === true)) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'STATUS_UPDATE',
        });
        this.setDefectDataList([]);
        this.modulebarcode = '';
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'ERROR_UPDATE',
        });
      }
    },
  },
};
</script>
<style>
  .tablestyle {
    width:310px; height: 155px;
  }
  .alttestlabel {
    font-size: 12px !important; font-weight: bold; color: #000;
  }
  .tablestyle tr {
    height: 30px !important;
  }
  .connected {
    color: green;
  }
  .disconnected {
    color: red;
  }
</style>
