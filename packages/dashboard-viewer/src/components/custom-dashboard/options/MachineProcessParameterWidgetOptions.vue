<template>
  <div>
    <v-row>
      <v-col>
        <v-select
          return-object
          item-text="description"
          :items="detaultElements"
          item-value="name"
          @change="getTags"
          label="Select substation"
          v-model="config.substation"
          :loading="loading"
          :disabled="loading"
          :rules="[() => !!config.substation || 'Substation field is required']"
        ></v-select>
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <v-select
          return-object
          item-text="description"
          :items="tags"
          item-value="name"
          @change="sendData"
          label="Select parameter"
          v-model="config.tag"
          :loading="loading"
          :disabled="loading"
          :rules="[() => !!config.tag || 'Parameter field is required']"
        ></v-select>
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <v-select
          return-object
          item-text="name"
          :items="chartType"
          item-value="value"
          @change="sendData"
          label="Select chart type"
          v-model="config.chart_type"
          :rules="[() => !!config.chart_type || 'Chart type field is required']"
        ></v-select>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex';

export default {
  name: 'machine-process-parameter-widget-options',
  props: ['data'],
  data() {
    return {
      loading: false,
      tags: [],
      chartType: [{
        name: 'Line',
        value: 'line',
      }, {
        name: 'Gauge',
        value: 'gauge',
      }],
      config: {
        substation: {},
        tag: {},
        chart_type: {},
        pagesize: 100,
      },
    };
  },

  computed: {
    ...mapState('dashboard', ['elements']),

    detaultElements() {
      return this.elements
        .map((e) => ({
          name: e.element.elementName,
          description: e.element.elementDescription,
        }))
        .sort();
    },
  },

  async created() {
    this.loading = true;
    await this.getElements();
    this.loading = false;
  },

  mounted() {
    if (this.data) {
      this.config = { ...this.data };
      if (this.config.substation) {
        this.getTags(this.config.substation);
      }
      if (!this.config.pagesize) {
        this.config.pagesize = 100;
      }
    } else {
      this.config = {
        substation: {},
        tag: {},
        chart_type: {},
        pagesize: 100,
      };
    }
    this.$emit('resetValidation');
  },

  methods: {
    ...mapActions('dashboard', ['getElements', 'getParameter']),
    getTags(val) {
      const tagTypes = ['Int', 'Float', 'Double', 'Long'];
      const element = val.name;
      const elem = this.elements.find((e) => e.element.elementName === element);
      if (elem) {
        this.tags = elem.tags
          .filter((t) => tagTypes.includes(t.emgTagType))
          .sort((a, b) => a.tagOrder - b.tagOrder)
          .map((t) => ({
            name: t.tagName,
            description: t.tagDescription,
          }));
      }
      this.$emit('getData', this.config);
    },
    sendData() {
      this.$emit('getData', this.config);
    },
  },
};
</script>
