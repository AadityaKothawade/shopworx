<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card-text>
      <v-row class="primary white--text subtitle-1">
        <v-col cols="6">
          {{ $t('checklist.parameter') }}
        </v-col>
        <v-col>
          {{ $t('checklist.standards') }}
        </v-col>
        <v-col>
          {{ $t('checklist.acceptanceCriteria') }}
        </v-col>
        <v-col>
          {{ $t('checklist.value') }}
        </v-col>
      </v-row>
    </v-card-text>
    <v-card v-if="checklistToFill" class="mt-1"
      style="height:55vh; overflow-y:auto; overflow-x:hidden;">
      <v-form ref="form" v-model="isValid">
        <v-card-text>
          <v-row v-for="(value, key) in checklistToFill" :key="key">
            <v-row class="checklistHeader mx-0 my-1 pa-2">{{ key }}</v-row>
            <div style="width:100%">
              <v-row v-for="item in value" :key="item.parameter" class="ma-0">
                <v-row>
                  <v-col cols="6">
                    {{ item.parameter }}
                  </v-col>
                  <v-col>
                    {{ item.standards }}
                  </v-col>
                  <v-col>
                    {{ item.acceptancecriteria }}
                  </v-col>
                  <v-col>
                    <div v-if="item.inputtype.toLowerCase() === 'text'">
                      <v-text-field
                        outlined
                        dense
                        v-model.trim="item.value"
                        required
                        :label="$t('checklist.value')"
                        :rules="textRules"
                        class="inputClass"
                      ></v-text-field>
                    </div>
                    <div v-else>
                      <v-switch
                        v-model.trim="item.value"
                        label="Not Ok/ Ok"
                        class="ma-0 pa-0"
                      ></v-switch>
                    </div>
                  </v-col>
                </v-row>
              </v-row>
            </div>
          </v-row>
          <v-row>
            <v-spacer></v-spacer>
            <v-col cols="2">
              <v-btn
                class="text-none"
                color="primary"
                @click="saveData();"
                :disabled="!isValid"
              >
                {{ $t('checklist.saveChecklist') }}
              </v-btn>
            </v-col>
          </v-row>
        </v-card-text>
      </v-form>
    </v-card>
    <div v-else>
      <no-checklist/>
    </div>
  </v-flex>
</template>

<script>
import {
  mapState,
  mapActions,
  mapGetters,
} from 'vuex';
import NoChecklist from '../components/NoChecklist.vue';

export default {
  name: 'Checklist',
  components: {
    NoChecklist,
  },
  data() {
    return {
      isValid: false,
      textRules: [
        (v) => /^[a-zA-Z0-9,. '":;/-_&%]*$/.test(v)
          || 'Special characters not allowed.',
      ],
    };
  },
  async created() {
    await this.fetchSavedChecklist();
  },
  computed: {
    ...mapState('checklist', ['loading']),
    ...mapGetters('checklist', ['checklistToFill']),
    notFoundIllustration() {
      return this.$vuetify.theme.dark
        ? 'not-found-dark'
        : 'not-found-light';
    },
  },
  methods: {
    ...mapActions('checklist', ['fetchSavedChecklist', 'saveData']),
  },
};
</script>

<style scoped>
.checklistHeader{
  background: green;
  color: #fff;
  width: 100%;
  font-weight: bold;
}

.inputClass{
  height: 60px;
  margin: 0px;
}
</style>
