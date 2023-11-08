<template>
  <v-select
    dense
    outlined
    :label="$t('checklist.type')"
    v-model="type"
    :items="clType"
    prepend-inner-icon="mdi-crosshairs"
  ></v-select>
</template>

<script>
import {
  mapGetters,
  mapMutations,
  mapActions,
} from 'vuex';

const FIELD_NAME = 'checklistType';

export default {
  name: 'TypeSelection',
  computed: {
    ...mapGetters('webApp', ['filters']),
    ...mapGetters('checklist', ['checklistType']),
    clType() {
      let clType = [];
      if (this.checklistType && this.checklistType.length) {
        clType = [...this.checklistType];
      }
      return clType;
    },
    isTypeFilterInactive() {
      return !Object
        .keys(this.filters)
        .includes(FIELD_NAME);
    },
    type: {
      get() {
        const typeFilter = this.filters && this.filters[FIELD_NAME];
        if (typeFilter && this.checklistType.find((e) => e.checklisttype === typeFilter)) {
          return typeFilter.value;
        }
        return this.checklistType && this.checklistType.length && this.checklistType[0].value;
      },
      async set(type) {
        await this.setTypeFilter(type);
        await this.fetchSavedChecklist();
      },
    },
  },
  created() {
    if (this.checklistType && this.checklistType.length) {
      if (this.isTypeFilterInactive) {
        this.setTypeFilter(this.checklistType[0].value);
      }
    } else {
      this.fetchChecklist();
    }
  },
  methods: {
    ...mapMutations('webApp', ['setFilter']),
    ...mapActions('checklist', ['fetchChecklist', 'fetchSavedChecklist']),
    setTypeFilter(val) {
      this.setFilter({
        field: FIELD_NAME,
        value: {
          value: val,
          operation: 'eq',
        },
      });
    },
  },
  watch: {
    checklistType(val) {
      if (val && val.length) {
        if (this.isTypeFilterInactive) {
          this.setTypeFilter(val[0].value);
        }
      }
    },
    // type(val) {
    //   if (val) {
    //     debugger;
    //     this.setTypeFilter(val);
    //   }
    // },
  },
};
</script>
