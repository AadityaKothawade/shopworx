const routes = [
  {
    path: 'material-fault-analysis',
    name: 'materialFaultAnalysis',
    component: () => import(/* webpackChunkName: "material-fault-analysis" */ './views/MaterialFaultAnalysis.vue'),
  },
];

export default routes;
