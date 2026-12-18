# AirWise – Clear Air Window

**Know the air. Compare locations. Plan better.**

AirWise is an air-quality monitoring and comparison platform designed to help students, athletes and outdoor activity organizers understand air-quality conditions and compare forecast trends across locations.

It helps users explore available air-quality estimates, compare locations and identify comparatively better forecast windows for planning outdoor activities.

**Live application:** https://d2stgnr0ja2sw4.cloudfront.net

**GitHub repository:** https://github.com/AbiVarsanP/airwise

## The Problem

Air quality can change throughout the day and vary between locations. Students, sports teams and outdoor activity organizers may find it difficult to understand these changes when planning outdoor activities.

AirWise brings air-quality information and forecast comparisons into one simple dashboard to support more informed planning decisions.

## Features

- **Air Quality Dashboard:** View PM2.5, PM10 and US AQI estimates.
- **Location Comparison:** Compare air-quality estimates across Tiruchirappalli, Chennai and Coimbatore.
- **Hourly Forecast:** Explore forecast trends over the available forecast period.
- **Activity Window Planner:** Compare available forecast windows using a transparent ranking approach.
- **Data Availability Indicators:** Identify unavailable locations and distinguish forecast information from retrieval time.
- **Responsive Interface:** Use the dashboard across desktop and mobile screen sizes.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Charts and icons | Recharts, Lucide React |
| Air-quality data | Open-Meteo Air Quality API |
| Cloud hosting | Amazon S3, Amazon CloudFront |
| Infrastructure as Code | Terraform |
| CI/CD | GitHub Actions |
| AWS authentication | IAM, GitHub Actions OIDC |

## Architecture

AirWise uses a lightweight static frontend architecture.

1. Users access the application through Amazon CloudFront.
2. CloudFront securely retrieves static frontend files from a private Amazon S3 bucket.
3. The React application requests air-quality estimates directly from the Open-Meteo Air Quality API.
4. GitHub Actions runs linting, tests and the production build, then deploys the frontend to S3.
5. GitHub Actions uses OpenID Connect (OIDC) to obtain temporary AWS credentials through a restricted IAM role.
6. CloudFront cache invalidation makes updated frontend files available.

## AWS Services Used

- **Amazon S3:** Stores the production frontend files in a private bucket.
- **Amazon CloudFront:** Distributes the frontend over HTTPS using an Origin Access Control (OAC).
- **AWS IAM:** Controls access to deployment resources using a restricted deployment role.
- **AWS IAM OIDC identity provider:** Enables GitHub Actions to authenticate without storing long-lived AWS access keys.

Infrastructure is provisioned and managed using Terraform.

## Data Source and Responsible Use

AirWise retrieves air-quality information from the Open-Meteo Air Quality API.

The application displays PM2.5, PM10 and US AQI estimates, including hourly forecast information.

Important limitations:

- The data is based on atmospheric modelling and forecasts, not direct ground-level sensor measurements.
- US AQI is displayed as US AQI and should not be interpreted as official Indian CPCB AQI.
- Forecast estimates can differ from actual local conditions.
- Data availability depends on the external API.
- A comparatively lower forecast value does not mean an activity is medically safe.

AirWise is an informational planning tool, not a medical or health advisory service.

## Run Locally

### Prerequisites

- Node.js 22 or later
- npm

### Setup

```powershell
git clone https://github.com/AbiVarsanP/airwise.git
cd airwise/frontend
npm ci
npm run dev
```

Open the local URL shown by Vite in your browser.

### Quality Checks

```powershell
npm run lint
node --test src/utils/activityPlanner.test.js
npm run build
```

## Deployment

The production frontend is hosted on Amazon S3 and distributed through Amazon CloudFront.

The GitHub Actions workflow in `.github/workflows/deploy.yml` automates:

- Dependency installation
- ESLint checks
- Activity planner tests
- Production build
- AWS authentication using GitHub OIDC
- S3 deployment
- CloudFront cache invalidation

The AWS infrastructure configuration is maintained in the `infra/` directory using Terraform.

## Project Status

**Deployed and operational.**

AirWise is an independently developed project for WeMakeDevs Winter Hacks 2026.
