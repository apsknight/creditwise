import { defineBackend } from '@aws-amplify/backend';
import { auth } from './auth/resource';
import { data } from './data/resource';
import { creditWise } from './functions/credit-wise/resource';
import { RestApi, LambdaIntegration } from 'aws-cdk-lib/aws-apigateway';

const backend = defineBackend({
  auth,
  data,
  creditWise,
});

const api = new RestApi(backend.stack, 'creditwise-api', {
  restApiName: 'creditwise-api',
  defaultCorsPreflightOptions: {
    allowOrigins: ['https://main.d2muqoiup63lju.amplifyapp.com'],
    allowMethods: ['*'],
    allowHeaders: ['*'],
  },
});

api.root.addResource('recommend').addMethod('POST', new LambdaIntegration(backend.creditWise.resources.lambda));