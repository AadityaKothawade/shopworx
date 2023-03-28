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
  mounted() {
    this.setFromQuery();
  },
  methods: {
    ...mapMutations('shopfloor', ['setSelectedFields']),
    ...mapMutations('helper', ['setAlert']),
    setFields(fields) {
      localStorage.setItem('selectedFields', fields);
      if (fields.includes('operatorname') && fields.length - 1 <= 5) {
        const query = {
          ...this.queries,
          fields,
        };
        this.$router.replace({ query }).catch(() => {});
        this.setSelectedFields(fields);
      } else if (fields.length - 1 <= 4) {
        const query = {
          ...this.queries,
          fields,
        };
        this.$router.replace({ query }).catch(() => {});
        this.setSelectedFields(fields);
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Select only four fields',
        });
        fields.splice(-1);
        const query = {
          ...this.queries,
          fields,
        };
        this.$router.replace({ query }).catch(() => {});
        this.setSelectedFields(fields);
      }
    },
    setFromQuery() {
      if (this.queries.fields && this.queries.fields.length) {
        const fieldsFromUrl = this.queries.fields;
        this.setSelectedFields(fieldsFromUrl);
      } else if (this.selectedFields && this.selectedFields.length) {
        const fieldsFromUrl = this.selectedFields;
        this.setSelectedFields(fieldsFromUrl);
      } else if (localStorage.getItem('selectedFields') !== null || '') {
        const fieldsFromUrl = localStorage.getItem('selectedFields');
        this.setSelectedFields(fieldsFromUrl.split(','));
      } else {
        const autoSelectedFields = ['availability', 'performance', 'quality'];
        const query = {
          ...this.queries,
          ...autoSelectedFields,
        };
        this.$router.replace({ query }).catch(() => {});
        this.setSelectedFields(autoSelectedFields);
        localStorage.setItem('selectedFields', autoSelectedFields);
      }
    },
  },
};
</script>
