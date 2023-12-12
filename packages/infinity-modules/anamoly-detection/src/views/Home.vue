<template>
  <div class="highcharts-figure">
    <!-- Use the 'MachineNameFilter' component to filter machine names -->
    <MachineNameFilter @filter-machine="applyMachineFilter" class="filter-component" />

    <PartFilter @filter-part="applyPartFilter" class="filter-component" />

    <highcharts v-if="chartoption" :options="chartoption" ref="adChart"
    :style="`height: 450px; width: auto;`"></highcharts>
  </div>
</template>

<script>
import jsonData from '../dummy-data/highchart-data.json'; // Import your JSON data
import MachineNameFilter from '../components/machine-name-filter.vue'; // Import the MachineNameFilter component
import PartFilter from '../components/part-filter.vue';

export default {
  props: {
    scale: {
      type: Number,
      default: 2,
    },
  },
  components: {
    MachineNameFilter,
    PartFilter,
  },
  data() {
    return {
      chart: null,
      chartoption: {
        chart: {
          type: 'spline',
          animation: false,
          zoomType: 'xy',
        },
        title: {
          text: 'Cycle Time Duration Anomaly',
        },
        exporting: {
          enabled: true,
          buttons: {
            contextButton: {
              menuItems: ['downloadPNG', 'downloadJPEG', 'downloadPDF', 'downloadSVG', 'separator', 'downloadCSV', 'downloadXLS'],
            },
          },
        },
        xAxis: {

          type: 'datetime',
          tickPixelInterval: 150,
          maxPadding: 0.1,
          labels: {
            format: '{value:%Y-%m-%d %H:%M:%S}',
          },
        },
        yAxis: {
          title: {
            text: 'Cycle Time Duration',
          },
          min: 30,
          max: 40,
        },
        plotOptions: {
          line: {
            animation: false,
          },
        },
        series: [
          {
            name: 'Anomalies',
            data: [],
            tooltip: {
              pointFormat: 'Cycle Start Time: {point.x:%Y-%m-%d %H:%M:%S}<br>Cycle Time Duration: {point.y}',
            },
          },
        ],
      },
      connection: null,
      updateInterval: 1000,
      lastUpdateTimestamp: 0,
      messageCounter: 0,
      windowSize: 200,
    };
  },
  methods: {
    applyMachineFilter(machine) {
      this.selectedMachine = machine;
      this.updateChart();
    },
    applyPartFilter(part) {
      this.selectedPart = part;
      this.updateChart();
    },
    updateChart() {
    // Throttle updates
      const currentTime = Date.now();
      if (currentTime - this.lastUpdateTimestamp < this.updateInterval) {
        return;
      }

      // Update the last update timestamp
      this.lastUpdateTimestamp = currentTime;

      // Implement the logic to update the chart data based on the selected machine name
      // You can use 'this.selectedMachine' to filter the data
      // Update this.chartoption.series[0].data with the filtered data

      // Example: Filter data based on the selected machine (replace with your logic)
      const data = jsonData.filter((item) => item.machinename === this.selectedMachine
      && item.partname === this.selectedPart);
      data.sort((a, b) => a.cyclestarttime - b.cyclestarttime);

      // Paginate the data - show only a subset of the data
      const maxDataPoints = 500; // Adjust this based on your performance needs
      const paginatedData = data.slice(0, maxDataPoints);

      this.chartData = paginatedData.map((item) => ({
        x: item.cyclestarttime,
        y: item.cycletimeduration,
        marker: {
          enabled: item.cyctmdur_anomaly,
          symbol: 'circle',
          fillColor: 'red',
        },
      }));

      this.chartoption.series[0].data = this.chartData;

      // Redraw the chart after updating the data
      this.$refs.adChart.chart.redraw();
    },
    sendMessage(message) {
      try {
        const jsonString = JSON.stringify(message);
        console.log('Sending message:', jsonString);
        this.connection.send(jsonString);
      } catch (error) {
        console.error('Error converting message to JSON:', error);
      }
    },
    sendParamsMessage() {
      const paramsMessage = {
        type: 'PARAMS',
        customerid: this.customerid,
        machine: this.selectedMachine,
        part: this.selectedPart,
        mold: this.selectedMold,
      };

      this.sendMessage(paramsMessage);

      console.log('Sent PARAMS message:', paramsMessage);
    },
  },

  created() {
    console.log('Starting connection to WebSocket Server');
    this.connection = new WebSocket('ws://192.168.1.9:9876');

    this.connection.onmessage = (event) => {
      try {
        // console.log(event);
        console.log('Received message:', event.data);
        this.messageCounter += 1;
        console.log('Total Received messages:', this.messageCounter);

        const messageData = JSON.parse(event.data);

        let point = {};
        point = {
          x: messageData.cyclestarttime,
          y: messageData.cycletimeduration,
          marker: {
            enabled: messageData.cyctmdur_anomaly,
            symbol: 'circle',
            fillColor: 'red',
          },
        };
        if (this.chart.series[0].data.length < this.windowSize) {
          this.chart.series[0].addPoint(point, true, false);
        } else {
          this.chart.series[0].addPoint(point, true, true);
        }
        // console.log('SERIES POINTS', this.chart.series[0].data.length);
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
      }
    };

    this.connection.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    this.connection.onopen = () => {
      console.log('Successfully connected to the echo WebSocket server...');
    };

    this.connection.onclose = (event) => {
      console.log('Connection closed:', event);
    };
  },

  mounted() {
    this.$nextTick(() => {
      this.chart = this.$refs.adChart.chart;
      this.chart.redraw();
    });
  },
};
</script>

<style scoped>
.filter-component {
  margin: 10px;
  padding: 10px;
  background-color: #f2f2f2;
  border-radius: 5px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: inline-block;
  transition: background-color 0.3s ease-in-out;
}

.filter-component:hover {
  background-color: #e0e0e0;
}

.highcharts-figure {
  min-width: auto;
  max-width: auto;
  margin: 0em 8em;
}
</style>
