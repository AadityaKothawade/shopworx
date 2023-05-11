<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card v-if="!dialog">
      <v-card-text>
        <v-row>
          <v-col cols="6" md="4" sm="6">
            <v-row>
              <v-col cols="12">
                <strong>{{ $t('packAssemblyQualityGate') }}</strong>
              </v-col>
              <v-col cols="12">
                <span><strong>{{ $t('packBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense v-model="packBarcode">
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ plan.moduledescription }}</strong></pre>
                <div class="mt-4"><span><strong>{{ $t('batteryPackNumber') }}</strong></span></div>
                <v-btn class="text-none mt-2" color="secondary" @click="printData">
                  {{ $t('print') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="8" sm="12">
            <v-row class="ml-4 mr-4 mt-4">
              <menu-button :items="moduleList" :selectedItem="selectedItem"
              @handleStationClick="handleStationClick"></menu-button>
            </v-row>
            <v-row class="ml-2">
              <v-col>
                <v-row>
                  <Checklist
                  :key="selectedItem._id" :indexRef='selectedItem.modulename'
                  :barcode="packBarcode"
                  @saveData="savePackAssembly" @submitData="submitPackAssembly"
                  :packAssemblyRowItems="packAssemblyRowItems"></Checklist>
                </v-row>
              </v-col>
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
import MenuButton from '../../../../ui-components/widgets/menu/MenuButton.vue';
import Checklist from '../../../../ui-components/widgets/checklist/Checklist.vue';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'battery-pack-assembly-quality-gate',
  components: {
    MenuButton,
    Checklist,
    Dialog,
  },
  data() {
    return {
      moduleList: [
        {
          _id: 'SECTION_ONE',
          modulename: 'Section 1',
        },
        {
          _id: 'MODULE_LINKING',
          modulename: 'Module Linking',
        },
        {
          _id: 'PACK_ASSEMBLY',
          modulename: 'Pack Assembly',
        },
        {
          _id: 'CRITICAL_TO_THERMAL',
          modulename: 'Critical to Thermal',
        },
        {
          _id: 'ELECTRICAL',
          modulename: 'Electrical',
        },
      ],
      selectedItem: {},
      packAssemblyRowItems: [],
      packBarcode: '1234567890-1234567890-1234567890-12',
      plan: {},
      dialog: false,
      machinename: null,
    };
  },
  async created() {
    this.stationname = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    const response = await this.fetchInProgressPlanList({
      stationname: this.stationname, linename: this.linename,
    });
    if (response) {
      this.plan = this.planning;
      [this.selectedItem] = this.moduleList;
    } else {
      this.dialog = true;
    }
    await this.fetchCheckmaster(this.stationname);
    this.resetCheckList();
  },
  computed: {
    ...mapState('batteryPackAssemblyQualityGate', ['loading', 'planning', 'checkmaster']),
  },
  methods: {
    ...mapActions('batteryPackAssemblyQualityGate', ['fetchInProgressPlanList', 'fetchCheckmaster',
      'saveCheckmaster', 'submitCheckmaster']),
    ...mapMutations('helper', ['setAlert']),
    handleStationClick(item) {
      this.selectedItem = item;
      this.resetCheckList();
    },
    skipClick() {
    },
    findQualityStatus() {
      let qulityStatus = true;
      this.packAssemblyRowItems.forEach((value) => {
        if (qulityStatus) {
          const itemStatus = this.findItemQualityStatus(value);
          qulityStatus = itemStatus;
        }
      });
      return qulityStatus;
    },
    findItemQualityStatus(value) {
      let qulityStatus = true;
      if (value.inputtype === 'Radio' && !value.status) {
        qulityStatus = false;
      }
      return qulityStatus;
    },
    async submitPackAssembly() {
      const qulityStatus = this.findQualityStatus();

      const payload = {
        assetid: this.plan.assetid,
        linename: this.plan.linename,
        machinename: this.stationname,
        customer: this.plan.customer,
        planid: this.plan.planid,
        lineplanid: this.plan.lineplanid,
        variant: this.plan.variant,
        model: this.plan.model,
        modulebarcode: this.modulebarcode,
        // TODO: fetch packbard by previous station API
        packbarcode: 'fetch packbard by previous station API',
        qualityresult: qulityStatus ? 'OK' : 'NOTOK',
      };
      const apiStatus = await this.submitCheckmaster({ payload });
      if (apiStatus) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'ADDED',
        });
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'EORRR',
        });
      }
      this.resetCheckList();
    },
    async savePackAssembly() {
      const qulityStatus = this.findQualityStatus();
      const payload = [];
      this.packAssemblyRowItems.forEach((value) => {
        const valueStatus = this.findItemQualityStatus(value);
        let inputValue = null;
        if (value.inputtype === 'Radio') {
          inputValue = valueStatus ? 'OK' : 'NG';
        } else {
          inputValue = value.status;
        }
        payload.push({
          assetid: this.plan.assetid,
          machinename: this.stationname,
          checklisttype: value.checklisttype,
          parameter: value.parameter,
          standards: value.standards,
          group: value.group,
          acceptancecriteria: value.acceptancecriteria,
          planid: this.plan.planid,
          lineplanid: this.plan.lineplanid,
          model: this.plan.model,
          linename: this.plan.linename,
          value: inputValue,
          remark: value.remark,
          modulebarcode: this.modulebarcode,
          variant: this.plan.variant,
          qualityresult: qulityStatus ? 'OK' : 'NOTOK',
        });
      });
      const apiStatus = await this.saveCheckmaster({ payload });
      if (apiStatus) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'ADDED',
        });
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'ERROR',
        });
      }
    },
    async resetCheckList() {
      this.packAssemblyRowItems = [];
      this.checkmaster.forEach((value) => {
        if (value.group === this.selectedItem.modulename) {
          this.packAssemblyRowItems.push({ ...value });
        }
      });
    },
    printData() {},
  },
};
</script>
