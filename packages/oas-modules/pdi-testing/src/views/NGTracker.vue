<template>
    <v-col cols="12">
        <v-card class="pb-1 pt-1 pr-1 pl-1 mt-2">
            <v-card-title>
                <strong>{{ indexRef }}</strong>
            </v-card-title>
            <v-divider></v-divider>
            <v-card-text class="font-weight-bold">
                <v-row>
                    <v-col cols="12" md="12" sm="12">
                        <v-row class="mb-0 mt-0 pb-0 pt-0">
                            <v-col cols="1" class="mb-0 mt-0 pt-0">{{ $t('srno') }}</v-col>
                            <v-col cols="4"
                            class="mb-0 mt-0 pt-0">{{ $t('issueDescription') }}</v-col>
                            <v-col cols="4" class="mb-0 mt-0 pt-0">{{ $t('action') }}</v-col>
                            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('openClosed') }}</v-col>
                        </v-row>
                        <v-divider></v-divider>
                        <v-row class="mb-0 mt-2 pb-0 pt-0" v-for="(item, index) in rowItems"
                        :key="index">
                        <v-col>
                            <v-row>
                            <v-col cols="1" class="mb-0 mt-0 pb-0 pt-0">
                                <strong>{{ index+1 }}</strong>
                            </v-col>
                            <v-col cols="4" class="mb-0 mt-0 pb-0 pt-0">
                              <v-textarea v-model="item.issueDescription" outlined></v-textarea>
                            </v-col>
                            <v-col cols="4" class="mb-0 mt-0 pb-0 pt-0">
                              <v-textarea v-model="item.action" outlined></v-textarea>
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
            </v-card-text>
        </v-card>
        <v-row class="mt-2">
          <v-col cols="3" md="1" sm="3">
            <v-btn class="text-none" color="secondary" :disabled="!barcode"
              @click="handleButtonClick()">
              {{ $t(`save`) }}
            </v-btn>
          </v-col>
        </v-row>
    </v-col>
</template>

<script>

export default {
  name: 'ng-tracker',
  components: {
  },
  props: {
    saveNGTracking: {
      type: Function,
    },
    barcode: {
      type: String,
      default: '',
    },
    indexRef: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      select: null,
      rowItems: [{
        issueDescription: '',
        action: '',
        status: false,
      }],
    };
  },
  methods: {
    addRow() {
      this.rowItems.push({
        issueDescription: '',
        action: '',
        status: false,
      });
    },
    async handleButtonClick() {
      const apiStatus = await this.saveNGTracking(this.rowItems);
      if (apiStatus) {
        this.rowItems = [{
          issueDescription: '',
          action: '',
          status: false,
        }];
      }
    },
  },
};
</script>
