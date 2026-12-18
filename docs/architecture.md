# AirWise – System Architecture

## 1. Overview

AirWise is a React-based static web application hosted on AWS. It retrieves air-quality estimates directly from the Open-Meteo Air Quality API and presents location comparisons, hourly forecasts and activity-planning information.

The architecture avoids an unnecessary backend for the current MVP.

## 2. Application Architecture

```mermaid
flowchart TD
    U["User Browser"] --> CF["Amazon CloudFront"]
    CF --> S3["Private Amazon S3 Bucket"]
    U --> APP["React Application"]
    APP --> API["Open-Meteo Air Quality API"]
    API --> APP
    APP --> U
```

### Application flow

1. A user opens AirWise through the CloudFront URL.
2. CloudFront serves the static frontend files from the private S3 origin.
3. The React application requests air-quality data from Open-Meteo.
4. The application processes the returned estimates and displays dashboard metrics, comparisons and hourly forecasts.
5. The activity planner evaluates available forecast windows and ranks them using the selected comparison metric.

## 3. AWS Hosting Architecture

| Component | Responsibility |
|---|---|
| Amazon S3 | Stores the built frontend files. |
| Amazon CloudFront | Delivers the application over HTTPS. |
| CloudFront Origin Access Control | Allows CloudFront to access the private S3 origin. |
| AWS IAM | Controls infrastructure and deployment permissions. |
| Terraform | Provisions and manages AWS infrastructure. |

### Security considerations

- S3 Block Public Access is enabled.
- CloudFront uses Origin Access Control to access the S3 bucket.
- The S3 bucket uses server-side encryption with SSE-S3.
- CloudFront redirects HTTP requests to HTTPS.
- The deployment IAM role has permissions scoped to the AirWise bucket and distribution.

## 4. CI/CD Architecture

```mermaid
flowchart TD
    DEV["Developer pushes to main"] --> GH["GitHub Actions"]
    GH --> CI["Install dependencies"]
    CI --> LINT["Run ESLint"]
    LINT --> TEST["Run activity planner tests"]
    TEST --> BUILD["Build production frontend"]
    BUILD --> OIDC["GitHub OIDC authentication"]
    OIDC --> IAM["Restricted AWS IAM role"]
    IAM --> S3["Deploy files to Amazon S3"]
    S3 --> CF["Invalidate CloudFront cache"]
    CF --> LIVE["Updated AirWise application"]
```

### Deployment process

1. A push to the `main` branch affecting the frontend or deployment workflow triggers GitHub Actions.
2. Dependencies are installed using `npm ci`.
3. ESLint checks the frontend code.
4. Activity planner tests are executed.
5. Vite generates the production build.
6. GitHub Actions obtains temporary AWS credentials through OIDC.
7. The deployment role uploads the build files to S3.
8. CloudFront cache invalidation makes updated content available.

The workflow also supports manual execution through `workflow_dispatch`.

## 5. External Data Source

AirWise uses the Open-Meteo Air Quality API.

The API provides model-based air-quality estimates and forecast information. The application displays PM2.5, PM10 and US AQI estimates.

The data should not be interpreted as direct local sensor measurements or official Indian CPCB AQI readings.

## 6. Current Architecture Scope

The current MVP intentionally uses a static frontend architecture.

It does not require:
- A dedicated application backend.
- AWS Lambda or API Gateway.
- User authentication or account storage.
- A persistent database.

This keeps the deployment straightforward while allowing the application to focus on air-quality comparison and forecast-based planning.

## 7. Deployment

**Live application:** https://d2stgnr0ja2sw4.cloudfront.net

**GitHub repository:** https://github.com/AbiVarsanP/airwise

**AWS region:** us-east-1

**Infrastructure management:** Terraform

