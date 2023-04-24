<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card>
      <v-card-text>
        <v-row>
          <v-col cols="6" md="4" sm="6">
            <v-row>
              <v-col cols="12">
                <strong>{{ $t('batteryPackAssembly') }}</strong>
              </v-col>
              <v-col cols="12">
                <span><strong>{{ $t('batteryPackBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense v-model="batteryPackBarcode">
                </v-text-field>
                <span><strong>{{ $t('batteryPack') }}</strong></span>
                <pre><strong>{{ batteryPackBarcode }}</strong></pre>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>Challenger LR</strong></pre>
                <div class="mt-4"><span><strong>{{ $t('batteryPackNumber') }}</strong></span></div>
                <v-btn class="text-none mt-2" color="secondary" @click="printData">
                  {{ $t('print') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="8" sm="12">
            <v-row>
              <menu-button :items="moduleList" :selectedItem="selectedItem"
              :handleStationClick="handleStationClick"></menu-button>
            </v-row>
            <v-row>
              <v-col class="pb-0">
                <v-row v-if="selectedItem._id === 'PACK_ASSEMBLY'">
                  <pack-assembly :savePackAssembly="savePackAssembly" :key="selectedItem._id"
              :indexRef='selectedItem.modulename'
              :packAssemblyRowItems="packAssemblyRowItems"></pack-assembly>
                </v-row>
                <v-row v-else>
                  <v-col cols="12" md="6" sm="6">
                    <ChildPart :title="$t('childPart')" :childPartData="childPartData"></ChildPart>
                  </v-col>
                  <v-col cols="12" md="6" sm="6">
                    <Torqueing :title="$t('torqueing')" :torqueingSuccess="'6'"
                    :torqueingTotal="'18'" :torqueingError="'5'"></Torqueing>
                  </v-col>
                </v-row>
                <Sop class="mt-4" :title="$t('sop')"
                :imageList="imageList" v-if="selectedItem._id !== 'PACK_ASSEMBLY'"></Sop>
                <v-row class="ma-4" v-if="selectedItem._id !== 'PACK_ASSEMBLY'">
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
import MenuButton from './MenuButton.vue';
import PackAssembly from './PackAssembly.vue';

export default {
  name: 'battery-pack-assembly-quality-gate',
  components: {
    ChildPart,
    Torqueing,
    Sop,
    MenuButton,
    PackAssembly,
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
          modulename: 'Module linking',
        },
        {
          _id: 'PACK_ASSEMBLY',
          modulename: 'Pack Assembly',
        },
        {
          _id: 'CRITICAL_TO_THERMAL',
          modulename: 'Critical to thermal',
        },
        {
          _id: 'ELECTRICAL',
          modulename: 'Electrical',
        },
      ],
      selectedItem: {},
      packAssemblyRowItems: [{
        parameter: 'Lid Inspection',
        specifications: [
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
          'Lorem ipsum dolor sit amet',
        ],
        img: [
          'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSedXxYyNAjd_KJuA18V3oGlVZhQMl5fC5hUg&usqp=CAU',
          'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpb65-qkfkpXRyeUNOizycEHkijNagAUvanw&usqp=CAU',
        ],
        standards: 'Visual',
        status: true,
        inputtype: 'Radio',
      }, {
        parameter: 'Tray Inspection',
        specifications: [
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
          'Lorem ipsum dolor sit amet',
          'Lorem ipsum dolor sit amet Lorem',
        ],
        img: [
          'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSedXxYyNAjd_KJuA18V3oGlVZhQMl5fC5hUg&usqp=CAU',
        ],
        standards: 'Visual',
        status: false,
        inputtype: 'Radio',
      }],
      batteryPackBarcode: '1234567890-1234567890-1234567890-12',
      childPartData: [
        {
          key: 'BMS',
          value: '1234567890-1234567890-1234567890-12',
        },
        {
          key: 'Smoke Detector',
          value: '1234567890-1234567890-1234567890-12f',
        },
      ],
      imageList: [
        'https://images.ctfassets.net/yadj1kx9rmg0/wtrHxeu3zEoEce2MokCSi/cf6f68efdcf625fdc060607df0f3baef/quwowooybuqbl6ntboz3.jpg',
        'https://reqres.in/img/faces/8-image.jpg',
      ],
    };
  },
  created() {
    [this.selectedItem] = this.moduleList;
  },
  computed: {
    ...mapState('batteryPackAssembly', ['loading']),
  },
  methods: {
    ...mapActions('batteryPackAssembly', []),
    handleStationClick(item) {
      this.selectedItem = item;
    },
    skipClick() {
    },
    doneClick() {
    },
    savePackAssembly() {
    },
    printData() {
    },
  },
};
</script>
