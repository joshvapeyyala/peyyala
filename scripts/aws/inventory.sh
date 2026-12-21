#!/usr/bin/env bash
# Lists everything in the AWS account that can cost money, in every region,
# and last month's cost per service before credits. READ-ONLY: changes nothing.
#
# Run in AWS CloudShell (console top bar, the >_ icon), which is already signed
# in. Paste the script, or upload it and run:  bash inventory.sh [YYYY-MM]
# Takes about 15 minutes (every region, many services). The Cost Explorer lookup costs $0.01; the rest is free.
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
  --query 'DistributionList.Items[].[`"CloudFront"`,Id,DomainName,Status,Comment]' 2>/dev/null
aws s3api list-buckets --output text --query 'Buckets[].[`"S3 bucket"`,Name,CreationDate]' 2>/dev/null
aws route53 list-hosted-zones --output text --query 'HostedZones[].[`"Route 53 zone"`,Name,Id]' 2>/dev/null
aws route53domains list-domains --region us-east-1 --output text --query 'Domains[].[`"Route 53 domain"`,DomainName]' 2>/dev/null
aws lightsail get-distributions --region us-east-1 --output text --query 'distributions[].[`"Lightsail CDN"`,name]' 2>/dev/null
# IAM access keys, with when each was last used (old, unused keys are cleanup candidates)
for u in $(aws iam list-users --query 'Users[].UserName' --output text 2>/dev/null); do
  for k in $(aws iam list-access-keys --user-name "$u" --query 'AccessKeyMetadata[].AccessKeyId' --output text 2>/dev/null); do
    last=$(aws iam get-access-key-last-used --access-key-id "$k" --query 'AccessKeyLastUsed.LastUsedDate' --output text 2>/dev/null)
    printf 'IAM key\t%s\t%s\tlast used %s\n' "$u" "$k" "${last:-never}"
  done
done

