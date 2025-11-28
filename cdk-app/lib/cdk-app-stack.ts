import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export class CustomerManagementStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const suffix = '112720251849';

    // DynamoDB Table
    const customersTable = new dynamodb.Table(this, `CustomersTable${suffix}`, {
      tableName: `customers-${suffix}`,
      partitionKey: { name: 'customer_id', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Add GSI for email uniqueness
    customersTable.addGlobalSecondaryIndex({
      indexName: 'email-index',
      partitionKey: { name: 'email', type: dynamodb.AttributeType.STRING },
      readCapacity: 5,
      writeCapacity: 5,
    });

    // Enable auto scaling
    const readScaling = customersTable.autoScaleReadCapacity({
      minCapacity: 5,
      maxCapacity: 100,
    });
    readScaling.scaleOnUtilization({
      targetUtilizationPercent: 70,
    });

    const writeScaling = customersTable.autoScaleWriteCapacity({
      minCapacity: 5,
      maxCapacity: 100,
    });
    writeScaling.scaleOnUtilization({
      targetUtilizationPercent: 70,
    });

    // Lambda Functions
    const createCustomerFunction = new lambda.Function(this, `CreateCustomer${suffix}`, {
      functionName: `create-customer-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand, QueryCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    const body = JSON.parse(event.body);
    const { name, email, phone, address } = body;

    if (!name || !email) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Name and email are required' })
      };
    }

    // Check email uniqueness
    const emailCheck = await docClient.send(new QueryCommand({
      TableName: process.env.TABLE_NAME,
      IndexName: 'email-index',
      KeyConditionExpression: 'email = :email',
      ExpressionAttributeValues: { ':email': email }
    }));

    if (emailCheck.Items && emailCheck.Items.length > 0) {
      return {
        statusCode: 409,
        headers,
        body: JSON.stringify({ error: 'Email already exists' })
      };
    }

    const customerId = crypto.randomUUID();
    const now = new Date().toISOString();
    
    const customer = {
      customer_id: customerId,
      name,
      email,
      phone: phone || '',
      address: address || '',
      registration_date: now.split('T')[0],
      created_at: now,
      updated_at: now
    };

    await docClient.send(new PutCommand({
      TableName: process.env.TABLE_NAME,
      Item: customer
    }));

    return {
      statusCode: 201,
      headers,
      body: JSON.stringify(customer)
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};
      `),
      environment: {
        TABLE_NAME: customersTable.tableName,
      },
    });

    const getCustomersFunction = new lambda.Function(this, `GetCustomers${suffix}`, {
      functionName: `get-customers-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, ScanCommand, GetCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    const customerId = event.pathParameters?.id;

    if (customerId) {
      // Get single customer
      const result = await docClient.send(new GetCommand({
        TableName: process.env.TABLE_NAME,
        Key: { customer_id: customerId }
      }));

      if (!result.Item) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Customer not found' })
        };
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(result.Item)
      };
    } else {
      // Get all customers
      const result = await docClient.send(new ScanCommand({
        TableName: process.env.TABLE_NAME
      }));

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(result.Items || [])
      };
    }
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};
      `),
      environment: {
        TABLE_NAME: customersTable.tableName,
      },
    });

    const updateCustomerFunction = new lambda.Function(this, `UpdateCustomer${suffix}`, {
      functionName: `update-customer-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, GetCommand, UpdateCommand, QueryCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    const customerId = event.pathParameters.id;
    const body = JSON.parse(event.body);
    const { name, email, phone, address } = body;

    if (!name || !email) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Name and email are required' })
      };
    }

    // Check if customer exists
    const existing = await docClient.send(new GetCommand({
      TableName: process.env.TABLE_NAME,
      Key: { customer_id: customerId }
    }));

    if (!existing.Item) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: 'Customer not found' })
      };
    }

    // Check email uniqueness if email changed
    if (existing.Item.email !== email) {
      const emailCheck = await docClient.send(new QueryCommand({
        TableName: process.env.TABLE_NAME,
        IndexName: 'email-index',
        KeyConditionExpression: 'email = :email',
        ExpressionAttributeValues: { ':email': email }
      }));

      if (emailCheck.Items && emailCheck.Items.length > 0) {
        return {
          statusCode: 409,
          headers,
          body: JSON.stringify({ error: 'Email already exists' })
        };
      }
    }

    const now = new Date().toISOString();
    
    const result = await docClient.send(new UpdateCommand({
      TableName: process.env.TABLE_NAME,
      Key: { customer_id: customerId },
      UpdateExpression: 'SET #name = :name, email = :email, phone = :phone, address = :address, updated_at = :updated_at',
      ExpressionAttributeNames: { '#name': 'name' },
      ExpressionAttributeValues: {
        ':name': name,
        ':email': email,
        ':phone': phone || '',
        ':address': address || '',
        ':updated_at': now
      },
      ReturnValues: 'ALL_NEW'
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(result.Attributes)
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};
      `),
      environment: {
        TABLE_NAME: customersTable.tableName,
      },
    });

    const deleteCustomerFunction = new lambda.Function(this, `DeleteCustomer${suffix}`, {
      functionName: `delete-customer-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, GetCommand, DeleteCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    const customerId = event.pathParameters.id;

    // Check if customer exists
    const existing = await docClient.send(new GetCommand({
      TableName: process.env.TABLE_NAME,
      Key: { customer_id: customerId }
    }));

    if (!existing.Item) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: 'Customer not found' })
      };
    }

    await docClient.send(new DeleteCommand({
      TableName: process.env.TABLE_NAME,
      Key: { customer_id: customerId }
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ message: 'Customer deleted successfully' })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};
      `),
      environment: {
        TABLE_NAME: customersTable.tableName,
      },
    });

    // Grant DynamoDB permissions
    customersTable.grantReadWriteData(createCustomerFunction);
    customersTable.grantReadWriteData(getCustomersFunction);
    customersTable.grantReadWriteData(updateCustomerFunction);
    customersTable.grantReadWriteData(deleteCustomerFunction);

    // API Gateway
    const api = new apigateway.RestApi(this, `CustomerApi${suffix}`, {
      restApiName: `customer-api-${suffix}`,
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      },
    });

    const customers = api.root.addResource('customers');
    const customer = customers.addResource('{id}');

    // Add integrations
    customers.addMethod('POST', new apigateway.LambdaIntegration(createCustomerFunction));
    customers.addMethod('GET', new apigateway.LambdaIntegration(getCustomersFunction));
    customer.addMethod('GET', new apigateway.LambdaIntegration(getCustomersFunction));
    customer.addMethod('PUT', new apigateway.LambdaIntegration(updateCustomerFunction));
    customer.addMethod('DELETE', new apigateway.LambdaIntegration(deleteCustomerFunction));

    // Output API URL
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'Customer Management API URL',
    });
  }
}
