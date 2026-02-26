<template>
  <v-dialog
    persistent
    scrollable
    v-model="dialog"
    max-width="700px"
    transition="dialog-transition"
  >
    <template #activator="{ on, attrs }">
      <v-btn
        outlined
        v-on="on"
        v-bind="attrs"
        :disabled="disabled"
        class="text-none white--text"
      >
        <v-icon left>mdi-plus</v-icon>
        Add building material
      </v-btn>
    </template>
    <v-form ref="form" v-model="isValid">
      <v-card>
        <v-card-title class="title font-weight-regular justify-space-between">
          Building material
          <v-btn icon @click="dialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-card-text v-if="loading">
          Loading...
        </v-card-text>
        <v-card-text v-else>
          <v-row>
            <v-col cols="4" class="my-auto">
              <div class="title">
                Builder SAP No
              </div>
            </v-col>
            <v-col cols="8">
              <v-text-field
                dense
                outlined
                single-line
                v-model="sapno"
                type="number"
                :loading="fetching"
                :rules="sapnoRules"
                hide-details="auto"
                autofocus
                @keyup.enter="addMaterial"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-divider class="my-2"></v-divider>
          <v-row>
            <v-col cols="12">
              <div class="title">
                Building Drum
              </div>
            </v-col>
            <v-col cols="4">
              <div class="title">
                Width
              </div>
              <div>
                <v-text-field
                  dense
                  outlined
                  v-model.number="drumwidth"
                  single-line
                  suffix="mm"
                  hide-details="auto"
                ></v-text-field>
              </div>
            </v-col>
            <v-col cols="4">
              <div class="title">
                Diameter
              </div>
              <div>
                <v-text-field
                  dense
                  outlined
                  single-line
                  v-model.number="drumdia"
                  suffix="mm"
                  hide-details="auto"
                ></v-text-field>
              </div>
            </v-col>
            <v-col cols="4">
              <div class="title">
                Circumference
              </div>
              <div>
                <v-text-field
                  dense
                  outlined
                  single-line
                  v-model.number="drumcircum"
                  suffix="mm"
                  hide-details="auto"
                ></v-text-field>
              </div>
            </v-col>
          </v-row>
          <v-divider class="my-2"></v-divider>
          <template v-if="rawmaterials && rawmaterials.length">
            <v-row>
              <v-col cols="3">
              </v-col>
              <v-col cols="3">
                <div class="title">
                  Specification
                </div>
              </v-col>
              <v-col cols="3">
                <div class="title">
                  Actual
                </div>
              </v-col>
              <v-col cols="3">
                <div class="title">
                  Batch No
                </div>
              </v-col>
            </v-row>
            <v-row v-for="(material, n) in rawmaterials" :key="n">
              <v-col cols="3" class="my-auto py-0">
                <div class="title">
                  {{n}} {{ material.name }}
                </div>
              </v-col>
              <v-col cols="3">
                <v-text-field
                  dense
                  outlined
                  disabled
                  v-model="material.specification"
                  single-line
                  hide-details="auto"
                ></v-text-field>
              </v-col>
              <v-col cols="3">
                <v-text-field
                  dense
                  outlined
                  v-model="material.actual"
                  single-line
                  hide-details="auto"
                ></v-text-field>
              </v-col>
              <v-col cols="3">
                <v-text-field
                  dense
                  outlined
                  v-model="material.batch"
                  single-line
                  hide-details="auto"
                ></v-text-field>
              </v-col>
            </v-row>
          </template>
          <template v-else>
            No raw material provisioned for {{ part }}
          </template>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-btn
            class="text-none"
            block
            :disabled="!rawmaterials || !rawmaterials.length || !isValid"
            color="primary"
            @click="addMaterial"
          >
            Add building material
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-form>
  </v-dialog>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  name: 'AddBuildingMaterial',
  props: ['disabled', 'part', 'buildingMaterial'],
  data() {
    return {
      isValid: false,
      dialog: false,
      fetching: false,
      loading: false,
      rawMaterialList: null,
      sapno: '',
      drumwidth: '',
      drumdia: '',
      drumcircum: '',
      rawmaterials: [],
      sapnoRules: [
        (v) => !!v || 'Required',
        (v) => (v && v.length >= 2 && v.length <= 6 && v >= 0) || 'invalid',
      ],
    };
  },
  methods: {
    ...mapActions('tireBuilding', ['fetchRawMaterials']),
    addMaterial() {
      this.$emit('on-add', {
        sapno: this.sapno,
        drumwidth: this.drumwidth,
        drumdia: this.drumdia,
        drumcircum: this.drumcircum,
        rawmaterials: this.rawmaterials,
      });
      this.dialog = false;
    },
  },
  watch: {
    async dialog(val) {
      if (val) {
        this.loading = true;
        this.rawMaterialList = await this.fetchRawMaterials(this.part);
        this.sapno = this.buildingMaterial.sapno;
        this.drumwidth = this.buildingMaterial.drumwidth;
        this.drumdia = this.buildingMaterial.drumdia;
        this.drumcircum = this.buildingMaterial.drumcircum;
        this.rawmaterials = this.rawMaterialList.map((m) => {
          const material = this.buildingMaterial.rawmaterials.find((mat) => mat.name === m.name);
          return {
            name: m.name,
            specification: m.specification,
            actual: material?.actual || '',
            batch: material?.batch || '',
          };
        });
        this.loading = false;
      }
    },
  },
};
</script>
