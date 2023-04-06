<template>
    <div class="mt-10">
        <v-row>
            <strong>{{ selectedModule.modulename }}</strong>
        </v-row>
        <v-row>
            <v-col cols="6" v-for="index in 2" :key="index">
                <v-row>
                    <v-col cols="1" v-if="index%2===0"></v-col>
                    <v-col cols="2"><strong>{{$t('cellNumber')}}</strong></v-col>
                    <v-col cols="5"><strong>{{$t('barcode')}}</strong></v-col>
                    <v-col cols="4"><strong>{{$t('gear')}}</strong></v-col>
                    <v-col cols="1" v-if="index%2!==0"></v-col>
                </v-row>
            </v-col>
        </v-row>
        <v-row class="pa-0 ma-0">
            <v-col cols="6" class="pt-0 pb-0 mt-0 mb-0"
            v-for="item in cellScaningList" v-bind:key="item.index">
                <v-row class="pt-0 pb-0 mt-0 mb-0">
                    <v-col cols="1" v-if="item.index%2!==0"></v-col>
                    <v-col cols="2" class="pt-0 pb-0 mt-0 mb-0">
                      <strong>{{ String(item.index + 1).padStart(3, '0') }}</strong>
                   </v-col>
                    <v-col cols="5" class="pt-0 pb-0 mt-0 mb-0"><strong>
                        <v-text-field outlined dense height="20"
                        :value="item.cellBarcode"
                        ref="textFields"
                        @change="onValueChange($event, item.index)"
                        @keydown.enter.prevent="focusNextField(item.index)"
                        @keydown.tab.prevent="focusNextField(item.index)">
                        </v-text-field></strong></v-col>
                    <v-col cols="4" v-if="item.isValidGear"
                    class="pt-0 pb-0 mt-0 mb-0 text-green"><strong>
                        <v-text-field outlined dense height="20" :disabled=true
                        :value="item.gear"
                        :id="item.gearId">
                        </v-text-field></strong>
                    </v-col>
                    <v-col cols="4" v-else class="pt-0 pb-0 mt-0 mb-0 text-red"><strong>
                        <v-text-field outlined dense height="20"
                        :value='item.gear'
                        :disabled=true
                        :id="item.gearId">
                        </v-text-field>
                      </strong>
                    </v-col>
                    <v-col cols="1" v-if="item.index%2===0"></v-col>
                </v-row>
            </v-col>
        </v-row>
      </div>
</template>

<script>
export default {
  name: 'cell-scanning-table',
  props: {
    selectedModule: Object,
    rowNo: Number,
    onValueChange: Function,
    cellScaningList: Array,
  },
  data() {
    return {
      select: null,
    };
  },
  methods: {
    focusNextField(currentIndex) {
      const nextIndex = currentIndex + 1;
      if (nextIndex < this.cellScaningList.length) {
        this.$refs.textFields[nextIndex].focus();
      } else {
        setTimeout(() => this.$refs.textFields[0].focus(), 1000);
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
