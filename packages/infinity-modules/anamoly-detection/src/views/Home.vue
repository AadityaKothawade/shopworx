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
    MachineNameFilter, // Register the MachineNameFilter component
    PartFilter,
  },
  data() {
    return {
      chart: null,
      chartoption: {
        chart: {
          type: 'line',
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
      // selectedMachine: '10-BM-200', // Store the selected machine name for filtering
      // selectedPart: 'TRIP HIPS EDGE SX',
      // selectedMold: 'TRIP HIPS EDGE SX',
      connection: null,
      updateInterval: 1000, // Throttle updates to once every second
      lastUpdateTimestamp: 0,
      messageCounter: 0, // Add the message counter
      // customerid: 7,
      // mmcombo: '',
    };
  },
  methods: {
    applyMachineFilter(machine) {
      // Handle the machine name filter here and update the chart data accordingly
      this.selectedMachine = machine;
      this.updateChart(); // Implement this function to update the chart data
    },
    applyPartFilter(part) {
      // Handle the part name filter here and update the chart data accordingly
      this.selectedPart = part;
      this.updateChart(); // Implement this function to update the chart data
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
        // this.messageCounter += 1;
        // console.log('Received messages:', this.messageCounter);
      } catch (error) {
        console.error('Error converting message to JSON:', error);
      }
    },
    sendParamsMessage() {
      // Construct the PARAMS message with the customerid, selectedMachine, and selectedPart
      const paramsMessage = {
        type: 'PARAMS',
        customerid: this.customerid,
        machine: this.selectedMachine,
        part: this.selectedPart,
        mold: this.selectedMold,
      };

      // Send the PARAMS message to the server
      this.sendMessage(paramsMessage);

      console.log('Sent PARAMS message:', paramsMessage);
    },
  },

  created() {
    console.log('Starting connection to WebSocket Server');
    this.connection = new WebSocket('ws://192.168.1.9:9876');

    this.connection.onmessage = (event) => {
      try {
        console.log(event);
        console.log('Received message:', event.data);
        this.messageCounter += 1;
        console.log('Total Received messages:', this.messageCounter);

        if (event.data === 'CMD,SENDPARAMS') {
        // Construct and send the PARAMS message
          // this.sendParamsMessage();

          return; // Exit the callback to avoid further processing
        }

        // Assuming the message is JSON
        const messageData = JSON.parse(event.data);
        console.info(typeof messageData);

        const series = this.chart.series[0];

        // Determine if we need to shift the series
        const shift = series.data.length > 200;
        console.log('Shifting:', shift);

        // Clear existing data in the series
        // series.setData([], false);

        const point = {
          x: messageData.cyclestarttime,
          y: messageData.cycletimeduration,
          marker: {
            enabled: messageData.cyctmdur_anomaly,
            symbol: 'circle',
            fillColor: 'red',
          },
        };
        this.chart.series[0].addPoint(point, true, shift);

        // Redraw the chart after adding all points
        // this.chart.redraw();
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
      // Implement reconnection logic if necessary
      // setTimeout(() => {
      //   this.created(); // Reattempt connection
      // }, 5000); // 5 seconds delay
    };
  },

  mounted() {
    this.$nextTick(() => {
      this.chart = this.$refs.adChart.chart;

      // // As a test, directly modify data
      // this.chartoption.series[0].data = [
      //   { x: Date.now(), y: 50, marker: { enabled: true, symbol: 'circle', fillColor: 'red' } },
      // // Add more data points as needed
      // ];

      this.chart.redraw();
    });
  },
};
</script>

<style scoped>
/* Add styles for the filter components */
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
  /* min-height: 800px; */
  margin: 0em 8em;
}
</style>
