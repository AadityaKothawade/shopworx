<template>
    <v-container>
        <v-row>
            <strong>{{ selectedModule }}</strong>
        </v-row>
        <v-row>
            <v-col cols="6" v-for="index in 2" :key="index">
                <v-row>
                    <v-col cols="1" v-if="index%2===0"></v-col>
                    <v-col cols="2"><strong>{{$t('cellNumber')}}</strong></v-col>
                    <v-col cols="5"><strong>{{$t('barcode')}}</strong></v-col>
                    <v-col cols="4"><strong>{{$t('gear')}}</strong></v-col>
                    <v-col cols="1" v-if="index%2!==0"></v-col>
                </v-row>
            </v-col>
        </v-row>
        <v-row class="pa-0 ma-0">
            <v-col cols="6" class="pa-0 ma-0" v-for="index in rowNo" :key="index">
                <v-row class="pa-0 ma-0">
                    <v-col cols="1" v-if="index%2===0"></v-col>
                    <v-col cols="2"><strong>{{ String(index).padStart(3, '0') }}</strong></v-col>
                    <v-col cols="5"><strong>
                        <v-text-field outlined dense></v-text-field></strong></v-col>
                    <v-col cols="4"><strong>
                        <v-text-field outlined dense></v-text-field></strong></v-col>
                        <v-col cols="1" v-if="index%2!==0"></v-col>
                </v-row>
            </v-col>
        </v-row>
    </v-container>
</template>

<script>
export default {
  name: 'cell-scanning-table',
  props: {
    selectedModule: {
      type: String,
      default: 'Module',
    },
    rowNo: {
      type: Number,
      default: 25,
    },
  },
  data() {
    return {
      select: null,
    };
  },
  mounted() {
  },
  methods: {
  },
};
</script>
