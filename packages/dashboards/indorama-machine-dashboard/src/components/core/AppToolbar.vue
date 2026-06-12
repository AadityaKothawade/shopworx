<template>
  <div class="toolbar-row">
    <div class="toolbar-spacer"></div>
    <div class="toolbar-widget">
      <selection-widget :widgetData="selectionItem" v-if="selectionItem" />
    </div>
    <div class="toolbar-widget">
      <time-widget :widgetData="timeItem" v-if="timeItem" />
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import TimeWidget from '../widgets/TimeWidget.vue';
import SelectionWidget from '../widgets/SelectionWidget.vue';

export default {
  name: 'AppToolbar',
  components: {
    TimeWidget,
    SelectionWidget,
  },
  computed: {
    ...mapGetters('indoramaMachineDashboard/dashboard', ['toolbarItems']),
    selectionItem() {
      return this.toolbarItems.find((item) => item.widgetType === 'Selection');
    },
    timeItem() {
      return this.toolbarItems.find((item) => item.widgetType === 'Time');
    },
  },
};
</script>

<style scoped>
.toolbar-row {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  height: 100%;
  gap: 8px;
}

.toolbar-spacer {
  flex: 1 1 auto;
}

.toolbar-widget {
  flex: 0 0 280px;
  min-width: 180px;
  max-width: 340px;
}

@media (max-width: 960px) {
  .toolbar-widget {
    flex: 1 1 auto;
    max-width: 50%;
  }
  .toolbar-spacer {
    display: none;
  }
}
</style>
