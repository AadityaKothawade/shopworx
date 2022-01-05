<template>
  <v-data-table
    :items="items"
    :headers="headers"
    hide-default-footer
    disable-pagination
    item-key="_id"
  >
    <template v-slot:[`item.revision`]="{ item }">
      <v-simple-checkbox
        v-model="item.revision"
      ></v-simple-checkbox>
    </template>
    <template #[`item.actions`]="{ item }">
      <v-icon
        small
        class="mr-2"
        @click="editSparepart(item)"
      >
        mdi-pencil
      </v-icon>
      <v-icon
        small
        class="mr-2"
        @click="copySparepart(item)"
      >
        mdi-content-copy
      </v-icon>
    </template>
  </v-data-table>
</template>

<script>
import { mapMutations } from 'vuex';

export default {
  name: 'InventoryTable',
  props: {
    items: {
      type: Array,
      required: true,
    },
  },
  data() {
    return {
      headers: [
        {
          text: this.$t('inventoryKeys.location'),
          value: 'location',
          width: '100px',
          sortable: false,
        },
        { text: this.$t('inventoryKeys.rack'), value: 'rack', sortable: false },
        { text: this.$t('inventoryKeys.tray'), value: 'tray', sortable: false },
        { text: this.$t('inventoryKeys.width'), value: 'width', sortable: false },
        { text: this.$t('inventoryKeys.depth'), value: 'depth', sortable: false },
        { text: this.$t('inventoryKeys.newLocation'), value: 'newLocation', sortable: false },
        { text: this.$t('inventoryKeys.itemCode'), value: 'itemCode', sortable: false },
        { text: this.$t('inventoryKeys.partName'), value: 'partName', sortable: false },
        { text: this.$t('inventoryKeys.partNum'), value: 'partNum', sortable: false },
        { text: this.$t('inventoryKeys.maker'), value: 'maker', sortable: false },
        { text: this.$t('inventoryKeys.description'), value: 'description', sortable: false },
        { text: this.$t('inventoryKeys.uom'), value: 'uom', sortable: false },
        { text: this.$t('inventoryKeys.rol'), value: 'rol', sortable: false },
        { text: this.$t('inventoryKeys.max'), value: 'max', sortable: false },
        { text: this.$t('inventoryKeys.quantity'), value: 'quantity', sortable: false },
        { text: this.$t('inventoryKeys.remark'), value: 'remark', sortable: false },
        { text: this.$t('inventoryKeys.revision'), value: 'revision', sortable: false },
        { text: this.$t('inventoryKeys.actions'), value: 'actions', sortable: false },
      ],
    };
  },
  methods: {
    ...mapMutations('sparepartInventoryStore', ['setSparepart']),
    editSparepart(item) {
      console.log('item to be edit', item);
      this.setSparepart(item);
      this.$router.push({ name: 'AddSparePart', params: { type: 'Edit' } });
    },
    copySparepart(item) {
      console.log('item to be copy', item);
      this.setSparepart(item);
      this.$router.push({ name: 'AddSparePart', params: { type: 'Copy' } });
    },
  },
};
</script>

<style scoped>
.v-data-table ::v-deep th{
  font-size: 18px !important
}
</style>
