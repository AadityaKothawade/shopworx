<template>
  <v-card flat class="transparent" style="height:100%">
    <v-card-title
      class="justify-space-between white--text"
      :class="theme.isDark ? 'secondary' : 'primary'"
    >
      10-16.5 / 12 PR HASKZ HERCULES
      <v-btn
        outlined
        class="text-none white--text"
      >
        <v-icon left>mdi-plus</v-icon>
        Add building material
      </v-btn>
    </v-card-title>
    <v-card-text class="px-0 mt-2" :style="`height: calc(100% - ${cardHeight});`">
      <v-row>
        <v-col cols="8">
          <v-row class="pl-4">
            <v-col cols="4" class="my-auto">
              <div class="title">
                MBD
              </div>
            </v-col>
            <v-col cols="8">
              <v-text-field
                dense
                outlined
                disabled
                value="MBD-01"
                single-line
                hide-details="auto"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-divider class="my-2"></v-divider>
          <v-row class="pl-4">
            <v-col cols="4" class="my-auto">
              <div class="title">
                ENTER TIRE SERIAL NO
              </div>
            </v-col>
            <v-col cols="2">
              <v-text-field
                dense
                outlined
                value="21"
                single-line
                hide-details="auto"
              ></v-text-field>
            </v-col>
            <v-col cols="2">
              <v-text-field
                dense
                outlined
                value="183"
                single-line
                hide-details="auto"
              ></v-text-field>
            </v-col>
            <v-col cols="2">
              <v-text-field
                dense
                outlined
                value="F"
                single-line
                hide-details="auto"
              ></v-text-field>
            </v-col>
            <v-col cols="2">
              <v-text-field
                dense
                outlined
                value="0002"
                single-line
                hide-details="auto"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-divider class="my-2"></v-divider>
          <v-row class="pl-4">
            <v-col cols="4" class="my-auto">
              <div class="title">
                CARCASS CODE
              </div>
            </v-col>
            <v-col cols="8">
              <v-text-field
                dense
                outlined
                disabled
                value="CA.01.X"
                single-line
                hide-details="auto"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-divider class="my-2"></v-divider>
          <v-row class="pl-4">
            <v-col cols="4" class="my-auto">
              <div class="title">
                WEIGHT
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
          <v-divider class="mt-2"></v-divider>
        </v-col>
        <v-col cols="4" class="my-auto">
          <v-card flat dark :class="theme.isDark ? 'secondary' : 'primary'">
            <v-card-title>
              CARCASS WEIGHT (KG)
            </v-card-title>
            <v-card-text class="title text-center">
              <v-row>
                <v-col cols="6">
                  <v-row no-gutters>
                    <v-col cols="6">
                      MIN
                    </v-col>
                    <v-col cols="6">
                      17.21
                    </v-col>
                    <v-col cols="6">
                      AVG
                    </v-col>
                    <v-col cols="6">
                      17.36
                    </v-col>
                    <v-col cols="6">
                      MAX
                    </v-col>
                    <v-col cols="6">
                      17.51
                    </v-col>
                  </v-row>
                </v-col>
                <v-col cols="6" class="my-auto">
                  <v-chip label class="title" color="success" text-color="white">
                    ACT &nbsp;&nbsp;17.54
                  </v-chip>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="4">
          <v-btn block depressed>Clear</v-btn>
        </v-col>
        <v-col cols="4">
          <v-btn block depressed class="primary">Submit</v-btn>
        </v-col>
        <v-col cols="4">
          <v-btn block depressed class="success">New cycle</v-btn>
        </v-col>
      </v-row>
    </v-card-text>
    <v-card-actions v-if="alert.show">
      <v-alert
        text
        border="left"
        outlined
        width="100%"
        type="success"
      >
        Alert
      </v-alert>
    </v-card-actions>
  </v-card>
</template>

<script>
export default {
  name: 'BuildingCycle',
  inject: ['theme'],
  data() {
    return {
      cardHeight: '52px',
      alert: {
        show: true,
      },
    };
  },
  computed: {
    id() {
      return this.$route.params.id;
    },
  },
  watch: {
    alert: {
      immediate: true,
      handler() {
        if (this.alert.show) {
          this.cardHeight = '142px';
        } else {
          this.cardHeight = '52x';
        }
      },
    },
  },
};
</script>
