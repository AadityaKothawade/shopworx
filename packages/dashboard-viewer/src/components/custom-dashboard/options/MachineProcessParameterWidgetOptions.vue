<template>
  <div>
    <v-row>
      <v-col>
        <v-select
          return-object
          item-value="id"
          item-text="name"
          :loading="loading"
          :disabled="loading"
          :items="substationList"
          label="Select substation"
          @change="getParameterData"
          v-model="config.substation"
        ></v-select>
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <v-select
          return-object
          item-value="name"
          @change="sendData"
          :items="parameterList"
          item-text="description"
          label="Select parameter"
          v-model="config.parameter"
          :loading="loading"
          :disabled="loading"
        ></v-select>
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <v-select
          @change="sendData"
          :items="[{value: 'line', name: 'Line'}, {value: 'gauge', name: 'Gauge'}]"
          item-text="name"
          item-value="value"
          label="Chart type"
          v-model="config.chartType"
          :loading="loading"
          :disabled="loading"
        ></v-select>
      </v-col>
    </v-row>
    <v-row v-show="showDataType">
      <v-col>
        <v-radio-group
          v-model="config.dataType"
          @change="selectDataType"
          row
        >
          <v-radio
            label="Live data"
            value="live"
          ></v-radio>
          <v-radio
            label="Selected Date range"
            value="selected"
          ></v-radio>
        </v-radio-group>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { mapActions, mapGetters } from 'vuex';

export default {
  name: 'machine-process-parameter-widget-options',
  props: ['data'],
  data() {
    return {
      loading: false,
      showDataType: true,
      config: {
        substation: {},
        parameter: {},
        pagesize: 100,
        dataType: 'live',
        chartType: 'line',
      },
    };
  },

  computed: {
    ...mapGetters('dashboard', ['substationList', 'parameterList']),
    chartTypeD() {
      return this.config.chartType;
    },
  },

  async created() {
    this.loading = true;
    if (!this.substationList.length) {
      await this.getSubstation();
    }
    this.loading = false;
  },

  mounted() {
    if (this.data) {
      this.config = { ...this.data };
      if (this.config.substation) {
        this.loading = true;
        this.getParameter(this.config.substation.id);
        this.loading = false;
      }
      if (!this.config.pagesize) {
        this.config.pagesize = 100;
      }
      if (!this.config.chartType) {
        this.config.chartType = 'line';
      }
      if (!this.config.dataType) {
        this.config.dataType = 'live';
      }
    } else {
      this.config = {
        substation: {},
        parameter: {},
        pagesize: 100,
        chartType: 'line',
      };
    }
    this.$emit('resetValidation');
    this.sendData();
  },

  methods: {
    ...mapActions('dashboard', ['getSubstation', 'getParameter']),
    async getParameterData(val) {
      const query = `?query=substationid=="${val.id}"`;
      this.loading = true;
      await this.getParameter({ query });
      this.loading = false;
      this.$emit('getData', this.config);
    },
    selectDataType() {
      this.$emit('getData', this.config);
    },
    sendData() {
      this.showDataType = false;
      if (this.config.chartType === 'line') {
        this.showDataType = true;
      }
      this.$emit('getData', this.config);
    },
  },
};
</script>
