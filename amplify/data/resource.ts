import { RemovalPolicy } from 'aws-cdk-lib';
import { AttributeType, BillingMode, Table } from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';

/**
 * Factory for the PrepPilot single-table.
 * Call from backend.ts after `backend.createStack(...)` to get a scoped CDK Stack.
 */
export function createPrepPilotTable(scope: Construct): Table {
  return new Table(scope, 'PrepPilotTable', {
    // PK + SK form the composite primary key for every entity in the table.
    partitionKey: { name: 'PK', type: AttributeType.STRING },
    sortKey: { name: 'SK', type: AttributeType.STRING },

    // PAY_PER_REQUEST: no capacity planning needed; ideal for unpredictable workloads.
    billingMode: BillingMode.PAY_PER_REQUEST,

    // RETAIN keeps the table alive when the CDK stack is deleted — prevents accidental data loss.
    removalPolicy: RemovalPolicy.RETAIN,
  });
}
