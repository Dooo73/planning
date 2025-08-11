const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('api', {
  baseUrl: () => `http://localhost:${process.env.PORT || 3000}/api`
});
