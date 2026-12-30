'use strict';

class FiltraZapApi {
  constructor() {
    this.name = 'filtraZapApi';
    this.displayName = 'FiltraZap Cloud API';
    this.documentationUrl = 'https://filtrazap.top/api-docs';
    this.properties = [
      {
        displayName: 'API Key (fz_test_ Free Sandbox or fz_live_ Production)',
        name: 'apiKey',
        type: 'string',
        typeOptions: { password: true },
        default: '',
        required: true,
        description: 'Generate your free fz_test_ or fz_live_ key at https://filtrazap.top/integracoes-api.html'
      }
    ];
    this.authenticate = {
      type: 'generic',
      properties: {
        headers: {
          'X-API-Key': '={{$credentials.apiKey}}'
        }
      }
    };
    this.test = {
      request: {
        baseURL: 'https://filtrazap.top',
        url: '/api/v1/quota',
        method: 'GET'
      }
    };
  }
}

module.exports = { FiltraZapApi };
