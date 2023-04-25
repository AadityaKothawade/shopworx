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
                            <v-col cols="2" class="mb-0 mt-0 pt-0">{{ $t('processName') }}</v-col>
                            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('details') }}</v-col>
                            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('visualCheck') }}</v-col>
                            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('remarks') }}</v-col>
                        </v-row>
                        <v-divider></v-divider>
                        <v-row class="mb-0 mt-2 pb-0 pt-0"
                        v-for="(item, index) in PDIVisualCheckMaster"
                        :key="index">
                        <v-col>
                            <v-row>
                            <v-col cols="1" class="mb-0 mt-0 pb-0 pt-0">
                                <strong>{{ index+1 }}</strong>
                            </v-col>
                            <v-col cols="2" class="mb-0 mt-0 pb-0 pt-0">
                                <strong>{{ item.parameter }}</strong>
                            </v-col>
                            <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                                <strong
                                v-for="(description, indexDesc) in item.parameterdetails.split('|')"
                                :key="index+'description'+indexDesc">{{ description}}</strong>
                            </v-col>
                            <v-col cols="3" class="mb-0 mt-0 pt-0">
                                <v-row>
                                    <v-col cols="5"
                                    v-for="src in item.visualcheckimage.split('|')" :key="src">
                                    <v-img
                                    :height="100"
                                    class="product_image"
                                    :src='src'></v-img>
                                    </v-col>
                                </v-row>
                            </v-col>
                            <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                              <v-switch class="mb-0 mt-0 pb-0 pt-0"
                              v-if="item.inputtype === 'Radio'"
                              v-model="item.remark" inset></v-switch>
                              <v-textarea class="v-text-width mr-3"
                              v-if="item.inputtype === 'Text'" v-model="item.remark"
                              outlined dense>
                              </v-textarea>
                            </v-col>
                            </v-row>
                            <v-row>
                              <v-divider></v-divider>
                            </v-row>
                        </v-col>
                        </v-row>
                    </v-col>
                </v-row>
            </v-card-text>
        </v-card>
        <v-row class="mt-2">
                        <v-col cols="3" md="1" sm="3">
                          <v-btn class="text-none" color="secondary" :disabled="!barcode"
                            @click="saveVisualCheck(true)">
                            Save
                          </v-btn>
                        </v-col>
                        <v-col cols="3" md="1" sm="3">
                            <v-btn class="text-none" color="error" :disabled="!barcode"
                              @click="saveVisualCheck(false)">
                              Fail
                          </v-btn>
                        </v-col>
                    </v-row>
      </v-col>
</template>

<script>

export default {
  name: 'visual-check',
  props: {
    indexRef: {
      type: String,
      default: '',
    },
    saveVisualCheck: {
      type: Function,
    },
    PDIVisualCheckMaster: {
      type: Array,
    },
    barcode: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      select: null,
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
  },
};
</script>
