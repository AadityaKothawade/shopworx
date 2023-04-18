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
                            <v-col cols="4"
                            class="mb-0 mt-0 pt-0">{{ $t('issueDescription') }}</v-col>
                            <v-col cols="4" class="mb-0 mt-0 pt-0">{{ $t('action') }}</v-col>
                            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('openClosed') }}</v-col>
                        </v-row>
                        <v-divider></v-divider>
                        <v-row class="mb-0 mt-2 pb-0 pt-0" v-for="(item, index) in rowCount"
                        :key="index">
                        <v-col>
                            <v-row>
                            <v-col cols="1" class="mb-0 mt-0 pb-0 pt-0">
                                <strong>{{ index+1 }}</strong>
                            </v-col>
                            <v-col cols="4" class="mb-0 mt-0 pb-0 pt-0">
                              <v-textarea outlined></v-textarea>
                            </v-col>
                            <v-col cols="4" class="mb-0 mt-0 pb-0 pt-0">
                              <v-textarea outlined></v-textarea>
                            </v-col>
                            <v-col cols="3" class="mb-0 mt-0 pt-0">
                              <v-switch v-model="item.status" inset></v-switch>
                            </v-col>
                            </v-row>
                            <v-divider></v-divider>
                        </v-col>
                        </v-row>
                        <v-icon x-large @click="addRow">mdi-plus</v-icon>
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
                        :tabId="tabId" :handleFileImport="handleFileImport">
                        </uploadFileButton>
                    </v-col>
                    <v-col cols="3" md="1" sm="3">
                        <uploadFileButton :indexRef="indexRef" btnColor="error"
                        btnName="Fail"
                        :tabId="tabId" :handleFileImport="handleFileImport">
                        </uploadFileButton>
                    </v-col>
                </v-row>
    </v-col>
</template>

<script>
import uploadFileButton from './UploadButton.vue';

export default {
  name: 'ng-tracker',
  components: {
    uploadFileButton,
  },
  props: {
    canmasters: {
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
    handleFileImport: {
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
      rowCount: 1,
      rowItems: [{
        processName: 'Lid Inspection',
        description: [
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
          'Lorem ipsum dolor sit amet',
        ],
        img: [
          'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSedXxYyNAjd_KJuA18V3oGlVZhQMl5fC5hUg&usqp=CAU',
          'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpb65-qkfkpXRyeUNOizycEHkijNagAUvanw&usqp=CAU',
        ],
      }, {
        processName: 'Tray Inspection',
        description: [
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
          'Lorem ipsum dolor sit amet',
          'Lorem ipsum dolor sit amet Lorem',
        ],
        img: [
          'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSedXxYyNAjd_KJuA18V3oGlVZhQMl5fC5hUg&usqp=CAU',
        ],
      }],
    };
  },
  methods: {
    addRow() {
      this.rowCount += 1;
    },
  },
};
</script>
