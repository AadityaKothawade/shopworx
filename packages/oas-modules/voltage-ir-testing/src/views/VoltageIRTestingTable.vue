<template>
    <div class="mt-10">
        <v-row>
            <strong>{{ selectedModule.modulename }}</strong>
        </v-row>
        <v-row class="ma-0 pt-1">
            <v-col cols="12" md="6" sm="12" v-for= "index in numberOfCol" :key="index">
                <v-row>
                    <v-col cols="2" md="3" sm="2"
                    style="text-align: center;"><strong>{{$t('checkPoint')}}</strong></v-col>
                    <v-col cols="5" md="4" sm="5"><strong>{{$t('voltage')}}</strong></v-col>
                    <v-col cols="5" md="4" sm="5"><strong>{{$t('ir')}}</strong></v-col>
                </v-row>
            </v-col>
        </v-row>
        <v-row class="pa-0 ma-0">
            <v-col cols="12" md="6" sm="12"
            class="pt-0 pb-0 mt-0 mb-0" v-for="index in rowNo" :key="index">
                <v-row class="pt-0 pb-0 mt-0 mb-0">
                    <v-col cols="2" md="3" sm="2"
                    style="text-align: center;"
                    class="pt-0 pb-0 mt-0 mb-0">
                      <strong>{{ String(index).padStart(3, '0') }}</strong>
                    </v-col>
                    <v-col cols="5" md="4" sm="5"
                    :class="[cellData[index-1] !== undefined
                    && cellData[index-1].status === 'OK'
                    ? 'pt-0 pb-0 mt-0 mb-0 text-green'
                    : 'pt-0 pb-0 mt-0 mb-0 text-red']"><strong>
                      <v-text-field v-if="cellData[index-1]"
                      outlined dense height="20"
                      @click="onValueChange(index-1)"
                      :value="cellData[index-1].voltage"
                      :disabled="cellData[index-1] !== undefined
                      && cellData[index-1].status === 'OK'"></v-text-field>
                      <v-text-field v-else outlined dense height="20" disabled></v-text-field>
                      </strong></v-col>
                    <v-col cols="5" md="4" sm="5"
                    :class="[cellData[index-1] !== undefined
                    && cellData[index-1].status === 'OK'
                    ? 'pt-0 pb-0 mt-0 mb-0 text-green'
                    : 'pt-0 pb-0 mt-0 mb-0 text-red']">
                    <strong>
                      <v-text-field v-if="cellData[index-1]"
                      outlined dense height="20"
                      :value="cellData[index-1].resistance" disabled></v-text-field>
                      <v-text-field v-else outlined dense height="20" disabled></v-text-field>
                    </strong>
                    </v-col>
                </v-row>
            </v-col>
        </v-row>
      </div>
</template>

<script>
export default {
  name: 'voltage-ir-testing-table',
  props: {
    selectedModule: Object,
    cellData: Array,
    rowNo: Number,
    onValueChange: Function,
  },
  data() {
    return {
      numberOfCol: 2,
      window: {
        width: 0,
      },
    };
  },
  created() {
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
        this.numberOfCol = 1;
      } else {
        this.numberOfCol = 2;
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
