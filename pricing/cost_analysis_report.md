# Customer Information Management System Cost Analysis Estimate Report

## Service Overview

Customer Information Management System is a fully managed, serverless service that allows you to This project uses multiple AWS services.. This service follows a pay-as-you-go pricing model, making it cost-effective for various workloads.

## Pricing Model

This cost analysis estimate is based on the following pricing model:
- **ON DEMAND** pricing (pay-as-you-go) unless otherwise specified
- Standard service configurations without reserved capacity or savings plans
- No caching or optimization techniques applied

## Assumptions

- Standard ON DEMAND pricing model for all services
- US East (N. Virginia) region deployment
- Node.js 18.x runtime for Lambda functions
- DynamoDB on-demand billing mode
- REST API Gateway (not HTTP API)
- No caching enabled on API Gateway
- Standard CloudWatch logging enabled
- No data transfer costs between services in same region
- Average customer record size: 2KB
- Average Lambda execution time: 200ms per request
- Lambda memory allocation: 512MB

## Limitations and Exclusions

- Data transfer costs to/from internet
- CloudWatch detailed monitoring costs
- AWS CDK deployment costs (minimal)
- Development and testing environment costs
- Custom domain name costs for API Gateway
- SSL certificate costs
- Backup and disaster recovery costs
- Monitoring and alerting setup costs

## Cost Breakdown

### Unit Pricing Details

| Service | Resource Type | Unit | Price | Free Tier |
|---------|--------------|------|-------|------------|
| AWS Lambda | Requests | 1,000,000 requests | $0.20 | 1M requests and 400,000 GB-seconds per month free for first 12 months |
| AWS Lambda | Compute | GB-second (first 6B GB-seconds) | $0.0000166667 | 1M requests and 400,000 GB-seconds per month free for first 12 months |
| Amazon DynamoDB | Read Requests | 1,000,000 read request read requests | $0.125 | 25 GB storage and 25 RCU/WCU provisioned capacity free for first 12 months |
| Amazon DynamoDB | Write Requests | 1,000,000 write request write requests | $0.625 | 25 GB storage and 25 RCU/WCU provisioned capacity free for first 12 months |
| Amazon DynamoDB | Storage | GB-month (after 25GB free) | $0.25 | 25 GB storage and 25 RCU/WCU provisioned capacity free for first 12 months |
| Amazon API Gateway | Requests | 1,000,000 requests (first 333M requests/month) | $3.50 | No free tier available for API Gateway |
| CloudWatch Logs | Ingestion | GB ingested | $0.50 | 5GB log ingestion and storage free per month |
| CloudWatch Logs | Storage | GB-month stored | $0.03 | 5GB log ingestion and storage free per month |

### Cost Calculation

| Service | Usage | Calculation | Monthly Cost |
|---------|-------|-------------|-------------|
| AWS Lambda | API request processing with 5 Lambda functions (CRUD operations) | {'low': 'Requests: $0.20/1M × 0.001M = $0.0002 + Compute: $0.0000166667 × (0.512GB × 0.2s × 1,000) = $1.71 = $1.71 total (within free tier = $0.00)', 'medium': 'Requests: $0.20/1M × 0.005M = $0.001 + Compute: $0.0000166667 × (0.512GB × 0.2s × 5,000) = $0.85 = $0.85 total (within free tier = $0.00)', 'high': 'Requests: $0.20/1M × 0.025M = $0.005 + Compute: $0.0000166667 × (0.512GB × 0.2s × 25,000) = $4.27 = $4.27 total'} | N/A |
| Amazon DynamoDB | Single table with GSI for customer data storage | {'low': 'Reads: $0.125/1M × 0.001M = $0.000125 + Writes: $0.625/1M × 0.0002M = $0.000125 + Storage: $0.25 × 0.1GB = $0.025 = $0.025 total (within free tier = $0.00)', 'medium': 'Reads: $0.125/1M × 0.005M = $0.000625 + Writes: $0.625/1M × 0.001M = $0.000625 + Storage: $0.25 × 0.5GB = $0.125 = $0.126 total (within free tier = $0.00)', 'high': 'Reads: $0.125/1M × 0.025M = $0.003125 + Writes: $0.625/1M × 0.005M = $0.003125 + Storage: $0.25 × 2.5GB = $0.625 = $0.631 total'} | N/A |
| Amazon API Gateway | REST API with 5 endpoints for customer management operations | {'low': '$3.50/1M × 0.001M requests = $0.0035', 'medium': '$3.50/1M × 0.005M requests = $0.0175', 'high': '$3.50/1M × 0.025M requests = $0.0875'} | N/A |
| CloudWatch Logs | Lambda function logging and API Gateway access logs | {'low': '$0.50 × 0.1GB + $0.03 × 0.1GB = $0.053 (within free tier = $0.00)', 'medium': '$0.50 × 0.5GB + $0.03 × 0.5GB = $0.265 (within free tier = $0.00)', 'high': '$0.50 × 2.5GB + $0.03 × 2.5GB = $1.325 (within free tier = $0.00)'} | N/A |