# Each check prints one line per resource: kind, then its details
checks() {
  local r=$1
  aws ec2 describe-instances --region "$r" --output text --query 'Reservations[].Instances[].[`"EC2 server"`,InstanceId,InstanceType,State.Name,Tags[?Key==`Name`]|[0].Value]'
  aws ec2 describe-volumes --region "$r" --output text --query 'Volumes[].[`"EC2 disk"`,VolumeId,join(``,[to_string(Size),` GB`]),State]'
  aws ec2 describe-addresses --region "$r" --output text --query 'Addresses[].[`"Elastic IP"`,PublicIp,InstanceId||`NOT ATTACHED`]'
  aws ec2 describe-snapshots --region "$r" --owner-ids self --output text --query 'Snapshots[].[`"EC2 snapshot"`,SnapshotId,join(``,[to_string(VolumeSize),` GB`]),StartTime]'
  aws ec2 describe-nat-gateways --region "$r" --output text --query 'NatGateways[?State!=`deleted`].[`"NAT gateway"`,NatGatewayId,State]'
  aws elbv2 describe-load-balancers --region "$r" --output text --query 'LoadBalancers[].[`"Load balancer"`,LoadBalancerName,Type]'
  aws rds describe-db-instances --region "$r" --output text --query 'DBInstances[].[`"RDS database"`,DBInstanceIdentifier,DBInstanceClass,DBInstanceStatus,Engine]'
  aws rds describe-db-snapshots --region "$r" --snapshot-type manual --output text --query 'DBSnapshots[].[`"RDS snapshot"`,DBSnapshotIdentifier,join(``,[to_string(AllocatedStorage),` GB`])]'
  aws lightsail get-instances --region "$r" --output text --query 'instances[].[`"Lightsail server"`,name,bundleId,state.name]'
  aws lightsail get-static-ips --region "$r" --output text --query 'staticIps[].[`"Lightsail IP"`,name,ipAddress,attachedTo||`NOT ATTACHED`]'
  aws lightsail get-instance-snapshots --region "$r" --output text --query 'instanceSnapshots[].[`"Lightsail snapshot"`,name,join(``,[to_string(sizeInGb),` GB`])]'
  aws lightsail get-relational-databases --region "$r" --output text --query 'relationalDatabases[].[`"Lightsail database"`,name,relationalDatabaseBundleId,state]'
  aws sqs list-queues --region "$r" --output text --query 'QueueUrls[]' | tr '\t' '\n' | sed 's/^/SQS queue\t/'
  aws sns list-topics --region "$r" --output text --query 'Topics[].TopicArn' | tr '\t' '\n' | sed 's/^/SNS topic\t/'
  aws glue get-jobs --region "$r" --output text --query 'Jobs[].Name' | tr '\t' '\n' | sed 's/^/Glue job\t/'
  aws glue get-crawlers --region "$r" --output text --query 'Crawlers[].Name' | tr '\t' '\n' | sed 's/^/Glue crawler\t/'
  aws glue get-databases --region "$r" --output text --query 'DatabaseList[].Name' | tr '\t' '\n' | sed 's/^/Glue database\t/'
  aws secretsmanager list-secrets --region "$r" --output text --query 'SecretList[].Name' | tr '\t' '\n' | sed 's/^/Secret\t/'
  aws glue get-dev-endpoints --region "$r" --output text --query 'DevEndpoints[].[`"Glue dev endpoint"`,EndpointName,Status]'
  aws ec2 describe-images --region "$r" --owners self --output text --query 'Images[].[`"EC2 image (AMI)"`,ImageId,Name]'
  aws ec2 describe-vpc-endpoints --region "$r" --output text --query 'VpcEndpoints[?VpcEndpointType!=`Gateway`].[`"VPC endpoint"`,VpcEndpointId,ServiceName]'
  aws elb describe-load-balancers --region "$r" --output text --query 'LoadBalancerDescriptions[].[`"Load balancer (classic)"`,LoadBalancerName]'
  aws rds describe-db-clusters --region "$r" --output text --query 'DBClusters[].[`"RDS cluster"`,DBClusterIdentifier,Status,Engine]'
  aws rds describe-db-instance-automated-backups --region "$r" --output text --query 'DBInstanceAutomatedBackups[?Status==`retained`].[`"RDS kept backup"`,DBInstanceIdentifier]'
  aws lightsail get-disks --region "$r" --output text --query 'disks[].[`"Lightsail disk"`,name,join(``,[to_string(sizeInGb),` GB`]),attachedTo||`NOT ATTACHED`]'
  aws lightsail get-disk-snapshots --region "$r" --output text --query 'diskSnapshots[].[`"Lightsail disk snapshot"`,name]'
  aws lightsail get-load-balancers --region "$r" --output text --query 'loadBalancers[].[`"Lightsail load balancer"`,name]'
  aws lightsail get-buckets --region "$r" --output text --query 'buckets[].[`"Lightsail bucket"`,name]'
  aws lightsail get-container-services --region "$r" --output text --query 'containerServices[].[`"Lightsail containers"`,containerServiceName,state]'
  aws lambda list-functions --region "$r" --output text --query 'Functions[].[`"Lambda"`,FunctionName,Runtime]'
  aws ecr describe-repositories --region "$r" --output text --query 'repositories[].[`"ECR repo"`,repositoryName]'
  aws ecs list-clusters --region "$r" --output text --query 'clusterArns[]' | tr '\t' '\n' | sed 's/^/ECS cluster\t/'
  aws dynamodb list-tables --region "$r" --output text --query 'TableNames[]' | tr '\t' '\n' | sed 's/^/DynamoDB table\t/'
  aws elasticache describe-cache-clusters --region "$r" --output text --query 'CacheClusters[].[`"ElastiCache"`,CacheClusterId,CacheNodeType]'
  aws efs describe-file-systems --region "$r" --output text --query 'FileSystems[].[`"EFS"`,FileSystemId,Name]'
  aws backup list-backup-vaults --region "$r" --output text --query 'BackupVaultList[?NumberOfRecoveryPoints>`0`].[`"AWS Backup vault"`,BackupVaultName,to_string(NumberOfRecoveryPoints)]'
  aws cloudformation describe-stacks --region "$r" --output text --query 'Stacks[].[`"CloudFormation stack"`,StackName,StackStatus]'
  aws elasticbeanstalk describe-environments --region "$r" --output text --query 'Environments[?Status!=`Terminated`].[`"Beanstalk env"`,EnvironmentName,Status]'
  aws amplify list-apps --region "$r" --output text --query 'apps[].[`"Amplify app"`,name]'
  aws apigateway get-rest-apis --region "$r" --output text --query 'items[].[`"API Gateway"`,name]'
  aws apigatewayv2 get-apis --region "$r" --output text --query 'Items[].[`"API Gateway"`,Name]'
  aws logs describe-log-groups --region "$r" --output text --query 'logGroups[?storedBytes>`0`].[`"Log group"`,logGroupName,join(``,[to_string(storedBytes),` bytes`])]'
  aws cloudwatch describe-alarms --region "$r" --output text --query 'MetricAlarms[].[`"CloudWatch alarm"`,AlarmName,StateValue]'
  aws sesv2 list-email-identities --region "$r" --output text --query 'EmailIdentities[].[`"SES identity"`,IdentityName]'
  # KMS keys you created (AWS-managed aws/... keys are free and not listed)
  for k in $(aws kms list-keys --region "$r" --query 'Keys[].KeyId' --output text); do
    aws kms describe-key --region "$r" --key-id "$k" --output text \
      --query 'KeyMetadata.KeyManager==`CUSTOMER` && [`KMS key (yours)`,KeyMetadata.KeyId,KeyMetadata.KeyState] || `"None"`'
  done
}

for r in $(aws ec2 describe-regions --query 'Regions[].RegionName' --output text); do
  # Errors (a service missing in a region) and empty results are dropped.
  # An empty list can print None, alone or right after the kind (SQS with no queues: "SQS queue<tab>None");
  # a None further along is a real resource with a blank detail (a server with no Name tag) and stays
  out=$(checks "$r" 2>/dev/null | grep -v -e '^None$' -e $'^[A-Za-z0-9 ()]*\tNone$' -e $'\t$' -e $'^[A-Za-z0-9 ()]*\t*$' | grep .)
  [ -n "$out" ] && { echo; echo "=== $r ==="; echo "$out"; }
done
echo; echo "=== done ==="
