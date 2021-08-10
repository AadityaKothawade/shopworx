<template>
  <v-container fluid>
    <v-row justify="center">
      <v-col cols="12" xl="10">
        <v-toolbar
          flat
          dense
          class="stick"
          :color="$vuetify.theme.dark ? '#121212': ''"
        >
        <div v-if="filterSubLine.name != null" class="text-none ml-2">
          <v-btn text
         >
         {{ $t('displayTags.sublineName') }}
         </v-btn>
          <v-chip
            class="ma-2"
            color="info"
            label
            outlined
           >
           {{filterSubLine.name}}
           <v-icon small right
             @click="sublineClose"
           >mdi-close</v-icon>
         </v-chip>
        </div>
        <div v-if="filterStation.name != null" class="text-none ml-2">
          <v-btn text
         >
           {{ $t('displayTags.stationName') }}
         </v-btn>
          <v-chip
            class="ma-2"
            color="info"
            label
            outlined
           >
           {{filterStation.name}}
           <v-icon small right
             @click="stationClose"
           >mdi-close</v-icon>
         </v-chip>
        </div>
        <div v-if="filterRecipe.recipename != null" class="text-none ml-2">
          <v-btn text
         >
           {{ $t('displayTags.recipeName') }}
         </v-btn>
          <v-chip
            class="ma-2"
            color="info"
            label
            outlined
           >
           {{filterRecipe.recipename}}
           <v-icon small right
             @click="recipeClose"
           >mdi-close</v-icon>
         </v-chip>
        </div>
        <v-spacer></v-spacer>
        <!-- <v-btn small color="primary" class="text-none ml-2"> -->
                        <AddRecipe ref="addUpdateRecipe"/>
            <!-- {{ $t('displayTags.buttons.addNewRecipe') }} -->
          <!-- </v-btn> -->
          <v-btn v-if="recipes.length > 0"
          small color="primary" outlined class="text-none ml-2" @click="fnCreateDupRecipe">
            <v-icon small left>mdi-content-duplicate</v-icon>
            {{ $t('duplicateRecipe') }}
          </v-btn>
          <v-btn small color="primary" outlined class="text-none ml-2"
            @click="RefreshUI">
            <v-icon small left>mdi-refresh</v-icon>
            {{ $t('refreshRecipe') }}
          </v-btn>
          <v-btn small color="primary" outlined class="text-none ml-2" @click="toggleFilter">
            <v-icon small left>mdi-filter-variant</v-icon>
            {{ $t('filtersRecipe') }}
          </v-btn>
        </v-toolbar>
      </v-col>
    </v-row>
        <v-data-table
        v-model="recipes"
        :headers="headers"
        :items="recipeList"
        item-key="recipenumber"
        :single-select="true"
        show-select
        fixed-header
        :height="tableHeight - 168"
        :loading="myloadingVariable"
        >
        <!-- eslint-disable-next-line -->
        <template v-slot:item.recipename="{ item }">
          <span @click="handleClick(item)"><a>{{ item.recipename }}</a></span>
        </template>
        <!-- eslint-disable-next-line -->
        <template v-slot:item.editedtime="{ item }">
          <span v-if="item.editedtime">
            {{ dateFormat(item.editedtime) }}</span>
          <span v-else></span>
        </template>
        <!-- eslint-disable-next-line -->
        <template v-slot:item.actions="{ item }">
          <v-row><v-btn
              icon
              small
              color="primary"
              @click="fnUpdateRecipe(item)"
            >
              <v-icon v-text="'$edit'"></v-icon>
            </v-btn>
            <v-btn
              icon
              small
              color="error"
              @click="deleteRecipe(item)"
            >
              <v-icon v-text="'$delete'"></v-icon>
            </v-btn></v-row>
        </template>
      </v-data-table>
    <!-- <AddRecipe /> -->
  <v-dialog
    scrollable
    persistent
    v-model="dialogDup"
    max-width="500px"
    transition="dialog-transition"
    :fullscreen="$vuetify.breakpoint.smAndDown"
  >
  <v-form
    ref="form"
    v-model="valid"
    lazy-validation>
    <v-card>
      <v-card-title primary-title>
        <span>
          {{ $t('displayTags.duplicate_title') }}
        </span>
        <v-spacer></v-spacer>
        <v-btn icon small @click="dialogDup = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      <v-card-text>
        <v-text-field
            :disabled="saving"
            label="Recipe Name"
            prepend-icon="mdi-tray-plus"
            v-model="dupRecipeName"
            :rules="nameRules"
            :counter="10"
        ></v-text-field>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          class="text-none"
          :disabled="!valid"
          @click="fnSaveDuplicateRecipe"
        >
          {{ $t('displayTags.buttons.save') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-form>
  </v-dialog>
  <v-dialog
    scrollable
    persistent
    v-model="dialogConfirm"
    max-width="500px"
    transition="dialog-transition"
    :fullscreen="$vuetify.breakpoint.smAndDown"
  >
    <v-card>
      <v-card-title primary-title>
        <span>
          Alert
        </span>
        <v-spacer></v-spacer>
        <v-btn icon small @click="dialogConfirm = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      <v-card-text>
        <span>Are you sure you want to delete?</span>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          class="text-none"
          @click="fnDeleteOnYes"
          :loading="deleting"
        >
          Yes
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
  </v-container>
</template>

<script>
import { mapActions, mapState, mapMutations } from 'vuex';
import AddRecipe from '../components/Addrecipe.vue';

export default {
  name: 'RecipeList',
  components: {
    AddRecipe,
  },
  data() {
    return {
      myloadingVariable: true,
      sublines: null,
      stations: null,
      recipesfilter: null,
      deleting: false,
      headers: [
        {
          text: this.$t('No'),
          value: 'numberIndex',
        },
        {
          text: this.$t('Line'),
          value: 'linename',
        },
        {
          text: this.$t('Sub-Line'),
          value: 'sublinename',
        },
        { text: this.$t('Station name'), value: 'stationname' },
        { text: this.$t('Sub-Station name'), value: 'substationname' },
        {
          text: this.$t('Recipe'),
          value: 'recipename',
        },
        {
          text: this.$t('Recipe number'),
          value: 'recipenumber',
        },
        {
          text: this.$t('Version'),
          value: 'versionnumber',
        },
        { text: this.$t('Created time'), value: 'createdTimestamp' },
        { text: this.$t('Created By'), value: 'createdby' },
        { text: this.$t('Edited time'), value: 'editedtime' },
        { text: this.$t('Edited By'), value: 'editedby' },
        {
          text: this.$t('Actions'),
          align: 'start',
          sortable: false,
          value: 'actions',
        },
      ],
      visible: false,
      dialog: false,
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
      tableHeight: window.innerHeight,
      valid: true,
      recipename: '',
      nameRules: [(v) => !/[^a-zA-Z0-9]/.test(v) || 'Special Characters not Allowed',
        (v) => !!v || 'Name required',
        (v) => (v && v.length <= 10) || 'Name must be less than 10 characters'],
      input: {
        linename: '',
        sublinename: '',
        stationname: '',
        substationname: '',
      },
    };
  },
  async created() {
    this.setExtendedHeader(true);
    await this.getRecipeListRecords('');
    this.myloadingVariable = false;
  },
  watch: {
    filterSubLine: {
      handler(val) {
        this.sublines = val;
      },
      deep: true,
    },
    filterStation: {
      handler(val) {
        this.stations = val;
      },
      deep: true,
    },
    filterRecipe: {
      handler(val) {
        this.recipesfilter = val;
      },
      deep: true,
    },
  },
  async beforeDestroy() {
    await this.btnReset();
  },
  computed: {
    ...mapState('recipeManagement', ['recipeList', 'stationList',
      'lineList', 'subLineList', 'filterLine', 'filterSubLine',
      'filterStation', 'subStationList', 'filterRecipe']),
    ...mapState('user', ['me']),
    userName: {
      get() {
        return this.me.user.firstname;
      },
    },
  },
  methods: {
    /* ...mapActions('recipeManagement', ['getRecipeListRecords',
    'createRecipe',
    'updateRecipe',
    'deleteRecipeByRecipeNumber',
    'btnReset',
    'btnApply']), */
    ...mapActions('recipeManagement',
      ['getRecipeListRecords',
        'createRecipe',
        'updateRecipe',
        'deleteRecipeByRecipeNumber',
        'getSubLines',
        'getStations',
        'getSubStations',
        'btnReset',
        'btnApply',
        'getRecipeInUse',
      ]),
    ...mapMutations('helper', ['setAlert', 'setExtendedHeader']),
    ...mapMutations('recipeManagement', ['toggleFilter', 'setFilterLine', 'setFilterSubLine', 'setFilterStation', 'setFilterRecipe']),
    dateFormat(item) {
      const date = new Date(item);
      const day = (`${date.getDate()}`).slice(-2);
      const month = (`${date.getMonth() + 1}`).slice(-2);
      const year = date.getFullYear();
      const hour = date.getHours();
      const minute = date.getMinutes();
      const second = date.getSeconds();
      return `${day}-${month}-${year}:${hour}:${minute}:${second}`;
    },
    async handleLineClick(item) {
      const query = `?query=lineid==${item.id}`;
      await this.getSubLines(query);
    },
    async handleSubLineClick(item) {
      const query = `?query=sublineid=="${item.id}"`;
      await this.getStations(query);
    },
    async handleStationClick(item) {
      const query = `?query=stationid=="${item.id}"`;
      await this.getSubStations(query);
    },
    addNewRecipe() {
      this.dialog = true;
      this.flagNewUpdate = false;
    },
    async RefreshUI() {
      this.myloadingVariable = true;
      let param = '';
      if (this.sublines && !this.stations && !this.recipesfilter) {
        param += `?query=sublineid=="${this.sublines.id || null}"`;
      }
      if (this.stations && !this.sublines && !this.recipesfilter) {
        param += `?query=stationid=="${this.stations.id || null}"`;
      }
      if (this.recipesfilter && !this.sublines && !this.stations) {
        param += `?query=recipenumber=="${this.recipesfilter.recipenumber || null}"`;
      }
      if (this.sublines && this.stations && !this.recipesfilter) {
        param += `?query=sublineid=="${this.sublines.id}"%26%26stationid=="${this.stations.id}"`;
      }
      if (this.stations && this.recipesfilter && this.sublines) {
        param += `?query=stationid=="${this.stations.id}"%26%26recipenumber=="${this.recipesfilter.recipenumber}"`;
      }
      if (this.sublines && this.stations && this.recipesfilter) {
        param += `?query=sublineid=="${this.sublines.id}"%26%26stationid=="${this.stations.id}"%26%26recipenumber=="${this.recipesfilter.recipenumber}"`;
      }
      await this.getRecipeListRecords(param);
      this.myloadingVariable = false;
    },
    handleClick(value) {
      this.$router.push({
        name: 'recipe-details',
        params: {
          id: value.recipenumber,
        },
      });
    },
    fnLineModel() {
      this.showLineFilter = false;
    },
    async fnSaveDuplicateRecipe() {
      if (!this.dupRecipeName) {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'RECIPE_NAME_EMPTY',
        });
      } else {
        const recipeFlag = this.recipeList.filter((o) => o.recipename === this.dupRecipeName);
        if (recipeFlag.length > 0) {
          this.recipe.recipename = '';
          this.setAlert({
            show: true,
            type: 'error',
            message: 'ALREADY_EXSIST_RECIPE',
          });
        } else {
          this.recipe = {
            recipename: this.dupRecipeName,
            linename: this.recipes[0].linename,
            lineid: this.recipes[0].lineid,
            sublinename: this.recipes[0].sublinename,
            sublineid: this.recipes[0].sublineid,
            stationid: this.recipes[0].stationid,
            stationname: this.recipes[0].stationname,
            substationid: this.recipes[0].substationid,
            substationname: this.recipes[0].substationname,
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
            this.dialogDup = false;
            this.dupRecipeName = null;
            this.recipe = {};
            this.recipes = [];
          } else {
            this.setAlert({
              show: true,
              type: 'error',
              message: 'ERROR_CREATING_RECIPE',
            });
          }
        }
      }
    },
    fnCreateDupRecipe() {
      if (this.recipes.length > 0) {
        this.dialogDup = true;
        this.saving = false;
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'SELECT_RECIPE_FIRST',
        });
      }
    },
    fnUpdateRecipe(item) {
      this.$refs.addUpdateRecipe.dialog = true;
      this.$refs.addUpdateRecipe.saving = true;
      this.$refs.addUpdateRecipe.flagNewUpdate = true;
      this.$refs.addUpdateRecipe.input.linename = item.linename;
      this.$refs.addUpdateRecipe.input.sublinename = item.sublinename;
      this.$refs.addUpdateRecipe.updateRecipeNumber = item.recipenumber;
      this.$refs.addUpdateRecipe.lineSelected = this.lineList;
      this.$refs.addUpdateRecipe.editedVersionNumber = item.versionnumber;
      this.$refs.addUpdateRecipe.recipe.recipename = item.recipename;
      this.$refs.addUpdateRecipe.input.stationname = item.stationname;
      this.$refs.addUpdateRecipe.input.substationname = item.substationname;
      this.$refs.addUpdateRecipe.input.substationid = item.substationid;
      this.recipes = [];
      this.getSubLines('');
      this.getStations('');
      this.getSubStations('');
    },
    deleteRecipe(item) {
      this.dialogConfirm = true;
      this.itemForDelete = item;
      this.recipes = [];
    },
    async fnDeleteOnYes() {
      this.deleting = true;
      let deleted = false;
      const query = `?query=recipenumber=="${this.itemForDelete.recipenumber}"`;
      const recipeInUse = await this.getRecipeInUse(query);
      if (recipeInUse) {
        // TODO - enhancement - pass product name in message
        this.setAlert({
          show: true,
          type: 'error',
          message: 'RECIPE_IN_USE',
        });
        this.dialogConfirm = false;
      } else {
        deleted = await this.deleteRecipeByRecipeNumber(this.itemForDelete.recipenumber);
        if (deleted) {
          this.setAlert({
            show: true,
            type: 'success',
            message: 'RECIPE_RECORD_DELETED',
          });
          this.deleting = false;
          this.dialogConfirm = false;
          this.recipes = {};
        } else {
          this.setAlert({
            show: true,
            type: 'error',
            message: 'ERROR_DELETING_RECIPE',
          });
          this.deleting = false;
        }
      }
      this.dialogConfirm = false;
    },
    // async saveRecipe() {
    //   if (!this.recipe.recipename) {
    //     this.setAlert({
    //       show: true,
    //       type: 'error',
    //       message: 'RECIPE_NAME_EMPTY',
    //     });
    //   } else {
    //     const recipeFlag = this.recipeList.filter((o) => o.recipename === this.recipe.recipename
    //     && o.machinename === this.input.machinename);
    //     //  && !this.flagNewUpdate
    //     if (recipeFlag.length > 0) {
    //       this.recipe.recipename = '';
    //       this.setAlert({
    //         show: true,
    //         type: 'error',
    //         message: 'ALREADY_EXSIST_RECIPE',
    //       });
    //     } else if (this.flagNewUpdate) {
    //       // update recipe
    //       this.saving = true;
    //       this.recipe = {
    //         ...this.recipe,
    //         line: 'Line1',
    //         subline: this.input.sublinename,
    //         machinename: this.input.machinename,
    //         editedby: 'admin',
    //         editedtime: new Date().getTime(),
    //         versionnumber: this.editedVersionNumber + 1,
    //       };
    //       let created = false;
    //       const request = this.recipe;
    //       const object = {
    //         payload: request,
    //         query: `?query=recipenumber=="${this.updateRecipeNumber}"`,
    //       };
    //       created = await this.updateRecipe(object);
    //       if (created) {
    //         this.setAlert({
    //           show: true,
    //           type: 'success',
    //           message: 'RECIPE_UPDATED',
    //         });
    //         this.dialog = false;
    //         this.recipe = {};
    //       } else {
    //         this.setAlert({
    //           show: true,
    //           type: 'error',
    //           message: 'ERROR_UPDATING_RECIPE',
    //         });
    //       }
    //       this.saving = false;
    //     } else {
    //       // add new recipe
    //       this.saving = true;
    //       this.recipe = {
    //         ...this.recipe,
    //         line: 'Line1',
    //         subline: this.input.sublinename,
    //         versionnumber: 1,
    //         assetid: 4,
    //         machinename: this.input.machinename,
    //         createdby: 'admin',
    //       };
    //       let created = false;
    //       const payload = this.recipe;
    //       created = await this.createRecipe(payload);
    //       if (created) {
    //         this.setAlert({
    //           show: true,
    //           type: 'success',
    //           message: 'RECIPE_CREATED',
    //         });
    //         this.dialog = false;
    //         this.recipe = {};
    //       } else {
    //         this.setAlert({
    //           show: true,
    //           type: 'error',
    //           message: 'ERROR_CREATING_RECIPE',
    //         });
    //       }
    //       this.saving = false;
    //     }
    //   }
    // },
    sublineClose() {
      this.sublines = '';
      this.stations = '';
      this.recipesfilter = '';
      this.setFilterSubLine('');
      this.setFilterStation('');
      this.setFilterRecipe('');
      this.btnReset();
    },
    stationClose() {
      this.stations = '';
      this.recipesfilter = '';
      this.setFilterStation('');
      this.setFilterRecipe('');
      this.btnReset();
    },
    recipeClose() {
      this.recipesfilter = '';
      this.setFilterRecipe('');
      this.btnReset();
    },
    async btnReset() {
      this.myloadingVariable = true;
      let param = '';
      if (this.sublines && !this.stations && !this.recipesfilter) {
        param += `?query=sublineid=="${this.sublines.id || null}"`;
      }
      if (this.stations && !this.sublines && !this.recipesfilter) {
        param += `?query=stationid=="${this.stations.id || null}"`;
      }
      if (this.recipesfilter && !this.sublines && !this.stations) {
        param += `?query=recipenumber=="${this.recipesfilter.recipenumber || null}"`;
      }
      if (this.sublines && this.stations) {
        param += `?query=sublineid=="${this.sublines.id}"%26%26stationid=="${this.stations.id}"`;
      }
      if (this.stations && this.recipesfilter) {
        param += `?query=stationid=="${this.stations.id}"%26%26recipenumber=="${this.recipesfilter.recipenumber}"`;
      }
      if (this.sublines && this.stations && this.recipesfilter) {
        param += `?query=sublineid=="${this.sublines.id}"%26%26stationid=="${this.stations.id}"%26%26recipenumber=="${this.recipesfilter.recipenumber}"`;
      }
      await this.getRecipeListRecords(param);
      this.myloadingVariable = false;
    },
  },
};
</script>
