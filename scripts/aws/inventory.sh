#!/usr/bin/env bash
# Lists everything in the AWS account that can cost money, in every region,
# and last month's cost per service before credits. READ-ONLY: changes nothing.
#
# Run in AWS CloudShell (console top bar, the >_ icon), which is already signed
# in. Paste the script, or upload it and run:  bash inventory.sh [YYYY-MM]
# Takes about 2 minutes. The Cost Explorer lookup costs $0.01; the rest is free.
# Notes: docs/hosting_december_2026/09-costs-and-cleanup.md
set -uo pipefail

# The month to price: the argument, or last month
MONTH=${1:-$(date -d "$(date +%Y-%m-01) -1 month" +%Y-%m)}
START="$MONTH-01"
END=$(date -d "$START +1 month" +%Y-%m-%d)

echo "=== Cost by service, $MONTH (before credits) ==="
aws ce get-cost-and-usage --time-period "Start=$START,End=$END" \
  --granularity MONTHLY --metrics UnblendedCost \
  --group-by Type=DIMENSION,Key=SERVICE \
  --filter '{"Not":{"Dimensions":{"Key":"RECORD_TYPE","Values":["Credit"]}}}' \
  --query 'ResultsByTime[0].Groups[].[Keys[0],Metrics.UnblendedCost.Amount]' --output text \
  | awk -F'\t' '$2 > 0.005 { printf "  %-50s $%7.2f\n", $1, $2; total += $2 } END { printf "  %-50s $%7.2f\n", "TOTAL", total }'

echo; echo "=== Global ==="
aws cloudfront list-distributions --output text \
  --query 'DistributionList.Items[].["CloudFront",Id,DomainName,Status,Comment]' 2>/dev/null
aws s3api list-buckets --output text --query 'Buckets[].["S3 bucket",Name,CreationDate]' 2>/dev/null

# Each check prints one line per resource: kind, then its details
checks() {
  local r=$1
  aws ec2 describe-instances --region "$r" --output text --query 'Reservations[].Instances[].["EC2 server",InstanceId,InstanceType,State.Name,Tags[?Key==`Name`]|[0].Value]'
  aws ec2 describe-volumes --region "$r" --output text --query 'Volumes[].["EC2 disk",VolumeId,join(``,[to_string(Size),` GB`]),State]'
  aws ec2 describe-addresses --region "$r" --output text --query 'Addresses[].["Elastic IP",PublicIp,InstanceId||`NOT ATTACHED`]'
  aws ec2 describe-snapshots --region "$r" --owner-ids self --output text --query 'Snapshots[].["EC2 snapshot",SnapshotId,join(``,[to_string(VolumeSize),` GB`]),StartTime]'
  aws ec2 describe-nat-gateways --region "$r" --output text --query 'NatGateways[?State!=`deleted`].["NAT gateway",NatGatewayId,State]'
  aws elbv2 describe-load-balancers --region "$r" --output text --query 'LoadBalancers[].["Load balancer",LoadBalancerName,Type]'
  aws rds describe-db-instances --region "$r" --output text --query 'DBInstances[].["RDS database",DBInstanceIdentifier,DBInstanceClass,DBInstanceStatus,Engine]'
  aws rds describe-db-snapshots --region "$r" --snapshot-type manual --output text --query 'DBSnapshots[].["RDS snapshot",DBSnapshotIdentifier,join(``,[to_string(AllocatedStorage),` GB`])]'
  aws lightsail get-instances --region "$r" --output text --query 'instances[].["Lightsail server",name,bundleId,state.name]'
  aws lightsail get-static-ips --region "$r" --output text --query 'staticIps[].["Lightsail IP",name,ipAddress,attachedTo||`NOT ATTACHED`]'
  aws lightsail get-instance-snapshots --region "$r" --output text --query 'instanceSnapshots[].["Lightsail snapshot",name,join(``,[to_string(sizeInGb),` GB`])]'
  aws lightsail get-relational-databases --region "$r" --output text --query 'relationalDatabases[].["Lightsail database",name,relationalDatabaseBundleId,state]'
  aws sqs list-queues --region "$r" --output text --query 'QueueUrls[]' | tr '\t' '\n' | sed 's/^/SQS queue\t/'
  aws sns list-topics --region "$r" --output text --query 'Topics[].TopicArn' | tr '\t' '\n' | sed 's/^/SNS topic\t/'
  aws glue get-jobs --region "$r" --output text --query 'Jobs[].Name' | tr '\t' '\n' | sed 's/^/Glue job\t/'
  aws glue get-crawlers --region "$r" --output text --query 'Crawlers[].Name' | tr '\t' '\n' | sed 's/^/Glue crawler\t/'
  aws glue get-databases --region "$r" --output text --query 'DatabaseList[].Name' | tr '\t' '\n' | sed 's/^/Glue database\t/'
  aws secretsmanager list-secrets --region "$r" --output text --query 'SecretList[].Name' | tr '\t' '\n' | sed 's/^/Secret\t/'
  aws kms list-aliases --region "$r" --output text --query 'Aliases[?!starts_with(AliasName,`alias/aws/`)].AliasName' | tr '\t' '\n' | sed 's/^/KMS key (yours)\t/'
}

for r in $(aws ec2 describe-regions --query 'Regions[].RegionName' --output text); do
  # Errors (a service missing in a region) and empty results are dropped
  out=$(checks "$r" 2>/dev/null | grep -v -e '^None$' -e $'\t$' -e $'^[A-Za-z ()]*\t*$' | grep .)
  [ -n "$out" ] && { echo; echo "=== $r ==="; echo "$out"; }
done
echo; echo "=== done ==="
