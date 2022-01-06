const chartoptions = {
  chart: {
    renderTo: 'container',
    type: 'bar',
  },
  title: {
    text: '',
  },
  tooltip: {
    shared: true,
  },
  xAxis: {
    type: 'category',
    crosshair: true,
  },
  yAxis: {
    title: {
      text: '',
    },
    plotLines: [{
      value: 1.5,
      zIndex: 4,
      color: 'red',
      width: 2,
      label: {
        text: 'Target cycle time',
        align: '',
        style: {
          color: 'red',
        },
      },
    }, {
      value: 1.1,
      color: 'green',
      width: 2,
      zIndex: 4,
      label: {
        text: 'Takt time',
        align: '',
        style: {
          color: 'red',
        },
      },
    }],
  },
  series: [{
    name: 'Duration',
    zIndex: 0,
    color: 'yellow',
    data: [{
      y: 1.56,
      color: 'grey',
      name: 'CR01 OP100',
    }, {
      y: 1.1,
      name: 'CR02 OP100',
    }, {
      y: 0.9,
      name: 'CR03 OP100',
    }, {
      y: 1.7,
      color: 'grey',
      name: 'CR04 OP100',
    }, {
      y: 0.6,
      name: 'CR05 OP100',
    }, {
      y: 1,
      name: 'CR06 OP100',
    }, {
      y: 0.9,
      name: 'CR07 OP100',
      drilldown: 'CR07 OP100',
    }],
  }],
};

export default chartoptions;
