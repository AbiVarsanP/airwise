output "s3_bucket_name" {
  description = "Name of the private frontend S3 bucket"
  value       = aws_s3_bucket.frontend.bucket
}

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID"
  value       = aws_cloudfront_distribution.frontend.id
}

output "cloudfront_domain_name" {
  description = "Public AirWise application URL"
  value       = "https://${aws_cloudfront_distribution.frontend.domain_name}"
}

output "github_deploy_role_arn" {
  description = "IAM role assumed by GitHub Actions for AirWise deployment"
  value       = aws_iam_role.github_deploy.arn
}
