<template>
  <v-dialog
    scrollable
    persistent
    v-model="dialog"
    max-width="500px"
    transition="dialog-transition"
    :fullscreen="$vuetify.breakpoint.smAndDown"
  >
  <template v-slot:activator="{ on }">
    <v-btn v-on="on" small color="primary" class="text-none ml-2">
    <v-icon small left>mdi-plus</v-icon>
    {{ $t('displayTags.buttons.addNewRecipe') }}
    </v-btn>
    </template>
  <v-form
    ref="form"
    v-model="valid"
    lazy-validation>
    <v-card>
      <v-card-title primary-title>
        <span v-if="!saving">
          Add Recipe
        </span>
        <span v-else>
          Edit Recipe {{makeSavingFalse()}}
        </span>
        <v-spacer></v-spacer>
        <v-btn icon small @click="(dialog = false); dialogReset();">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      <v-card-text>
        <v-autocomplete
          clearable
          :label="this.$t('Select Line name')"
          :items="lineList"
          return-object
          :disabled="saving"
          item-text="name"
          v-model="input.linename"
          :rules="lineSelect"
          :loading="loadingParts"
          prepend-icon="$production"
          @change="handleLineClick"
        >
          <template v-slot:item="{ item }">
            <v-list-item-content>
              <v-list-item-title v-text="item.name"></v-list-item-title>
            </v-list-item-content>
          </template>
        </v-autocomplete>
        <v-autocomplete
          clearable
          v-model="input.sublinename"
          :items="sublineInState"
          :disabled="saving"
          item-text="name"
          return-object
          :rules="sublineSelect"
          required
          prepend-icon="$production"
          :label="this.$t('Select Sub-Line name')"
          @change="handleSubLineClick">
          <template v-slot:item="{ item }">
            <v-list-item-content>
              <v-list-item-title v-text="item.name"></v-list-item-title>
            </v-list-item-content>
          </template>
        </v-autocomplete>
        <!-- <v-autocomplete
          clearable
          label="Select Sub-Line name"
          :items="subLineList"
          return-object
          :disabled="saving"
          item-text="name"
          v-model="subLineSelected"
          :loading="loadingParts"
          prepend-icon="$production"
        >
          <template v-slot:item="{ item }">
            <v-list-item-content>
              <v-list-item-title v-text="item.name"></v-list-item-title>
            </v-list-item-content>
          </template>
        </v-autocomplete> -->
        <v-select
          clearable
          v-model="input.stationname"
          :items="stationInState"
          :disabled="saving"
          return-object
          item-text="name"
          :rules="stationSelect"
          required
          prepend-icon="$production"
          :label="this.$t('Select Station name')"
          @change="handleStationClick"/>
        <v-select
          clearable
          v-model="input.substationname"
          :items="substationInState"
          :disabled="saving"
          return-object
          item-text="name"
          :rules="subStationSelect"
          prepend-icon="$production"
          :label="this.$t('Select Sub-Station name')"/>
        <v-text-field
            :label="this.$t('Recipe Name')"
            prepend-icon="mdi-tray-plus"
            v-model="recipe.recipename"
            :rules="nameRules"
            :counter="20"
        ></v-text-field>
        <!-- <v-autocomplete
          clearable
          label="Select Station name"
          :items="stationList"
          return-object
          :disabled="saving"
          item-text="name"
          v-model="stationSelected"
          :loading="loadingParts"
          prepend-icon="$production"
        >
          <template v-slot:item="{ item }">
            <v-list-item-content>
              <v-list-item-title v-text="item.name"></v-list-item-title>
            </v-list-item-content>
          </template>
        </v-autocomplete> -->
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          class="text-none"
          :disabled="!valid
          || !recipe.recipename
          || !input.substationname
          || !input.stationname
          || !input.sublinename
          || !input.linename"
          @click="saveRecipe"
          :loading="creating"
        >
          {{ $t('Save') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-form>
  </v-dialog>
</template>

<script>
import { mapActions, mapState, mapMutations } from 'vuex';

export default {
  name: 'AddRecipe',
  data() {
    return {
      dialog: false,
      loadingParts: false,
      dialogDup: false,
      dialogConfirm: false,
      dupRecipeName: null,
      recipe: {},
      recipes: [],
      saving: false,
      hover: true,
      lineSelected: null,
      subLineSelected: null,
      stationSelected: null,
      showLineFilter: true,
      flagNewUpdate: false,
      updateRecipeNumber: '',
      editedVersionNumber: 0,
      itemForDelete: null,
      valid: true,
      sublinename: '',
      recipename: '',
      creating: false,
      nameRules: [(v) => !!v || 'Name required',
        (v) => (v && v.length <= 20) || 'Name must be less than 20 characters'],
      lineSelect: [(v) => !!v || 'required'],
      sublineSelect: [(v) => !!v || 'required'],
      stationSelect: [(v) => !!v || 'required'],
      subStationSelect: [(v) => !!v || 'required'],
      input: {
        linename: '',
        sublinename: '',
        stationname: '',
        substationname: '',
      },
    };
  },
  async created() {
    await this.getSubStations('');
  },
  computed: {
    ...mapState('recipeManagement', ['recipeList', 'stationList',
      'lineList',
      'stationList',
      'subStationList',
      'subLineList',
      'filterLine',
      'filterSubLine',
      'filterStation',
      'sublineInState',
      'stationInState',
      'substationInState',
      'stationNamebySubline']),
    ...mapState('user', ['me']),
    userName: {
      get() {
        return this.me.user.firstname;
      },
    },
  },
  methods: {
    ...mapMutations('recipeManagement',
      [
        'setInStateSubline',
        'setInStateStation',
        'setInStateSubStation',
      ]),
    ...mapActions('recipeManagement', ['createRecipe', 'updateRecipe', 'getStationNamesbysubline',
      'getSubLines',
      'getStations',
      'getSubStations']),
    ...mapMutations('helper', ['setAlert']),
    async makeSavingFalse() {
      this.saving = true;
      await this.getSubLines('');
      await this.getStations('');
      await this.getSubStations('');
      if (this.saving) {
        this.setInStateSubline(this.subLineList);
        this.setInStateStation(this.stationList);
        this.setInStateSubStation(this.subStationList);
      } else {
        this.setInStateSubline([]);
        this.setInStateStation([]);
        this.setInStateSubStation([]);
      }
    },
    async handleLineClick(item) {
      this.input.sublinename = '';
      this.input.stationname = '';
      this.input.substationname = '';
      if (item && item.id) {
        const query = `?query=lineid==${item.id}`;
        const sublines = await this.getSubLines(query);
        if (sublines && sublines.length) {
          this.setInStateSubline(sublines);
        } else {
          this.setInStateSubline([]);
        }
      } else {
        this.setInStateSubline([]);
        this.setInStateStation([]);
        this.setInStateSubStation([]);
      }
    },
    async handleSubLineClick(item) {
      this.input.stationname = '';
      this.input.substationname = '';
      if (item && item.id) {
        const query = `?query=sublineid=="${item.id}"`;
        const stations = await this.getStations(query);
        if (stations && stations.length) {
          this.setInStateStation(stations);
        } else {
          this.setInStateStation([]);
        }
      } else {
        this.setInStateStation([]);
        this.setInStateSubStation([]);
      }
    },
    async handleStationClick(item) {
      if (item && item.id) {
        const query = `?query=stationid=="${item.id}"`;
        const substations = await this.getSubStations(query);
        if (substations && substations.length) {
          this.setInStateSubStation(substations);
        } else {
          this.setInStateSubStation([]);
        }
      } else {
        this.setInStateSubStation([]);
      }
    },
    // ...mapMutations('recipeManagement', ['toggleFilter', 'setFilterLine']),
    async saveRecipe() {
      this.creating = true;
      this.$refs.form.validate();
      debugger;
      const recipeNameFlag = this.recipeList
        .filter((rn) => rn.recipename.toLowerCase().split(' ').join('') === this.recipe.recipename.toLowerCase().split(' ').join('')
          && rn.substationid === this.input.substationname.id);
      if (!this.recipe.recipename) {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'RECIPE_NAME_EMPTY',
        });
        this.creating = false;
      } else if (recipeNameFlag.length > 0) {
        this.recipe.recipename = '';
        this.setAlert({
          show: true,
          type: 'error',
          message: 'RECIPE_NAME_ALLREADY_EXISIST',
        });
        this.creating = false;
      } else if (!this.input.sublinename) {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'RECIPE_SUBLINE_NAME_EMPTY',
        });
        this.creating = false;
      } else if (!this.input.stationname) {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'RECIPE_STATION_NAME_EMPTY',
        });
        this.creating = false;
      } else {
        const recipeFlag = this.recipeList.filter((o) => o.recipename === this.recipe.recipename
        && o.substationid === this.input.substationid);
        //  && !this.flagNewUpdate
        if (recipeFlag.length > 0) {
          this.recipe.recipename = '';
          this.setAlert({
            show: true,
            type: 'error',
            message: 'ALREADY_EXSIST_RECIPE',
          });
          this.creating = false;
        } else if (this.flagNewUpdate) {
          // update recipe
          this.saving = true;
          this.recipe = {
            ...this.recipe,
            line: this.input.linename,
            subline: this.input.sublinename,
            stationname: this.input.stationname,
            editedby: this.userName,
            editedtime: new Date().getTime(),
            versionnumber: this.editedVersionNumber + 1,
          };
          let updated = false;
          const request = this.recipe;
          const object = {
            payload: request,
            query: `?query=recipenumber=="${this.updateRecipeNumber}"`,
          };
          updated = await this.updateRecipe(object);
          if (updated) {
            this.setAlert({
              show: true,
              type: 'success',
              message: 'RECIPE_UPDATED',
            });
            this.creating = false;
            this.recipe = {};
            this.$refs.form.reset();
            this.dialog = false;
          } else {
            this.setAlert({
              show: true,
              type: 'error',
              message: 'ERROR_UPDATING_RECIPE',
            });
            this.creating = false;
          }
          this.flagNewUpdate = false;
          this.saving = false;
          this.recipe = {};
          this.$refs.form.reset();
          this.dialog = false;
        } else {
          // add new recipe
          this.saving = true;
          console.log('INPUT', this.input);
          this.recipe = {
            ...this.recipe,
            linename: this.input.linename.name,
            lineid: this.input.linename.id,
            sublinename: this.input.sublinename.name,
            sublineid: this.input.sublinename.id,
            stationid: this.input.stationname.id,
            stationname: this.input.stationname.name,
            substationid: this.input.substationname.id,
            substationname: this.input.substationname.name,
            versionnumber: 1,
            assetid: 4,
            createdby: this.userName,
          };
          let created = false;
          const payload = this.recipe;
          created = await this.createRecipe(payload);
          if (created) {
            this.setAlert({
              show: true,
              type: 'success',
              message: 'RECIPE_CREATED',
            });
            this.creating = false;
            this.dialog = false;
            this.recipe = {};
            this.$refs.form.reset();
          } else {
            this.setAlert({
              show: true,
              type: 'error',
              message: 'ERROR_CREATING_RECIPE',
            });
            this.creating = false;
          }
          this.$refs.form.reset();
          this.saving = false;
        }
      }
    },
    async dialogReset() {
      this.saving = false;
      this.flagNewUpdate = false;
      this.setInStateSubline([]);
      this.setInStateStation([]);
      this.setInStateSubStation([]);
      this.$refs.form.reset();
    },
  },
};
</script>

<style>

</style>
