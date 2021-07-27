const routes = [
  {
    path: 'home',
    name: 'oasHome',
    component: () => import(/* webpackChunkName: "oas-home" */ './views/OasHome.vue'),
  },
];

export default routes;
