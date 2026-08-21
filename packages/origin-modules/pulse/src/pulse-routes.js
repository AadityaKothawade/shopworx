const routes = [
  {
    path: '/pulse',
    name: 'pulse',
    component: () => import(/* webpackChunkName: "pulse" */ './views/Index.vue'),
  },
];

export default routes;
