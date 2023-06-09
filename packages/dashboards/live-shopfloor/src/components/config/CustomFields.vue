<template>
    <div>
      <div v-if="allFields && allFields.length">
        CUSTOM FIELDS
      </div>
      <v-checkbox
        v-for="(fields, index) in allFields"
        v-model="selected"
        :key="index"
        :label="fields.label"
        :value="fields.value"
      />
    </div>
  </template>
<script>

import { mapState, mapMutations } from 'vuex';

export default {
  name: 'CustomFields',
  data() {
    return {
    };
  },
  computed: {
    ...mapState('shopfloor', ['allFields', 'selectedFields']),
    queries() {
      console.log('this.$route.query', this.$route.query);
      return this.$route.query;
    },
    selected: {
      get() {
        return this.selectedFields;
      },
      set(fields) {
        this.setFields(fields);
      },
    },
  },
  watch: {
    queries() {
      this.setFromQuery();
    },
  },
  mounted() {
    this.setFromQuery();
  },
  methods: {
    ...mapMutations('shopfloor', ['setSelectedFields']),
    ...mapMutations('helper', ['setAlert']),
    ...mapMutations('webApp', ['setSelectFields']),
    setFields(fields) {
      localStorage.setItem('selectedFields', fields);
      if (fields.includes('operatorname') && fields.length - 1 <= 5) {
        this.setSelectedFields(fields);
        this.setSelectFields(fields);
      } else if (fields.length - 1 <= 4) {
        this.setSelectedFields(fields);
        this.setSelectFields(fields);
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Select only four fields',
        });
        fields.splice(-1);
        this.setSelectedFields(fields);
        this.setSelectFields(fields);
      }
    },
    setFromQuery() {
      try {
        const { config } = this.queries;
        const data = config && JSON.parse(config);
        if (data && data.fields && data.fields.length) {
          const fieldsFromUrl = data.fields;
          this.setSelectedFields(fieldsFromUrl);
          this.setSelectFields(fieldsFromUrl);
        } else if (this.selectedFields && this.selectedFields.length) {
          const fieldsFromUrl = this.selectedFields;
          this.setSelectedFields(fieldsFromUrl);
        } else {
          const autoSelectedFields = ['availability', 'performance', 'quality'];
          this.setSelectedFields(autoSelectedFields);
          this.setSelectFields(autoSelectedFields);
          localStorage.setItem('selectedFields', autoSelectedFields);
        }
      } catch (error) {
        console.error(error);
      }
    },
  },
};
</script>
