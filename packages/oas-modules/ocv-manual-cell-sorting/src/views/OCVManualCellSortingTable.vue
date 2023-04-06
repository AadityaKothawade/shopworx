<template>
    <div class="col">
        <v-row class="pa-1 ma-1">
            <v-col cols="" v-for="index in 2" :key="index">
                <v-row>
                    <v-col cols="" v-if="index%2===0"></v-col>
                    <v-col cols=""><strong>{{$t('cellNumber')}}</strong></v-col>
                    <v-col cols="4"><strong>{{$t('barcode')}}</strong></v-col>
                    <v-col cols=""><strong>{{$t('voltage')}}</strong></v-col>
                    <v-col cols=""><strong>{{$t('resistance')}}</strong></v-col>
                    <v-col cols="" v-if="index%2!==0"></v-col>
                </v-row>
            </v-col>
        </v-row>
        <v-row class="pa-0 ma-0">
            <v-col cols="6" class="pt-0 pb-0 mt-0 mb-0"
            v-for="item in cellSortingList" v-bind:key="item.index">
                <v-row class="pt-0 pb-0 mt-0 mb-0">
                    <v-col cols="" v-if="item.index%2!==0"></v-col>
                    <v-col cols="" class="pt-0 pb-0 mt-0 mb-0">
                      <strong>{{ String(item.index + 1).padStart(3, '0') }}</strong>
                   </v-col>
                    <v-col cols="4" class="pt-0 pb-0 mt-0 mb-0"><strong>
                        <v-text-field outlined dense height="20"
                        :value="item.cellbarcode"
                        ref="textFields"
                        @change="onValueChange($event, item.index)"
                        @keydown.enter.prevent="focusNextField(item.index)">
                        </v-text-field></strong></v-col>
                    <v-col cols="" v-if="item.isValidVoltage"
                    class="pt-0 pb-0 mt-0 mb-0 text-green"><strong>
                        <v-text-field outlined dense height="20" :disabled=true
                        :value="item.voltage">
                        </v-text-field></strong>
                    </v-col>
                    <v-col cols="" v-else class="pt-0 pb-0 mt-0 mb-0 text-red"><strong>
                        <v-text-field outlined dense height="20"
                        :value='item.voltage'
                        :disabled=true>
                        </v-text-field>
                      </strong>
                    </v-col>
                    <v-col cols="" v-if="item.isValidResistance"
                    class="pt-0 pb-0 mt-0 mb-0 text-green"><strong>
                        <v-text-field outlined dense height="20" :disabled=true
                        :value="item.resistance">
                        </v-text-field></strong>
                    </v-col>
                    <v-col cols="" v-else class="pt-0 pb-0 mt-0 mb-0 text-red"><strong>
                        <v-text-field outlined dense height="20"
                        :value='item.resistance'
                        :disabled=true>
                        </v-text-field>
                      </strong>
                    </v-col>
                    <v-col cols="" v-if="item.index%2===0"></v-col>
                </v-row>
            </v-col>
        </v-row>
      </div>
</template>

<script>
export default {
  name: 'ocv-manual-cell-sorting-table',
  props: {
    selectedModule: Object,
    rowNo: Number,
    onValueChange: Function,
    cellSortingList: Array,
  },
  data() {
    return {
      select: null,
    };
  },
  methods: {
    focusNextField(currentIndex) {
      const nextIndex = currentIndex + 1;
      if (nextIndex < this.cellSortingList.length) {
        this.$refs.textFields[nextIndex].focus();
      }
    },
  },
};
</script>

<style>
.v-text-field .v-input__control .v-input__slot {
  min-height: 0 !important;
  padding: 0 8px !important;
  margin-bottom: 0px !important;
  display: flex !important;
  align-items: center !important;
  font-size: 13px;
}

.v-text-field .v-input__control .v-input__slot .v-input__append-inner {
  margin-top: 5px !important;
}

.v-text-field .v-input__control .v-input__slot label {
  margin-top: -10px !important;
}

.v-text-field .v-input__control .v-input__slot label.v-label--active {
  margin: 0 0 0 5px !important;
}

.v-text-field__details {
  margin: 1px !important;
}

.text-red input {
  color: brown !important;
}

.text-green input {
  color: green !important;
}
</style>