### Free Tier

Free tier information by service:
- **AWS Lambda**: 1M requests and 400,000 GB-seconds per month free for first 12 months
- **Amazon DynamoDB**: 25 GB storage and 25 RCU/WCU provisioned capacity free for first 12 months
- **Amazon API Gateway**: No free tier available for API Gateway
- **CloudWatch Logs**: 5GB log ingestion and storage free per month

## Cost Scaling with Usage

The following table illustrates how cost estimates scale with different usage levels:

| Service | Low Usage | Medium Usage | High Usage |
|---------|-----------|--------------|------------|
| AWS Lambda | Varies | Varies | Varies |
| Amazon DynamoDB | Varies | Varies | Varies |
| Amazon API Gateway | Varies | Varies | Varies |
| CloudWatch Logs | Varies | Varies | Varies |

### Key Cost Factors

- **AWS Lambda**: API request processing with 5 Lambda functions (CRUD operations)
- **Amazon DynamoDB**: Single table with GSI for customer data storage
- **Amazon API Gateway**: REST API with 5 endpoints for customer management operations
- **CloudWatch Logs**: Lambda function logging and API Gateway access logs

## Projected Costs Over Time

The following projections show estimated monthly costs over a 12-month period based on different growth patterns:

Insufficient data to generate cost projections. See Custom Analysis Data section for available cost information.

## Detailed Cost Analysis

### Pricing Model

ON DEMAND


### Exclusions

- Data transfer costs to/from internet
- CloudWatch detailed monitoring costs
- AWS CDK deployment costs (minimal)
- Development and testing environment costs
- Custom domain name costs for API Gateway
- SSL certificate costs
- Backup and disaster recovery costs
- Monitoring and alerting setup costs

### Recommendations

#### Immediate Actions

- Start with DynamoDB on-demand billing to avoid over-provisioning
- Monitor Lambda execution times and optimize memory allocation
- Use API Gateway request/response caching for frequently accessed data
- Implement proper error handling to avoid unnecessary Lambda invocations
- Set up CloudWatch alarms for cost monitoring
#### Best Practices

- Implement proper input validation to prevent malicious requests
- Use DynamoDB single-table design for optimal performance
- Set up proper IAM roles with least privilege access
- Enable AWS X-Ray for distributed tracing and performance monitoring
- Implement proper backup and disaster recovery strategies



## Cost Optimization Recommendations

### Immediate Actions

- Start with DynamoDB on-demand billing to avoid over-provisioning
- Monitor Lambda execution times and optimize memory allocation
- Use API Gateway request/response caching for frequently accessed data

### Best Practices

- Implement proper input validation to prevent malicious requests
- Use DynamoDB single-table design for optimal performance
- Set up proper IAM roles with least privilege access

## Conclusion

By following the recommendations in this report, you can optimize your Customer Information Management System costs while maintaining performance and reliability. Regular monitoring and adjustment of your usage patterns will help ensure cost efficiency as your workload evolves.
