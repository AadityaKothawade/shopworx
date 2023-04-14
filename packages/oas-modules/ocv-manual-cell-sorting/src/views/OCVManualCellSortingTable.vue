<template>
  <div>
      <v-row class="pa-1 ma-0">
          <v-col cols="12" md="6" sm="12" v-for="index in numberOfCols" :key="index">
              <v-row class="pt-0 pb-0 mt-0 mb-0">
                  <v-col cols="2" md="2" sm="2" style="text-align: center;"
                  class="pt-0 pb-0 mt-0 mb-0">
                    <strong>{{$t('cellNumber')}}</strong>
                  </v-col>
                  <v-col cols="4" md="5" sm="4" class="pt-0 pb-0 mt-0 mb-0">
                    <strong>{{$t('barcode')}}</strong>
                  </v-col>
                  <v-col cols="2" md="2" sm="2" class="pt-0 pb-0 mt-0 mb-0">
                    <strong>{{$t('voltage')}}</strong>
                  </v-col>
                  <v-col cols="2" md="2" sm="2" class="pt-0 pb-0 mt-0 mb-0">
                    <strong>{{$t('resistance')}}</strong>
                  </v-col>
                  <v-col cols="2" md="1" sm="2" class="pt-0 pb-0 mt-0 mb-0">
                    <strong>{{$t('gear')}}</strong>
                  </v-col>
              </v-row>
          </v-col>
      </v-row>
      <v-row class="pa-0 ma-0">
          <v-col cols="12" md="6" sm="12" class="pt-0 pb-0 mt-0 mb-0"
          v-for="item in cellSortingList" v-bind:key="item.index">
              <v-row class="pt-0 pb-0 mt-0 mb-0">
                  <v-col cols="2" md="2" sm="2"  style="text-align: center;"
                  class="pt-0 pb-0 mt-0 mb-0">
                    <strong>{{ String(item.index + 1).padStart(3, '0') }}</strong>
                  </v-col>
                  <v-col cols="4" md="5" sm="4" class="pt-0 pb-0 mt-0 mb-0"><strong>
                      <v-text-field outlined dense height="20"
                      :value="item.cellbarcode"
                      ref="textFields"
                      :class="[item.isDuplicate
                    ? 'text-red'
                    : 'text-green']"
                      @change="focusNextField($event, item.index)">
                      </v-text-field></strong></v-col>
                  <v-col cols="2" md="2" sm="2"
                  :class="[item.isValidVoltage === true ? 'pt-0 pb-0 mt-0 mb-0 text-green'
                  : 'pt-0 pb-0 mt-0 mb-0 text-red']"><strong>
                      <v-text-field outlined dense height="20" :disabled=true
                      :value="item.voltage">
                      </v-text-field></strong>
                  </v-col>
                  <v-col cols="2" md="2" sm="2"
                  :class="[item.isValidVoltage === true ? 'pt-0 pb-0 mt-0 mb-0 text-green'
                  : 'pt-0 pb-0 mt-0 mb-0 text-red']"><strong>
                      <v-text-field outlined dense height="20" :disabled=true
                      :value="item.resistance">
                      </v-text-field></strong>
                  </v-col>
                  <v-col cols="2" md="1" sm="2"
                  :class="[item.isValidVoltage === true ? 'pt-0 pb-0 mt-0 mb-0 text-green'
                  : 'pt-0 pb-0 mt-0 mb-0 text-red']"><strong>
                      <v-text-field outlined dense height="20" :disabled=true
                      :value="item.gear">
                      </v-text-field></strong>
                  </v-col>
              </v-row>
          </v-col>
      </v-row>
    </div>
</template>

<script>

export default {
  name: 'ocv-manual-cell-sorting-table',
  props: {
    onValueChange: Function,
    cellSortingList: Array,
    currentIndex: Number,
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
    setTimeout(() => this.$refs.textFields[0].focus(), 1000);
    window.addEventListener('resize', this.handleResize);
    this.handleResize();
  },
  destroyed() {
    window.removeEventListener('resize', this.handleResize);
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
    hasDuplicates() {
      const tempMap = {};
      for (let i = 0; i < this.cellSortingList.length - 1; i += 1) {
        this.cellSortingList[i].isDuplicate = false;
        if (!tempMap[this.cellSortingList[i].cellbarcode]) {
          tempMap[this.cellSortingList[i].cellbarcode] = {};
        } else {
          this.cellSortingList[i].isDuplicate = true;
        }
      }
    },
    focusNextField(value, index) {
      this.onValueChange(value, index);
      if (this.cellSortingList.length - 1 !== index) {
        this.$refs.textFields[index + 1].focus();
      } else {
        this.$refs.textFields[index].blur();
      }
      this.hasDuplicates(index);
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
