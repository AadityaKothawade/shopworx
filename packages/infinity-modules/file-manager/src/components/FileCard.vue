<template>
    <v-card>
      <v-layout row wrap ml-5>
        <v-flex class="d-flex align-center">
          <router-link
            :to="{
              name: 'filePreview',
              params: {
                partname: item[currentModule.primarykey],
                machinename: item.machinename,
              }
            }">
            <span v-text="item[currentModule.primarykey]" />
          </router-link>
        </v-flex>
        <v-flex xs2>
        <file-upload :fileData="item" />
        </v-flex>
      </v-layout>
    </v-card>
</template>

<script>
import { mapState } from 'vuex';
import FileUpload from './input/FileUpload.vue';

export default {
  name: 'FileCard',
  components: {
    FileUpload,
  },
  computed: {
    ...mapState('fileManager', ['currentModule']),
  },
  props: {
    item: {
      type: Object,
      required: true,
    },
  },
};
</script>
