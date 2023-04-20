<template>
    <v-col cols="12">
        <v-card class="pb-1 pt-1 pr-1 pl-1 mt-2">
            <v-card-title>
                <strong>{{ indexRef }}</strong>
            </v-card-title>
            <v-divider></v-divider>
            <v-card-text class="font-weight-bold">
                <v-row v-if="isDetailed">
                    <v-col cols="12" md="12" sm="12">
                        <v-row class="mb-0 mt-0 pb-0 pt-0">
                            <v-col cols="1" class="mb-0 mt-0 pt-0">{{ $t('srno') }}</v-col>
                            <v-col cols="2" class="mb-0 mt-0 pt-0">{{ $t('checkPoint') }}</v-col>
                            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('specification') }}</v-col>
                            <v-col cols="3"
                            class="mb-0 mt-0 pt-0">{{ $t('checkPointMethod') }}</v-col>
                            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('okng') }}</v-col>
                        </v-row>
                        {{ PDICheckListMaster }}
                        <v-divider></v-divider>
                        <v-row class="mb-0 mt-2 pb-0 pt-0"
                        v-for="(item, index) in PDICheckListMaster"
                        :key="index">
                        <v-col cols="12">
                            <v-row>
                            <v-col cols="1" class="mb-0 mt-0 pb-0 pt-0">
                                <strong>{{ index+1 }}</strong>
                            </v-col>
                            <v-col cols="2" class="mb-0 mt-0 pb-0 pt-0">
                                <strong>{{ item.checkpoint }}</strong>
                            </v-col>
                            <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                                <strong
                                v-for="(specification, indexDesc) in item.specifications.split('|')"
                                :key="index+'specification'+indexDesc">
                                {{ specification }}</strong>
                            </v-col>
                            <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                              <strong>{{ item.checkingmethod }}</strong>
                            </v-col>
                            <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                              <v-switch v-model="item.status" inset></v-switch>
                            </v-col>
                            </v-row>
                            <v-divider></v-divider>
                        </v-col>
                        </v-row>
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="3" v-if="testResult && testResult[indexRef] == false">
                        <strong class="red--text">{{ testResultMessage }}</strong>
                    </v-col>
                    <v-col cols="3" v-if="testResult && testResult[indexRef] == true">
                        <strong class="green--text">{{ indexRef }} Passed</strong>
                    </v-col>
                </v-row>
            </v-card-text>
        </v-card>
        <v-row class="mt-2">
                    <v-col cols="3" md="1" sm="3">
                        <uploadFileButton :indexRef="indexRef"
                        btnName="Save"
                        :tabId="tabId" :savePDIData="saveCheckList">
                        </uploadFileButton>
                    </v-col>
                    <v-col cols="3" md="1" sm="3">
                        <uploadFileButton :indexRef="indexRef" btnColor="error"
                        btnName="Fail"
                        :tabId="tabId" :savePDIData="saveCheckList">
                        </uploadFileButton>
                    </v-col>
                </v-row>
    </v-col>
</template>

<script>
import uploadFileButton from './UploadButton.vue';

export default {
  name: 'visual-check',
  components: {
    uploadFileButton,
  },
  props: {
    PDICheckListMaster: {
      type: Array,
    },
    testResultMessage: String,
    testResult: {
      type: Object,
    },
    isDetailed: {
      type: Boolean,
      default: true,
    },
    indexRef: {
      type: String,
      default: '',
    },
    saveCheckList: {
      type: Function,
    },
    tabId: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      select: null,
      rowItems: [{
        checkPoint: 'Lid Inspection',
        specifications: [
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
          'Lorem ipsum dolor sit amet',
        ],
        img: [
          'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSedXxYyNAjd_KJuA18V3oGlVZhQMl5fC5hUg&usqp=CAU',
          'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpb65-qkfkpXRyeUNOizycEHkijNagAUvanw&usqp=CAU',
        ],
        checkPointMethod: 'Visual',
        status: true,
      }, {
        checkPoint: 'Tray Inspection',
        specifications: [
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
          'Lorem ipsum dolor sit amet',
          'Lorem ipsum dolor sit amet Lorem',
        ],
        img: [
          'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSedXxYyNAjd_KJuA18V3oGlVZhQMl5fC5hUg&usqp=CAU',
        ],
        checkPointMethod: 'Visual',
        status: false,
      }],
    };
  },
  methods: {
  },
};
</script>
