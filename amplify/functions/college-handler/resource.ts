import { defineFunction } from '@aws-amplify/backend';

// Amplify Gen 2 wraps a CDK Lambda Function and manages bundling via esbuild.
export const collegeHandler = defineFunction({
  name: 'college-handler',

  // entry defaults to './handler.ts' relative to this file — explicit for clarity.
  entry: './handler.ts',

  // Node.js 22 LTS — matches the runtime available in @aws-amplify/backend-function.
  runtime: 22,

  // 128 MB is sufficient for lightweight DynamoDB CRUD; increase if adding heavy processing.
  memoryMB: 128,

  // 10-second timeout; DynamoDB SDK calls should resolve well under 1 s on warm paths.
  timeoutSeconds: 10,
});
