const routes = [
  {
    path: 'equipment-stop-breakdown',
    name: 'equipmentStopBreakdown',
    component: () => import(/* webpackChunkName: "equipment-stop-breakdown" */ './views/EquipmentStopBreakdown.vue'),
  },
];

export default routes;
