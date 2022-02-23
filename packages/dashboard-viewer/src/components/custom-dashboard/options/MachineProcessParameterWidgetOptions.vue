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
      config: {
        substation: {},
        parameter: {},
        pagesize: 100,
        dataType: 'live',
      },
    };
  },

  computed: {
    ...mapGetters('dashboard', ['substationList', 'parameterList']),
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
    } else {
      this.config = {
        substation: {},
        parameter: {},
        pagesize: 100,
      };
    }
    this.$emit('resetValidation');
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
      this.$emit('getData', this.config);
    },
  },
};
</script>
