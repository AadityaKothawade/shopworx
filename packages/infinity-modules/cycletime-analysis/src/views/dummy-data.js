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
    categories: [
      'CR01 OP100',
      'CR02 OP100',
      'CR03 OP100',
      'CR04 OP100',
      'CR05 OP100',
      'CR06 OP100',
      'CR07 OP100',
      'CR08 OP100',
      'CR09 OP100',
      'CR010 OP100',
    ],
    crosshair: true,
  },
  yAxis: {
    title: {
      text: '',
    },
    plotLines: [{
      value: 200,
      color: 'red',
      width: 2,
      label: {
        text: '',
        align: 'center',
        style: {
          color: 'red',
        },
      },
    }, {
      value: 250,
      color: 'green',
      width: 2,
      label: {
        text: '',
        align: 'center',
        style: {
          color: 'red',
        },
      },
    }],
  },
  series: [{
    name: 'Duration',
    color: '#212121',
    type: 'column',
    zIndex: 2,
    data: [300, 240, 200, 200, 200, 200, 200, 200, 100, 100],
  }],
};

export default chartoptions;
