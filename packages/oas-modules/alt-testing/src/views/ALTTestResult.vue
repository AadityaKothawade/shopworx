<template>
  <div>
    <v-card class="pa-1">
      <v-card-title>
        <strong>{{ title }}</strong>
      </v-card-title>
      <v-divider></v-divider>
      <v-card-text class="font-weight-bold">
        <v-row>
          <v-col cols="3" md="2" sm="3">
            <v-btn class="text-none" color="secondary"
              @click="buttonClick">{{ $t('startTest') }}</v-btn>
          </v-col>
          <v-col cols="12" md="10" sm="12">
          <v-row class="mb-0 mt-0 pb-0 pt-0">
            <v-col cols="4" class="mb-0 mt-0 pt-0">{{ $t('parameter') }}</v-col>
            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('expectedValue') }}</v-col>
            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('physicalValue') }}</v-col>
            <v-col cols="2" class="mb-0 mt-0 pt-0">{{ $t('okng') }}</v-col>
          </v-row>
          <v-row class="mb-0 mt-0 pb-0 pt-0" v-for="item in altMasterData"
          :key="item._id">
            <v-col cols="4" class="mb-0 mt-0 pb-0 pt-0">
                <strong>{{ item.parametername }}</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>{{ item.expectedvaluerange }}</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>
                  {{ item.physicalValue }}</strong>
              </v-col>
              <v-col cols="2" class="mb-0 mt-0 pb-0 pt-0">
                <strong
                v-if="!item.physicalValue"></strong>
                <strong
                v-else-if="item.isValid">{{ $t('ok') }}</strong>
                <strong v-else class="red--text">{{ $t('ng') }}</strong>
              </v-col>
          </v-row>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="3" v-if="testResult == false">
            <strong class="red--text">{{  $t('altTestFailed') }}</strong>
          </v-col>
          <v-col cols="3" v-if="testResult">
            <strong class="green--text">{{  $t('altTestPassed') }}</strong>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>

export default {
  name: 'alt-test-result',
  props: {
    title: String,
    buttonClick: Function,
    altMasterData: Array,
    testResult: Boolean,
  },
  data() {
    return {
    };
  },
  methods: {
  },
};
</script>
