#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { FeedbackServiceStack } from '../lib/feedback-service-stack';

const app = new cdk.App();

new FeedbackServiceStack(app, 'FeedbackServiceStack', {
  description: 'Infrastructure for Feedback Intake Service',
});