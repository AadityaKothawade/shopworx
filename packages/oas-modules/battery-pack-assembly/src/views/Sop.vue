<template>
  <v-flex>
    <v-card class="pa-1">
      <v-card-title>
        <strong>{{ title }}</strong>
        </v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        <v-row>
          <v-col cols="8">
            <table>
              <tr>
                <th>Company</th>
                <th>Contact</th>
                <th>Country</th>
              </tr>
              <tr>
                <td>Alfreds Futterkiste</td>
                <td>Maria Anders</td>
                <td>Germany</td>
              </tr>
              <tr>
                <td>Centro comercial Moctezuma</td>
                <td>Francisco Chang</td>
                <td>Mexico</td>
              </tr>
            </table>
          </v-col>
          <v-col cols="4">
            <v-col cols="12" v-for="image in imageList" :key="image">
                <div>
                  <v-img :src=image>
                  </v-img>
                </div>
              </v-col>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-flex>
</template>
<script>

export default {
  name: 'sop',
  props: {
    title: String,
    imageList: Array,
  },
};
</script>
<style scoped>
table {
  font-family: arial, sans-serif;
  border-collapse: collapse;
  width: 100%;
}

td, th {
  border: 1px solid #dddddd;
  text-align: left;
  padding: 8px;
}
</style>
