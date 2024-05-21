<template>
  <v-select
    multiple
    return-object
    item-text="name"
    v-model="status"
    :items="statusList"
    label="STATUS"
  >
    <template #selection="{ item, attrs, selected }">
      <v-chip
        :key="JSON.stringify(item)"
        v-bind="attrs"
        small
        :input-value="selected"
        :color="color(item.value).color"
      >
        {{ item.name }}
      </v-chip>
    </template>
  </v-select>
</template>

<script>
import {
  mapMutations,
  mapGetters,
} from 'vuex';

const FIELD_NAME = 'planstatus';

export default {
  name: 'StatusFilter',
  data() {
    return {
      status: [],
      statusList: [{
        name: 'Not Started',
        value: 'notStarted',
      }, {
        name: 'In Progress',
        value: 'inProgress',
      }, {
        name: 'Completed',
        value: 'completed',
      }],
    };
  },
  created() {
    if (this.filter) {
      const value = this.statusList.filter((s) => this.filter.value.includes(s.value));
      if (value) {
        this.status = [...value];
      }
    } else {
      this.status = [...this.statusList];
    }
  },
  computed: {
    ...mapGetters('productionstore', ['filters']),
    filter() {
      return this.filters && this.filters[FIELD_NAME];
    },
  },
  methods: {
    ...mapMutations('productionstore', ['setFilter']),
    color(status) {
      console.log('status', status);
      let result = { text: 'notStarted', color: 'info' };
      if (status === 'completed') {
        result = { text: 'completed', color: 'success' };
      } else if (status === 'inProgress') {
        result = { text: 'inProgress', color: 'primary' };
      }
      return result;
    },
  },
  watch: {
    status: {
      deep: true,
      handler(val) {
        if (this.status) {
          this.setFilter({
            field: FIELD_NAME,
            value: {
              value: val.map((s) => s.value),
              operation: 'includes',
            },
          });
        }
      },
    },
  },
};
</script>
