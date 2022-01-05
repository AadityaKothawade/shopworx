<template>
  <div style="height:100%">
    <portal to="app-header">
      <v-btn class="mb-1" icon @click="goBack">
        <v-icon>mdi-arrow-left</v-icon>
      </v-btn>
      <span>{{ formTitle }}</span>
    </portal>
    <v-container fill-height v-if="loading">
      <v-row
        align="center"
        justify="center"
        :no-gutters="$vuetify.breakpoint.smAndDown"
      >
        <v-col cols="12" align="center">
          <v-progress-circular
            indeterminate
            color="primary"
            size="72"
          ></v-progress-circular>
        </v-col>
        <v-col cols="12" align="center">
          <div class="headline">
            {{ $t('inventoryKeys.loadingTitle') }}
          </div>
          <div class="title">
            {{ $t('inventoryKeys.fetchingTask') }}
          </div>
        </v-col>
      </v-row>
    </v-container>
    <add-part v-else :action="action" />
  </div>
</template>

<script>
// import { mapState, mapActions } from 'vuex';
import AddPart from '../components/actions/SparePartAdding.vue';

export default {
  name: 'AddSparePart',
  components: {
    AddPart,
  },
  data() {
    return {
      loading: false,
      action: this.$route.params.type,
    };
  },
  computed: {
    isMobile() {
      return this.$vuetify.breakpoint.smAndDown;
    },
    formTitle() {
      return this.action === 'Edit' ? 'Edit spare part' : 'Add spare part';
    },
  },
  methods: {
    goBack() {
      this.$router.push({ name: 'smgMaintenanceTask' });
    },
  },
};
</script>
