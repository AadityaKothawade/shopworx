const routes = [
  {
    path: 'sparepart-inventory',
    component: () => import(/* webpackChunkName: "smg-maintenance-task" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'sparepartInventory',
        component: () => import(/* webpackChunkName: "smg-maintenance-task" */ './views/Inventory.vue'),
      },
      {
        path: 'part/:type',
        name: 'AddSparePart',
        component: () => import(/* webpackChunkName: "smg-maintenance-task" */ './views/AddSparePart.vue'),
        props: true,
      },
    ],
  },
];

export default routes;
