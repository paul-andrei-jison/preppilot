import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Shape of every college row stored in DynamoDB. */
interface CollegeItem {
  PK: string;           // USER#<userId>
  SK: string;           // COLLEGE#<collegeId>
  collegeName: string;
  tier: string;         // 'Reach' | 'Target' | 'Safety'
  status: string;       // 'Considering' | 'In Progress' | 'Submitted' | 'Accepted' | 'Rejected'
  portalUrl?: string;
  notes?: string;
  createdAt: string;    // ISO-8601 UTC timestamp
}

/** Discriminated union — the Lambda dispatches on `action`. */
type CreateCollegeEvent = {
  action: 'CREATE_COLLEGE';
  userId: string;
  collegeId: string;
  collegeName: string;
  tier: string;
  status: string;
  portalUrl?: string;
  notes?: string;
};

type ListCollegesEvent = {
  action: 'LIST_COLLEGES';
  userId: string;
};

type CollegeEvent = CreateCollegeEvent | ListCollegesEvent;

interface LambdaResponse {
  statusCode: number;
  body: string; // JSON-serialised payload
}

// ---------------------------------------------------------------------------
// DynamoDB client (module-level: reused across warm Lambda invocations)
// ---------------------------------------------------------------------------

const ddbClient = new DynamoDBClient({});

// DynamoDBDocumentClient marshals JS objects to/from DynamoDB's native AttributeValue format.
const docClient = DynamoDBDocumentClient.from(ddbClient);

const TABLE_NAME = process.env.TABLE_NAME ?? '';

// ---------------------------------------------------------------------------
// Action handlers
// ---------------------------------------------------------------------------

async function createCollege(event: CreateCollegeEvent): Promise<LambdaResponse> {
  const item: CollegeItem = {
    PK: `USER#${event.userId}`,
    SK: `COLLEGE#${event.collegeId}`,
    collegeName: event.collegeName,
    tier: event.tier,
    status: event.status,
    portalUrl: event.portalUrl,
    notes: event.notes,
    createdAt: new Date().toISOString(),
  };

  try {
    // PutCommand writes one item; if PK+SK already exist, it overwrites silently.
    await docClient.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
    return { statusCode: 201, body: JSON.stringify(item) };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to create college', detail: String(err) }),
    };
  }
}

async function listColleges(event: ListCollegesEvent): Promise<LambdaResponse> {
  try {
    // QueryCommand retrieves all items where PK matches exactly AND SK starts with 'COLLEGE#'.
    // begins_with() is a DynamoDB key-condition function — it only works on the sort key.
    const result = await docClient.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :skPrefix)',
        ExpressionAttributeValues: {
          ':pk': `USER#${event.userId}`,
          ':skPrefix': 'COLLEGE#',
        },
      })
    );

    return {
      statusCode: 200,
      body: JSON.stringify(result.Items ?? []),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to list colleges', detail: String(err) }),
    };
  }
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

export const handler = async (event: CollegeEvent): Promise<LambdaResponse> => {
  switch (event.action) {
    case 'CREATE_COLLEGE':
      return createCollege(event);
    case 'LIST_COLLEGES':
      return listColleges(event);
  }
};
