const chartoptions = {
  chart: {
    renderTo: 'container',
    type: 'column',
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
    categories: ['OP10', 'OP20', 'OP30', 'OP40', 'OP50', 'OP60', 'OP70', 'OP80', 'OP90', 'OP100'],
  },
  yAxis: {
    title: {
      text: 'Quality',
    },
  },
  series: [{
    name: 'Material fault',
    zIndex: 0,
    data: [1, 3, 0, 0, 4, 2, 3, 0, 5, 4],
  }],
};

export default chartoptions;
