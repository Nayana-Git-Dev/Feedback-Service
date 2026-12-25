
import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';

import { FeedbackServiceStack } from '../lib/feedback-service-stack';

test('Feedback service infrastructure is created correctly', () => {
    const app = new cdk.App();

    const stack = new FeedbackServiceStack(
        app,
        'FeedbackServiceTestStack',
    );

    const template = Template.fromStack(stack);

    // Verify Lambda configuration.
    template.resourceCountIs('AWS::Lambda::Function', 1);

    template.hasResourceProperties('AWS::Lambda::Function', {
        Runtime: 'nodejs22.x',
        MemorySize: 512,
        Timeout: 15,
    });

    // Verify API Gateway.
    template.resourceCountIs('AWS::ApiGateway::RestApi', 1);
    template.resourceCountIs('AWS::ApiGateway::Method', 7);

    // Verify CloudWatch logging.
    template.resourceCountIs('AWS::Logs::LogGroup', 1);
});
