# Customer Management System

A comprehensive customer information management system built with AWS CDK and React.

## Project Overview

This project provides a complete customer management solution with:
- **AWS Infrastructure**: Serverless backend using AWS Lambda, DynamoDB, and API Gateway
- **Frontend Application**: React-based web interface for customer management
- **Architecture Diagrams**: Visual representations of system architecture and data flow
- **Cost Analysis**: Detailed pricing analysis and cost optimization recommendations

## Project Structure

```
customer-management-112720251849/
├── cdk-app/                    # AWS CDK infrastructure code
├── frontend/                   # React web application
├── src/                       # Source code and utilities
├── specs/                     # Project specifications and requirements
├── generated-diagrams/        # Architecture and system diagrams
├── pricing/                   # Cost analysis and pricing reports
├── qr-code/                   # QR code for project access
├── jira-stories-summary.md    # Development stories and tasks
└── PROJECT_SUMMARY.md         # Comprehensive project summary
```

## Features

### Backend Infrastructure (AWS CDK)
- **API Gateway**: RESTful API endpoints for customer operations
- **Lambda Functions**: Serverless compute for business logic
- **DynamoDB**: NoSQL database for customer data storage
- **IAM Roles**: Secure access control and permissions
- **CloudWatch**: Monitoring and logging

### Frontend Application (React)
- **Customer Management**: Create, read, update, delete customer records
- **Responsive Design**: Mobile-friendly interface
- **TypeScript**: Type-safe development
- **Modern UI**: Clean and intuitive user experience

### Architecture Documentation
- **System Architecture Diagram**: High-level system overview
- **Data Flow Diagram**: Data movement and processing flow
- **Deployment Diagram**: Infrastructure deployment view

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- AWS CLI configured with appropriate credentials
- AWS CDK CLI installed globally

### Backend Deployment
```bash
cd cdk-app
npm install
npm run build
cdk deploy
```

### Frontend Development
```bash
cd frontend
npm install
npm start
```

## Cost Analysis

The project includes comprehensive cost analysis:
- **Monthly Estimates**: Detailed breakdown of AWS service costs
- **Optimization Recommendations**: Strategies to reduce operational costs
- **Scaling Considerations**: Cost implications of system growth

See the `pricing/` directory for detailed cost analysis reports.

## Documentation

- **Requirements**: See `specs/requirements.md`
- **Design Document**: See `specs/design.md`
- **Development Tasks**: See `specs/tasks.md`
- **Project Summary**: See `PROJECT_SUMMARY.md`

## Architecture

The system follows a serverless architecture pattern:
- Frontend communicates with API Gateway
- API Gateway triggers Lambda functions
- Lambda functions interact with DynamoDB
- All components are monitored via CloudWatch

## Development

This project was generated using the Echo Architect system, providing:
- Complete infrastructure as code
- Production-ready frontend application
- Comprehensive documentation
- Cost optimization analysis
- Visual architecture diagrams

## License

This project is provided as-is for demonstration and development purposes.
