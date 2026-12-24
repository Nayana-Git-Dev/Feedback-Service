
import * as cdk from 'aws-cdk-lib';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as ecs from 'aws-cdk-lib/aws-ecs';
import * as elbv2 from 'aws-cdk-lib/aws-elasticloadbalancingv2';
import * as logs from 'aws-cdk-lib/aws-logs';
import { Construct } from 'constructs';

export class FeedbackServiceStack extends cdk.Stack {
  constructor(
    scope: Construct,
    id: string,
    props?: cdk.StackProps,
  ) {
    super(scope, id, props);

    // 1. Create a VPC for the application.
    const vpc = new ec2.Vpc(this, 'FeedbackVpc', {
      maxAzs: 2,
      natGateways: 0,
      subnetConfiguration: [
        {
          name: 'Public',
          subnetType: ec2.SubnetType.PUBLIC,
          cidrMask: 24,
        },
      ],
    });

    // 2. Create an ECS cluster.
    const cluster = new ecs.Cluster(this, 'FeedbackCluster', {
      vpc,
    });

    // 3. Create a CloudWatch log group.
    const logGroup = new logs.LogGroup(this, 'FeedbackLogGroup', {
      logGroupName: '/feedback-service/application',
      retention: logs.RetentionDays.ONE_WEEK,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // 4. Define the Fargate task.
    const taskDefinition = new ecs.FargateTaskDefinition(
      this,
      'FeedbackTaskDefinition',
      {
        cpu: 256,
        memoryLimitMiB: 512,
      },
    );

    // 5. Add the backend container.
    taskDefinition.addContainer('FeedbackContainer', {
      image: ecs.ContainerImage.fromRegistry(
        'public.ecr.aws/docker/library/node:22-alpine',
      ),
      logging: ecs.LogDrivers.awsLogs({
        logGroup,
        streamPrefix: 'feedback',
      }),
      
      portMappings: [
        {
          containerPort: 3000,
          protocol: ecs.Protocol.TCP,
        },
      ],
    });

    // 6. Create the Fargate service.
    const service = new ecs.FargateService(
      this,
      'FeedbackFargateService',
      {
        cluster,
        taskDefinition,
        desiredCount: 1,
        assignPublicIp: true,
        securityGroups: [
          new ec2.SecurityGroup(this, 'FeedbackServiceSecurityGroup', {
            vpc,
            allowAllOutbound: true,
          }),
        ],
      },
    );

    // 7. Create an Application Load Balancer.
    const loadBalancer = new elbv2.ApplicationLoadBalancer(
      this,
      'FeedbackLoadBalancer',
      {
        vpc,
        internetFacing: true,
      },
    );

    const listener = loadBalancer.addListener('HttpListener', {
      port: 80,
      open: true,
    });

    listener.addTargets('FeedbackTargets', {
  port: 3000,
  protocol: elbv2.ApplicationProtocol.HTTP,
  targets: [service],
  healthCheck: {
    path: '/api/feedback',
    healthyHttpCodes: '200-409',
  },
});

    // 8. Export the load balancer URL.
    new cdk.CfnOutput(this, 'FeedbackServiceUrl', {
      value: `http://${loadBalancer.loadBalancerDnsName}`,
      description: 'Feedback Service Load Balancer URL',
    });
  }
}
