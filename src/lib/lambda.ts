import { InvokeCommand, LambdaClient } from '@aws-sdk/client-lambda';
import type { CollegeApplication, RawCollegeItem } from '@/types/college';

// Module-level client — shared across warm invocations in the same server process.
export const lambdaClient = new LambdaClient({
  region: process.env.AWS_REGION ?? 'us-east-1',
});

/** Validated at call time rather than module init to avoid crashing the dev server on startup. */
export function getFunctionName(): string {
  const name = process.env.COLLEGE_HANDLER_FUNCTION_NAME;
  if (!name) {
    throw new Error(
      'COLLEGE_HANDLER_FUNCTION_NAME is not set. Add it to .env.local (dev) or the Amplify environment (prod).'
    );
  }
  return name;
}

export interface LambdaHandlerResponse {
  statusCode: number;
  body: string; // JSON string
}

/** Invokes the college handler Lambda and returns its parsed response envelope. */
export async function invokeLambda(payload: unknown): Promise<LambdaHandlerResponse> {
  const response = await lambdaClient.send(
    new InvokeCommand({
      FunctionName: getFunctionName(),
      // Payload must be a Buffer of the JSON-encoded event object.
      Payload: Buffer.from(JSON.stringify(payload)),
    })
  );

  if (!response.Payload) {
    throw new Error('Lambda returned an empty payload');
  }

  return JSON.parse(
    Buffer.from(response.Payload).toString('utf-8')
  ) as LambdaHandlerResponse;
}

/** Maps a raw DynamoDB item (as returned by the Lambda) to the typed frontend model. */
export function toCollegeApplication(raw: RawCollegeItem): CollegeApplication {
  return {
    id: raw.SK.replace('COLLEGE#', ''),
    collegeName: raw.collegeName,
    tier: raw.tier as CollegeApplication['tier'],
    status: raw.status as CollegeApplication['status'],
    portalUrl: raw.portalUrl,
    notes: raw.notes,
    createdAt: raw.createdAt,
  };
}
