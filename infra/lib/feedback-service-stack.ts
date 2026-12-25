
import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as logs from 'aws-cdk-lib/aws-logs';
import { Construct } from 'constructs';
import * as path from 'node:path';

export class FeedbackServiceStack extends cdk.Stack {
  constructor(
    scope: Construct,
    id: string,
    props?: cdk.StackProps,
  ) {
    super(scope, id, props);

    // 1. Create a CloudWatch log group.
    const logGroup = new logs.LogGroup(this, 'FeedbackLogGroup', {
      retention: logs.RetentionDays.ONE_WEEK,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // 2. Create a Lambda function for the NestJS backend.
    const feedbackFunction = new nodejs.NodejsFunction(
      this,
      'FeedbackFunction',
      {
        runtime: lambda.Runtime.NODEJS_22_X,
        entry: path.join(
          __dirname,
          '../../backend/src/lambda.ts',
        ),
        handler: 'handler',
        memorySize: 512,
        timeout: cdk.Duration.seconds(15),
        logGroup,
        environment: {
          NODE_ENV: 'development',
        },
        bundling: {
          externalModules: [
            'class-transformer',
            'class-validator',
            '@nestjs/microservices',
            '@nestjs/websockets',
          ],
        },
      },
    );

    // 3. Create an API Gateway REST API.
    const api = new apigateway.RestApi(this, 'FeedbackApi', {
      restApiName: 'Feedback Intake Service API',
      description: 'API for submitting and retrieving feedback',
      deployOptions: {
        stageName: 'prod',
      },
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: ['GET', 'POST', 'OPTIONS'],
        allowHeaders: ['Content-Type'],
      },
    });

    // 4. Connect API Gateway to Lambda.
    const integration = new apigateway.LambdaIntegration(
      feedbackFunction,
    );

    const feedbackResource = api.root.addResource('api')
      .addResource('feedback');

    feedbackResource.addMethod('POST', integration);
    feedbackResource.addMethod('GET', integration);

    feedbackResource.addResource('{id}')
      .addMethod('GET', integration);

    // 5. Export the API URL.
    new cdk.CfnOutput(this, 'FeedbackApiUrl', {
      value: api.url,
      description: 'Feedback Intake Service API URL',
    });
  }
}
