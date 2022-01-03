<template>
  <v-container fluid style="overflow-y: scroll;" id="app-container">
    <v-row no-gutters>
      <v-col style="width:100px;">
        <!-- <div  style="height:40px;"
        >
        </div> -->
        <div
          class="d-flex align-center"
          v-for="item in toolChangePrepared"
          v-bind:key="item.key"
          style="height:40px;"
        >
          {{item.description}}
        </div>
      </v-col>
      <v-col cols="10" style="overflow-x: scroll;">
          <div style="width: 5600px;">
        <v-row no-gutters
          style="height:40px;"
            v-for="item in toolChangePrepared"
          v-bind:key="item.key"
        >
          <v-col class="d-flex align-center"
            v-for="item in temp"
            v-bind:key="item.key"
          >
            <div class="text-center"
            style="width: 160px !important;">
              <v-row no-gutters>
                <v-col
                style="border: 1px solid black;">
                  {{item.title}}
                </v-col>
                <v-col
                style="border: 1px solid black;">
                  {{item.requested}}
                </v-col>
                <v-col
                style="border: 1px solid black;">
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
import { mapState } from 'vuex';

export default {
  name: 'tableView1',
  date() {
    return {
      toolChangePrepared: [],
      toolChangeRequest: [],
    };
  },
  computed: {
    ...mapState('toolChange', ['toolChangePrepared', 'toolChangeRequest']),
    temp() {
      const temp1 = [];
      for (let i = 0; i < 32;) {
        temp1.push({ title: `T${(i + 1)}`, requested: i, prepared: i });
        i += 1;
      }
      return temp1;
    },
    toolTitle() {
      const toolTitle1 = [];
      for (let i = 0; i < 32;) {
        toolTitle1.push({ title: `T${(i + 1)}` });
        i += 1;
      }
      return toolTitle1;
    },
  },
};
</script>
