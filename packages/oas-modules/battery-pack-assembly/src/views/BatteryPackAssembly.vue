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


export default {
  name: 'battery-pack-assembly',
  data() {
    return {
      batteryPackBarcode: '1234567890-1234567890-1234567890-12',
    };
  },
  created() {
  },
  computed: {
    ...mapState('altTesting', ['loading']),
  },
  methods: {
    ...mapActions('altTesting', []),
    saveData() {
    },
  },
};
</script>
