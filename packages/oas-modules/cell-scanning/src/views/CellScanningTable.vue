<template>
    <v-col>
        <v-row>
            <strong>{{ selectedModule.modulename }}</strong>
        </v-row>
        <v-row class="ma-0 pt-1">
            <v-col cols="12" md="6" sm="12" v-for="index in numberOfCols" :key="`h-${index}`">
                <v-row>
                    <v-col cols="3" md="3" sm="3"
                    style="text-align: center;"><strong>{{$t('cellNumber')}}</strong></v-col>
                    <v-col cols="6" md="6" sm="6"><strong>{{$t('barcode')}}</strong></v-col>
                    <v-col cols="2" md="2" sm="2"><strong>{{$t('gear')}}</strong></v-col>
                    <v-col cols="1" md="1" sm="1"></v-col>
                </v-row>
            </v-col>
        </v-row>
        <v-row class="pa-0 ma-0">
            <v-col cols="12" md="6" sm="12"
            class="pt-0 pb-0 mt-0 mb-0"
            v-for="item in cellScaningList" v-bind:key="item.index">
                <v-row class="pt-0 pb-0 mt-0 mb-0">
                    <v-col cols="3" md="3" sm="3" style="text-align: center;"
                    class="pt-0 pb-0 mt-0 mb-0">
                      <strong>{{ String(item.index + 1).padStart(3, '0') }}</strong>
                   </v-col>
                    <v-col cols="6" md="6" sm="6" class="pt-0 pb-0 mt-0 mb-0"
                    :class="`${item.colorCode}`"
                    ><strong>
                        <v-text-field outlined dense height="20"
                        :value="item.cellBarcode"
                        ref="textFields"
                        @change="focusNextField($event, item.index)">
                        </v-text-field></strong>
                    </v-col>
                    <v-col cols="2" md="2" sm="2"
                    :class="`${item.colorCode}`" class="pt-0 pb-0 mt-0 mb-0"><strong>
                        <v-text-field outlined dense height="20" :disabled=true
                        :value="item.gear"
                        :id="item.gearId">
                        </v-text-field></strong>
                    </v-col>
                    <v-col cols="1" md="1" sm="1" class="pa-0">
                      <v-icon size="20"
                      @click="clearField(item.index,item.cellBarcode, item.colorCode)">
                      mdi-delete
                      </v-icon>
                    </v-col>
                </v-row>
            </v-col>
        </v-row>
      </v-col>
</template>

<script>
export default {
  name: 'cell-scanning-table',
  props: {
    selectedModule: Object,
    onValueChange: Function,
    cellScaningList: Array,
  },
  data() {
    return {
      numberOfCols: 2,
      window: {
        width: 0,
      },
    };
  },
  created() {
    setTimeout(() => this.$refs.textFields[0].focus(), 500);
    window.addEventListener('resize', this.handleResize);
    this.handleResize();
  },
  destroyed() {
    window.removeEventListener('resize', this.handleResize);
  },
  watch: {
    selectedModule(newValue, oldValue) {
      if (newValue !== oldValue) {
        this.$refs.textFields[0].focus();
      }
    },
  },
  methods: {
    handleResize() {
      this.window.width = window.innerWidth;
      if (this.window.width < 960) {
        this.numberOfCols = 1;
      } else {
        this.numberOfCols = 2;
      }
    },
    async focusNextField(value, currentIndex) {
      await this.onValueChange(value, currentIndex);
      const nextIndex = currentIndex + 1;
      if (nextIndex < this.cellScaningList.length) {
        this.$refs.textFields[nextIndex].focus();
      } else {
        setTimeout(() => this.$refs.textFields[0].focus(), 100);
      }
    },
    clearField(index, barcode, className) {
      if (barcode !== '') {
        this.onValueChange('', index, barcode, className);
        this.$refs.textFields[index].focus();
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

.text-non-ocv input {
  color: aqua !important;
}

.text-non-gear input {
  color: blue !important;
}

.text-gear-not-ok input {
  color: burlywood !important;
}

.text-result-not-ok input {
  color: yellowgreen !important;
}

.text-batch-not-valid input {
  color: blueviolet !important;
}

.gear-not-in-ocv input {
  color: #FF0000 !important;
}

.judgementresult-not-ok input {
  color: #FFA500 !important;
}

.duplicate-cell input {
  color: #800000 !important;
}

.not-match-with-first-cell input {
  color: blueviolet !important;
}

.multiple-batches input {
  color: #FFFF00 !important;
}

.multiple-shop input {
  color: #4800ff !important;
}

.multiple-yearmonth input {
  color: #504767 !important;
}

.ok-cell input {
  color: green !important;
}

</style>
