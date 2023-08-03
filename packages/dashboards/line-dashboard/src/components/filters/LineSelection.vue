<template>
  <v-select
    dense
    outlined
    item-value="value"
    item-text="name"
    :label="label"
    v-model="line"
    :items="lineList"
    multiple
  >
    <template v-slot:selection="{ item, index }">
      <span v-if="index === 0">
        <span>{{ item }}</span>
      </span>
      <span
        v-if="index === 1"
        class="text-caption"
      >
        (+{{ line.length - 1 }})
      </span>
    </template>
  </v-select>
</template>

<script>
import {
  mapGetters,
  mapState,
  mapMutations,
} from 'vuex';

export default {
  name: 'LineSelection',
  props: {
    value: {
      type: String,
    },
    label: {
      type: String,
    },
  },
  data() {
    return {
    };
  },
  computed: {
    ...mapGetters('lineDashboard', ['lineList']),
    ...mapState('lineDashboard', ['selectedLine']),
    line: {
      get() {
        return this.selectedLine;
      },
      set(line) {
        this.setSelectedLine(line);
      },
    },
  },
  methods: {
    ...mapMutations('lineDashboard', ['setSelectedLine']),
  },
};
</script>
