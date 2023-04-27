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
                <strong>{{ $t('batteryPackAssembly') }}</strong>
              </v-col>
              <v-col cols="12">
                <span><strong>{{ $t('packBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense v-model="packBarcode">
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ plan.linename }}</strong></pre>
                <div class="mt-4"><span><strong>{{ $t('batteryPackNumber') }}</strong></span></div>
                <v-btn class="text-none mt-2" color="secondary" @click="printData">
                  {{ $t('print') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="8" sm="12">
            <v-row>
              <v-col class="pb-0">
                <v-row>
                  <v-col cols="12" md="6" sm="6">
                    <ChildPart :title="$t('childPart')" :childPartData="childPartData"></ChildPart>
                  </v-col>
                  <v-col cols="12" md="6" sm="6">
                    <Torqueing :title="$t('torqueing')" :torqueingSuccess="'6'"
                    :torqueingTotal="'18'" :torqueingError="'5'"></Torqueing>
                  </v-col>
                </v-row>
                <Sop class="mt-4" :title="$t('sop')"
                :imageList="imageList"></Sop>
                <v-row class="ma-4">
                  <v-btn class="text-none" color="secondary" @click="skipClick">
                  {{ $t('skip') }}
                </v-btn>
                <v-btn class="text-none ml-4" color="secondary" @click="doneClick">
                  {{ $t('done') }}
                </v-btn>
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
} from 'vuex';
import ChildPart from './ChildPart.vue';
import Torqueing from './Torqueing.vue';
import Sop from './Sop.vue';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'battery-pack-assembly-stn-1',
  components: {
    ChildPart,
    Torqueing,
    Sop,
    Dialog,
  },
  data() {
    return {
      packBarcode: '',
      childPartData: [
        {
          key: 'BMS',
          value: '1234567890-1234567890-1234567890-12',
        },
        {
          key: 'Smoke Detector',
          value: '1234567890-1234567890-1234567890-12',
        },
      ],
      imageList: [
        'https://images.ctfassets.net/yadj1kx9rmg0/wtrHxeu3zEoEce2MokCSi/cf6f68efdcf625fdc060607df0f3baef/quwowooybuqbl6ntboz3.jpg',
        'https://reqres.in/img/faces/8-image.jpg',
      ],
      plan: {},
      dialog: false,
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
    } else {
      this.dialog = true;
    }
  },
  computed: {
    ...mapState('batteryPackAssembly', ['loading', 'planning']),
  },
  methods: {
    ...mapActions('batteryPackAssembly', ['fetchInProgressPlanList']),
    skipClick() {
    },
    doneClick() {
    },
    printData() {
    },
  },
};
</script>
