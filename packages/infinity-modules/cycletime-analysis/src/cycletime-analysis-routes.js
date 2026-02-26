const routes = [
  {
    path: 'cycletime-analysis',
    name: 'cycletimeAnalysis',
    component: () => import(/* webpackChunkName: "cycletime-analysis" */ './views/CycletimeAnalysis.vue'),
  },
];

export default routes;
