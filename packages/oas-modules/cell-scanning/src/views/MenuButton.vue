<template>
  <div>
    <v-row v-if="label">
      <div class="text-caption font-weight-medium pl-2">{{ label }}</div>
    </v-row>
    <v-row v-if = "items" class="d-flex justify-space-between">
      <div v-for="item in items" :key="item._id">
        <v-btn elevation="5"
  small v-if="item.modulename===selectedItem.modulename || item.isFilled" color="secondary"
        class="text-none mr-2" @click="handleStationClick(item)">{{item.modulename}}</v-btn>
        <v-btn v-else class="text-none mr-2" @click="handleStationClick(item)"
        elevation="5"
      color="secondary"
  outlined
  small>{{item.modulename}}</v-btn>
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
