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
    <template v-slot:prepend-item>
      <v-list-item
        ripple
        @mousedown.prevent
        @click="toggle"
      >
        <v-list-item-action>
          <v-icon :color="line.length > 0 ? 'indigo darken-4' : ''">
            {{ icon }}
          </v-icon>
        </v-list-item-action>
        <v-list-item-content>
          <v-list-item-title>
            Select All
          </v-list-item-title>
        </v-list-item-content>
      </v-list-item>
    </template>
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
    selectedAllLine() {
      return this.line.length === this.lineList.length;
    },
    selectedSomeLine() {
      return this.line.length > 0 && !this.selectedAllLine;
    },
    icon() {
      if (this.selectedAllLine) return 'mdi-close-box';
      if (this.selectedSomeLine) return 'mdi-minus-box';
      return 'mdi-checkbox-blank-outline';
    },
  },
  methods: {
    ...mapMutations('lineDashboard', ['setSelectedLine']),
    toggle() {
      this.$nextTick(() => {
        if (this.selectedAllLine) {
          this.line = [];
        } else {
          this.line = this.lineList.slice();
        }
      });
    },
  },
};
</script>
