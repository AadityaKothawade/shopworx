<template>
  <v-card class="ma-0">
    <v-list class="pa-0">
        <v-col class="pa-0" v-for='(item, index) in masterList'
        :key='index'>
            <v-list-item>
                <v-list-item-content>
                    <v-list-item-title v-text='item[0].machinename'></v-list-item-title>
                </v-list-item-content>
                <v-list-item-action>
                    <file-upload :fileData='item[0]' />
                </v-list-item-action>
            </v-list-item>
            <v-divider></v-divider>
        </v-col>
    </v-list>
</v-card>
</template>

<script>
import { mapGetters } from 'vuex';
import FileUpload from '../components/input/FileUpload.vue';

export default {
  name: 'StationRecodeList',
  components: {
    FileUpload,
  },
  computed: {
    ...mapGetters('fileManager', ['masterList']),
  },
  data() {
    return {};
  },
};
</script>
