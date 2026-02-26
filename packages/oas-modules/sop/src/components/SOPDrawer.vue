<template>
  <v-navigation-drawer
    app
    right
    width="290"
    v-model="model"
  >
    <perfect-scrollbar style="height: 100%">
      <div class="mt-4 mx-2" >
        <ModuleSelection />
        <TypeSelection />
        <MachineSelection
          v-if="type === 'machine-wise-parts' || type === 'machines'
          || type === 'machines-sub-machines'"
        />
        <PartSelection
          v-if="type === 'parts' || type === 'machine-wise-parts'"
        />
        <SubMachineSelection v-if="type === 'machines-sub-machines'"/>
        <FileTypeSelection v-if="showFileType"/>
        <FileSelection v-if="filetype" />
      </div>
    </perfect-scrollbar>
  </v-navigation-drawer>
</template>

<script>
import { mapState, mapMutations } from 'vuex';
import TypeSelection from './filters/TypeSelection.vue';
import MachineSelection from './filters/MachineSelection.vue';
import SubMachineSelection from './filters/SubMachineSelection.vue';
import ModuleSelection from './filters/ModuleSelection.vue';
import PartSelection from './filters/PartSelection.vue';
import FileTypeSelection from './filters/FileTypeSelection.vue';
import FileSelection from './filters/FileSelection.vue';

export default {
  name: 'SOPDrawer',
  components: {
    MachineSelection,
    SubMachineSelection,
    ModuleSelection,
    TypeSelection,
    PartSelection,
    FileTypeSelection,
    FileSelection,
  },
  computed: {
    ...mapState('sop', [
      'type',
      'drawer',
      'filetype',
      'machine',
      'part',
      'submachine',
    ]),
    filterchange() {
      return `${this.type}${this.machine}${this.part}`;
    },
    model: {
      get() {
        return this.drawer;
      },
      set(val) {
        this.setDrawer(val);
      },
    },
    showFileType() {
      if (this.type === 'general') {
        return true;
      }
      if (this.type === 'machine-wise-parts') {
        if (this.machine && this.part) {
          return true;
        }
      }
      if (this.type === 'machines' && this.machine) {
        return true;
      }
      if (this.type === 'parts' && this.part) {
        return true;
      }
      if (this.type === 'machines-sub-machines' && this.submachine) {
        return true;
      }
      return false;
    },
  },
  watch: {
    filterchange() {
      this.setFileType(null);
    },
  },
  methods: {
    ...mapMutations('sop', ['setDrawer', 'setFileType']),
  },
};
</script>
