<template>
  <v-dialog
  v-model="dialog"
  width="500">
    <template v-slot:activator="{ on, attrs }">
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
                            <v-col cols="2" class="mb-0 mt-0 pt-0">{{ $t('checkPoint') }}</v-col>
                            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('specification') }}</v-col>
                            <v-col cols="2"
                            class="mb-0 mt-0 pt-0">{{ $t('checkPointMethod') }}</v-col>
                            <v-col cols="1" class="mb-0 mt-0 pt-0">{{ $t('okng') }}</v-col>
                            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('ngreason') }}</v-col>
                        </v-row>
                        <v-divider></v-divider>
                        <v-row class="mb-0 mt-2 pb-0 pt-0"
                        v-for="(item, index) in packAssemblyRowItems"
                        :key="index">
                        <v-col cols="12">
                            <v-row>
                            <v-col cols="1" class="mb-0 mt-0 pb-0 pt-0">
                                <strong>{{ index+1 }}</strong>
                            </v-col>
                            <v-col cols="2" class="mb-0 mt-0 pb-0 pt-0">
                                <strong>{{ item.parameter }}</strong>
                            </v-col>
                            <v-col cols="3" class="mb-0 mt-1 pb-0 pt-0">
                              <v-row
                                v-for="(specification, indexDesc) in item.specification.split('|')"
                                :key="index+'specification'+indexDesc">
                                <v-col cols="12" class="pb-0 pt-0 mb-0 mt-0">
                                <strong>{{ specification }}</strong>
                                <br>
                                </v-col>
                              </v-row>
                            </v-col>
                            <v-col cols="2" class="mb-0 mt-0 pb-0 pt-0">
                              <strong>{{ item.standards }}</strong>
                            </v-col>
                            <v-col cols="1" class="mb-0 mt-0 pb-0 pt-0">
                              <v-switch class=""
                              v-if="item.inputtype === 'Radio'"
                              v-model="item.status" inset></v-switch>
                              <v-text-field class="v-text-width mr-3"
                              v-if="item.inputtype === 'Text'" v-model="item.status"
                              outlined dense>
                              </v-text-field>
                            </v-col>
                            <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                              <v-autocomplete
                                clearable
                                :label="$t('Ng Reason')"
                                :items="filteredDefectList(item.parameter)"
                                v-model="item.defect"
                                item-text="defectname"
                                item-value="defectcode"
                                return-object
                                :loading="defectLoading"
                                :rules="rules.concern"
                                :multiple="true"
                                :watch="getDefectWatcher(item)"
                                outlined
                              >
                                <template v-slot:item="{ item }">
                                  <v-list-item-content>
                                    <v-list-item-title v-text="item.defectcode"></v-list-item-title>
                                  </v-list-item-content>
                                </template>
                              </v-autocomplete>
                              <v-text-field v-if="item.defect &&
                                item.defect.some(def => def.defectname === 'Others')"
                                label="Enter Remarks here"
                                outlined
                                v-model="item.other"></v-text-field>
                            </v-col>
                            <v-col cols="13" class="mt-1 mb-1">
                              <v-divider></v-divider>
                            </v-col>
                            </v-row>
                        </v-col>
                      </v-row>
                    </v-col>
                </v-row>
            </v-card-text>
        </v-card>
        <v-row class="mt-2 ml-2 mb-0">
          <v-btn class="text-none" color="secondary" :disabled="!barcode"
            @click="$emit('saveData')">{{ $t('save') }}</v-btn>
          <v-btn class="text-none ml-4" color="secondary" :disabled="!barcode"
            v-bind="attrs"
            v-on="on">{{ $t('submit') }}</v-btn>
        </v-row>
      </v-col>
    </template>
    <v-card>
      <v-card-title class="text-h5 lighten-2">
        {{ $t('alert') }}
      </v-card-title>
      <v-card-text>
        {{ $t('checkListAlertMessage') }}
      </v-card-text>
      <v-divider></v-divider>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="secondary"
          class="text-none"
          @click="onPositiveResponse">
          {{ $t('yes') }}
        </v-btn>
        <v-btn
          color="secondary"
          class="text-none"
          @click="onNegativeResponse">
          {{ $t('no') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: 'check-list',
  props: {
    packAssemblyRowItems: {
      type: Array,
    },
    defectItems: {
      type: Array,
      default: () => [],
    },
    defectLoading: {
      type: Boolean,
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
      dialog: false,
      defect: '',
      rules: {
        concern: [(v) => !!v || 'Concern is required'],
      },
    };
  },
  computed: {
    filteredDefectList() {
      return (parameter) => this.defectItems.filter((item) => item.parametername === parameter);
    },
  },
  watch: {
    'item.defect': {
      handler(newVal, oldVal) {
        console.log('inside handle ', newVal);
        // Check if anything new is added by comparing the old and new values
        // eslint-disable-next-line
        const newlyAddedItems = newVal.filter((newItem) => !oldVal.some((oldItem) => oldItem.defectcode === newItem.defectcode));
        // if (newlyAddedItems.length > 0) {
        //   // Save the newly added items, you can call a method to handle the saving
        //   this.saveNewlyAddedItems(newlyAddedItems);
        // }
        console.log('newlyAddedItems ', newlyAddedItems);
      },
      deep: true,
    },
    getDefectWatcher11(item) {
      console.log('item ', item);
      return {
        handler(newVal, oldVal) {
          console.log('item ', item);
          console.log('newVal ', newVal);
          console.log('oldVal ', oldVal);
          // eslint-disable-next-line
          const newlyAddedItems = newVal.filter((newItem) => !oldVal.some((oldItem) => oldItem.defectcode === newItem.defectcode));
          // Check for changes in item.defect for the specific item
          // and save newly added items if any.
          // You can use the approach from the previous answer.
          console.log('newlyAddedItems ', newlyAddedItems);
        },
        deep: true,
      };
    },
  },
  methods: {
    getDefectWatcher(item) {
      console.log('item ', item);
      return {
        handler(newVal, oldVal) {
          console.log('item ', item);
          console.log('newVal ', newVal);
          console.log('oldVal ', oldVal);
          // Check for changes in item.defect for the specific item
          // eslint-disable-next-line
          const newlyAddedItems = newVal.filter((newItem) => !oldVal.some((oldItem) => oldItem.defectcode === newItem.defectcode));

          if (newlyAddedItems.length > 0) {
            // Save the newly added items for this specific item
            this.saveNewlyAddedItems(newlyAddedItems, item);
          }
        },
        deep: true,
      };
    },
    onPositiveResponse() {
      this.dialog = false;
      this.$emit('submitData');
    },
    onNegativeResponse() {
      this.dialog = false;
    },
  },
};
</script>
