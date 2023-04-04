<template>
  <div>
    <v-row v-if="label">
      <div class="text-caption font-weight-medium pl-2">{{ label }}</div>
    </v-row>
    <v-row v-if = "items" class="d-flex justify-space-between">
      <div v-for="(item) in items" :key="item.index">
        <v-btn elevation="5"
  small v-if="item.index<=selectedItem.index" color="secondary"
        class="text-none mr-2" @click="handleStationClick(item)">{{item.name}}</v-btn>
        <v-btn v-else class="text-none mr-2" @click="handleStationClick(item)"
        elevation="5"
      color="secondary"
  outlined
  small>{{item.name}}</v-btn>
      </div>
    </v-row>
  </div>
</template>

<script>
export default {
  name: 'menu-button',
  props: {
    label: String,
    items: Array,
    selectedItem: Object,
    // TODO: Remove this function if not need click event on menu button
    handleStationClick: Function,
  },
  data() {
    return {
      select: null,
    };
  },
  mounted() {
    if (this.selectedItem == null) {
      const [select] = this.item;
      this.selectedItem = select;
    }
  },
};
</script>
