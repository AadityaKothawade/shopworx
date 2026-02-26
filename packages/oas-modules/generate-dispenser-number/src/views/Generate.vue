<template>
  <v-container>
    <v-card rounded>
      <v-card-text>
        <v-row>
          <v-col cols="4">
            <v-text-field
              dense
              outlined
              v-model="dispenserNumber"
              :label="$t('generateDispenserNumber.dispenserNumber')"
              append-icon="mdi-barcode"
            />
          </v-col>
          <v-spacer></v-spacer>
          <v-col cols="2">
            <v-btn
            color="primary"
            @click="generateDispenserNumber">
              {{ $t('generateDispenserNumber.generateCode')}}
            </v-btn>
          </v-col>
          <v-col cols="2">
            <v-btn
            color="error"
            @click="setDispenserNumber(null)">
              {{ $t('reset')}}
            </v-btn>
          </v-col>
        </v-row>
        <v-row v-if="dispenserNumber !== null">
          <v-col cols="8">
            <svg id="barcode"></svg>
          </v-col>
          <v-spacer></v-spacer>
          <v-col cols="2" class="mt-10">
            <v-btn
            :disabled="dispenserNumber === null"
            color="success"
            @click="printBarcode">
              {{ $t('generateDispenserNumber.print')}}
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import { mapState, mapActions, mapMutations } from 'vuex';
import JsBarcode from 'jsbarcode';
import { setTimeout } from 'timers';

export default {
  name: 'Generate',
  data() {
    return {
    };
  },
  async created() {
    await this.fetchInitialMachine();
  },
  computed: {
    ...mapState('generate-dispenser-number', ['loading', 'dispenserNumber']),
  },
  methods: {
    ...mapActions('generate-dispenser-number', [
      'generateDispenserNumber',
      'fetchInitialMachine',
      'upsertDispenserNumber',
    ]),
    ...mapMutations('generate-dispenser-number', ['setDispenserNumber']),
    async printBarcode() {
      const upsert = await this.upsertDispenserNumber();
      if (upsert) {
        // TODO - Print Barcode function
        // const printContents = document.getElementById('barcode').outerHTML;
        // const originalContents = document.body.innerHTML;
        // document.body.innerHTML = printContents;
        // window.print();
        // document.body.innerHTML = originalContents;
        const printContent = document.getElementById('barcode');
        const WinPrint = window.open('', '', 'width=900,height=650');
        WinPrint.document.write(printContent.outerHTML);
        WinPrint.document.close();
        WinPrint.focus();
        WinPrint.print();
        setTimeout(() => {
          WinPrint.close();
        }, 2000);
      }
    },
  },
  watch: {
    dispenserNumber(val) {
      if (val) {
        setTimeout(() => {
          const element = document.getElementById('barcode');
          JsBarcode(element, val);
        }, 200);
      }
    },
  },
};
</script>
