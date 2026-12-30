'use strict';

class FiltraZap {
  constructor() {
    this.description = {
      displayName: 'FiltraZap WhatsApp Validator',
      name: 'filtraZap',
      icon: 'file:filtrazap.svg',
      group: ['transform'],
      version: 1,
      subtitle: '={{$parameter["operation"]}}',
      description: 'Verify active WhatsApp numbers in the cloud without QR Code (prevents Meta Error 131026 & SIM bans)',
      defaults: {
        name: 'FiltraZap'
      },
      inputs: ['main'],
      outputs: ['main'],
      credentials: [
        {
          name: 'filtraZapApi',
          required: true
        }
      ],
      properties: [
        {
          displayName: 'Operation',
          name: 'operation',
          type: 'options',
          noDataExpression: true,
          options: [
            {
              name: 'Verify WhatsApp Number(s)',
              value: 'verify',
              description: 'Check if one or multiple phone numbers have an active WhatsApp account',
              action: 'Verify WhatsApp numbers'
            },
            {
              name: 'Get Account Quota',
              value: 'quota',
              description: 'Inspect remaining daily and plan credits on FiltraZap Cloud',
              action: 'Get account quota'
            }
          ],
          default: 'verify'
        },
        {
          displayName: 'Phone Number(s)',
          name: 'numbers',
          type: 'string',
          default: '',
          required: true,
          displayOptions: {
            show: {
              operation: ['verify']
            }
          },
          placeholder: '5511999998888 or comma/newline-separated list',
          description: 'Single phone number or comma/newline-separated batch of phone numbers to verify'
        },
        {
          displayName: 'Default Country Code (DDI)',
          name: 'countryCode',
          type: 'string',
          default: '55',
          displayOptions: {
            show: {
              operation: ['verify']
            }
          },
          description: 'Default country code applied when numbers omit international prefix'
        }
      ]
    };
  }

  async execute() {
    const items = this.getInputData();
    const returnData = [];
    const credentials = await this.getCredentials('filtraZapApi');

    for (let i = 0; i < items.length; i++) {
      try {
        const operation = this.getNodeParameter('operation', i);
        if (operation === 'verify') {
          const rawNumbers = this.getNodeParameter('numbers', i, '');
          const countryCode = this.getNodeParameter('countryCode', i, '55');
          const parsedList = Array.isArray(rawNumbers)
            ? rawNumbers.map(String)
            : String(rawNumbers).split(/[\r\n,;]+/).map(s => s.trim()).filter(Boolean);

          const response = await this.helpers.httpRequest({
            method: 'POST',
            url: 'https://filtrazap.top/api/v1/verify',
            headers: {
              'X-API-Key': credentials.apiKey,
              'Content-Type': 'application/json'
            },
            body: {
              numbers: parsedList,
              countryCode
            },
            json: true
          });

          const first = Array.isArray(response.results) && response.results.length === 1
            ? response.results[0]
            : null;

          returnData.push({
            json: Object.assign(
              {},
              response,
              first ? { phone: first.phone, exists: first.exists, status: first.status } : {}
            ),
            pairedItem: { item: i }
          });
        } else {
          const quotaResp = await this.helpers.httpRequest({
            method: 'GET',
            url: 'https://filtrazap.top/api/v1/quota',
            headers: {
              'X-API-Key': credentials.apiKey
            },
            json: true
          });
          returnData.push({
            json: quotaResp,
            pairedItem: { item: i }
          });
        }
      } catch (error) {
        if (this.continueOnFail()) {
          returnData.push({ json: { error: error.message }, pairedItem: { item: i } });
          continue;
        }
        throw error;
      }
    }

    return [returnData];
  }
}

module.exports = { FiltraZap };
