<template>
  <v-container fluid style="overflow-y: scroll;" id="app-container">
    <v-row no-gutters>
      <v-col style="width:100px;">
        <div
          class="d-flex align-center"
          v-for="(item, index) in mappedTools"
          v-bind:key="item.key"
          style="height:40px;"
          :style="[index % 2 != 0 ? {'background': '#ddd'} : '']"
        >
          {{item.substationname}}
        </div>
      </v-col>
      <v-col cols="10" style="overflow-x: scroll;">
        <div style="width: 5600px;">
          <v-row no-gutters
              v-for="(items, index) in mappedTools"
              style="height:40px;"
            v-bind:key="items.key"
          >
            <v-col class="d-flex align-center"
              v-for="item in items.data"
              v-bind:key="item.key"
            >
              <div class="text-center"
              style="width: 160px !important;"
              :style="[index % 2 != 0 ? {'background': '#ddd'} : '']">
                <v-row no-gutters>
                  <v-col
                  style="border: 1px solid black; font-weight:bold;">
                    {{item.title}}
                  </v-col>
                  <v-col
                  style="border: 1px solid black; color: green;"
                  :style="[item.requested > item.prepared ? {'background': 'yellow'} : '']">
                    {{item.requested}}
                  </v-col>
                  <v-col
                  style="border: 1px solid black; color: blue;">
                    {{item.prepared}}
                  </v-col>
                </v-row>
              </div>
            </v-col>
          </v-row>
        </div>
      </v-col>
    </v-row>
  </v-container>
</template>
<script>
import { mapGetters, mapState } from 'vuex';

export default {
  name: 'TableView',
  date() {
    return {
      toolChangePrepared: [],
      toolChangeRequest: [],
    };
  },
  computed: {
    ...mapState('toolChange', ['toolChangePrepared', 'toolChangeRequest']),
    ...mapGetters('toolChange', ['mappedTools']),
    temp() {
      return this.mappedTools;
    },
  },
};
</script>
