# Technical Design Document

## Architecture Overview

The Customer Information Management System follows a serverless architecture using AWS services with a React frontend and Node.js backend. The system provides RESTful APIs for CRUD operations on customer data stored in DynamoDB.

## System Components

### Frontend
- **Technology**: React.js application
- **Hosting**: Local development server
- **Responsibilities**: User interface, form validation, API communication
- **Key Features**: Responsive design, real-time updates, client-side validation

### Backend API
- **Technology**: Node.js with AWS Lambda
- **Runtime**: Node.js 18.x
- **Framework**: Express.js for API routing
- **Responsibilities**: Business logic, data validation, DynamoDB operations

### Database
- **Technology**: Amazon DynamoDB
- **Table Design**: Single table with customer records
- **Primary Key**: customer_id (String)
- **Attributes**: name, email, phone, address, registration_date, created_at, updated_at

### Infrastructure
- **IaC Tool**: AWS CDK
- **API Gateway**: REST API for Lambda functions
- **Deployment**: Single stack deployment

## Data Model

### Customer Table Schema
```
Table Name: customers
Primary Key: customer_id (String)
Attributes:
- customer_id: String (UUID)
- name: String (required)
- email: String (required, unique)
- phone: String (optional)
- address: String (optional)
- registration_date: String (ISO date)
- created_at: String (ISO timestamp)
- updated_at: String (ISO timestamp)
```

### Global Secondary Index
```
GSI Name: email-index
Partition Key: email
Purpose: Enforce email uniqueness and enable email-based queries
```

## API Design

### Base URL
```
https://{api-gateway-id}.execute-api.{region}.amazonaws.com/prod
```

### Endpoints

#### GET /customers
- **Purpose**: Retrieve all customers
- **Response**: Array of customer objects
- **Status Codes**: 200 (success), 500 (server error)

#### GET /customers/{id}
- **Purpose**: Retrieve specific customer
- **Response**: Customer object
- **Status Codes**: 200 (success), 404 (not found), 500 (server error)

#### POST /customers
- **Purpose**: Create new customer
- **Request Body**: Customer object (without id)
- **Response**: Created customer object with generated ID
- **Status Codes**: 201 (created), 400 (validation error), 409 (duplicate email), 500 (server error)

#### PUT /customers/{id}
- **Purpose**: Update existing customer
- **Request Body**: Updated customer object
- **Response**: Updated customer object
- **Status Codes**: 200 (success), 400 (validation error), 404 (not found), 409 (duplicate email), 500 (server error)

#### DELETE /customers/{id}
- **Purpose**: Delete customer
- **Response**: Success message
- **Status Codes**: 200 (success), 404 (not found), 500 (server error)

## Sequence Diagrams

### Customer Creation Flow
```
User -> Frontend: Fill customer form
Frontend -> Frontend: Validate input
Frontend -> API Gateway: POST /customers
API Gateway -> Lambda: Forward request
Lambda -> DynamoDB: Check email uniqueness
Lambda -> DynamoDB: Create customer record
Lambda -> API Gateway: Return created customer
API Gateway -> Frontend: Return response
Frontend -> User: Display success/error
```

### Customer Update Flow
```
User -> Frontend: Edit customer form
Frontend -> API Gateway: PUT /customers/{id}
API Gateway -> Lambda: Forward request
Lambda -> DynamoDB: Check customer exists
Lambda -> DynamoDB: Check email uniqueness (if changed)
Lambda -> DynamoDB: Update customer record
Lambda -> API Gateway: Return updated customer
API Gateway -> Frontend: Return response
Frontend -> User: Display success/error
```

## Security Considerations

- Input validation on both client and server side
- CORS configuration for API Gateway
- DynamoDB table encryption at rest
- API rate limiting through API Gateway
- No authentication required (prototype system)

## Error Handling

### Client-Side
- Form validation with real-time feedback
- Network error handling with retry logic
- User-friendly error messages

### Server-Side
- Structured error responses with appropriate HTTP status codes
- Input validation with detailed error messages
- Database error handling with fallback responses

## Performance Considerations

- DynamoDB on-demand billing for variable workloads
- Client-side caching of customer list
- Optimistic UI updates for better user experience
- Pagination for large customer lists (future enhancement)

## Deployment Architecture

### CDK Stack Components
- DynamoDB table with GSI
- Lambda functions for API operations
- API Gateway REST API
- IAM roles and policies
- CloudWatch logs for monitoring

### Local Development
- React development server on localhost:3000
- AWS services deployed to development account
- Environment-specific configuration
