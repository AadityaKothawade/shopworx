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
                <strong>{{ $t('altTesting') }}</strong>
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
                <div class="mt-4"><span><strong>{{ $t('altLabel') }}</strong></span></div>
                <v-btn class="text-none mt-2" color="secondary" @click="printData">
                  {{ $t('print') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="8" sm="12">
            <v-row>
              <v-col>
                <ALTTestResult :title="$t('altTesting')" :buttonText="$t('startTest')"
                :altMasterData="altmasters"
                :buttonClick="startTest"/>
                <ALTTestPhotos class="mt-4" :title="$t('photos')"
                :imageList="imageList" :buttonText="$t('refresh')"
                :buttonClick="refreshData"/>
                <v-btn class="text-none mt-4" color="secondary" @click="saveData">
                  {{ $t('save') }}
                </v-btn>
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

import socketioclient from 'socket.io-client';
import ALTTestResult from './ALTTestResult.vue';
import ALTTestPhotos from './ALTTestPhotos.vue';

export default {
  name: 'alt-testing',
  components: {
    ALTTestResult,
    ALTTestPhotos,
  },
  data() {
    return {
      batteryPackBarcode: '1234567890-1234567890-1234567890-12',
      altmasters: [],
      imageList: [
        'https://images.ctfassets.net/yadj1kx9rmg0/wtrHxeu3zEoEce2MokCSi/cf6f68efdcf625fdc060607df0f3baef/quwowooybuqbl6ntboz3.jpg',
        'https://reqres.in/img/faces/8-image.jpg',
        'https://reqres.in/img/faces/9-image.jpg',
        'https://reqres.in/img/faces/10-image.jpg',
        'https://reqres.in/img/faces/11-image.jpg',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTM_jbzbHfsySZ7piezi2_otJKFros5mfnCEg&usqp=CAU',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpb65-qkfkpXRyeUNOizycEHkijNagAUvanw&usqp=CAU',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSedXxYyNAjd_KJuA18V3oGlVZhQMl5fC5hUg&usqp=CAU',
      ],
    };
  },
  async created() {
    await this.fetchALTMasters();
    this.altmasters = await this.setALTMaster(this.altMasters);
    this.socket = socketioclient.connect('http://localhost:11090');
    this.socket.on('connect', () => {
      console.log('Connect');
    });
    this.socket.on('update_alttesting', (data) => {
      const objIndex = this.altmasters.findIndex(
        ((obj) => (obj.parametername === data.parametername)),
      );
      const obj = this.altmasters[objIndex];
      obj.physicalValue = data.value;
      obj.isValid = (obj.minvalue <= data.value && data.value < obj.maxvalue);
      this.altmasters[objIndex] = obj;
      this.altmasters = [...this.altmasters];
    });
  },
  computed: {
    ...mapState('altTesting', ['loading', 'altMasters']),
  },
  methods: {
    ...mapActions('altTesting', ['fetchALTMasters']),
    saveData() {
    },
    printData() {
    },
    startTest() {
    },
    refreshData() {
    },
    setALTMaster(altmasterdata) {
      const altMasterData = [];
      altmasterdata.forEach((altItem) => {
        const altItemData = altItem;
        altItemData.expectedvaluerange = `${altItem.minvalue} ~ ${altItem.maxvalue}`;
        altMasterData.push(altItemData);
      });
      return altMasterData;
    },
  },
};
</script>
