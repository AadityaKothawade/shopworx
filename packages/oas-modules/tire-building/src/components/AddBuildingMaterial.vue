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
        <v-card-text>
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
                hide-details="auto"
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
                  suffix="mm"
                  hide-details="auto"
                ></v-text-field>
              </div>
            </v-col>
          </v-row>
          <v-divider class="my-2"></v-divider>
          <v-row>
            <v-col cols="3" class="my-auto">
              <div class="title">
                0 Bead
              </div>
            </v-col>
            <v-col cols="3">
              <div class="title">
                Specification
              </div>
              <div>
                <v-text-field
                  dense
                  outlined
                  single-line
                  hide-details="auto"
                ></v-text-field>
              </div>
            </v-col>
            <v-col cols="3">
              <div class="title">
                Actual
              </div>
              <div>
                <v-text-field
                  dense
                  outlined
                  single-line
                  hide-details="auto"
                ></v-text-field>
              </div>
            </v-col>
            <v-col cols="3">
              <div class="title">
                Batch No
              </div>
              <div>
                <v-text-field
                  dense
                  outlined
                  single-line
                  hide-details="auto"
                ></v-text-field>
              </div>
            </v-col>
          </v-row>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-btn class="text-none" block color="primary">Add building material</v-btn>
        </v-card-actions>
      </v-card>
    </v-form>
  </v-dialog>
</template>

<script>
export default {
  name: 'AddBuildingMaterial',
  props: ['disabled'],
  data() {
    return {
      isValid: false,
      saving: false,
      dialog: false,
      loading: false,
    };
  },
};
</script>
