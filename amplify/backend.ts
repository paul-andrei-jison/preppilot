import { defineBackend } from '@aws-amplify/backend';
import { createPrepPilotTable } from './data/resource';
import { collegeHandler } from './functions/college-handler/resource';

// defineBackend registers Amplify resources and synthesises the CDK app.
// Each key becomes a typed property on the returned `backend` object.
export const backend = defineBackend({
  collegeHandler,
});

// createStack allocates a dedicated CDK Stack for custom (non-Amplify-managed) resources.
// Keeping the DynamoDB table in its own stack makes it easier to manage lifecycle separately.
const dataStack = backend.createStack('PrepPilotDataStack');
const prepPilotTable = createPrepPilotTable(dataStack);

// grantReadWriteData attaches an IAM policy to the Lambda's execution role, allowing
// all DynamoDB read (GetItem, Query, Scan, …) and write (PutItem, UpdateItem, …) operations.
prepPilotTable.grantReadWriteData(backend.collegeHandler.resources.lambda);

// Inject the physical table name at deploy time so handler.ts can resolve it at runtime.
backend.collegeHandler.addEnvironment('TABLE_NAME', prepPilotTable.tableName);
