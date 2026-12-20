import boto3
import json
from botocore.exceptions import ClientError

s3 = boto3.client(
    "s3",
    endpoint_url="http://127.0.0.1:5000",
    aws_access_key_id="testing",
    aws_secret_access_key="testing",
    region_name="ap-south-1"
)

bucket = "fogsafe-reports"

try:
    s3.create_bucket(
        Bucket=bucket,
        CreateBucketConfiguration={
            "LocationConstraint": "ap-south-1"
        }
    )
    print("Bucket created successfully!")

except ClientError as e:
    if e.response["Error"]["Code"] == "BucketAlreadyOwnedByYou":
        print("Bucket already exists!")
    else:
        raise

report = {
    "project": "FogSafe",
    "risk_level": "High",
    "location": "Hyderabad",
    "storage": "Local Moto S3 simulation"
}

s3.put_object(
    Bucket=bucket,
    Key="reports/test-report.json",
    Body=json.dumps(report),
    ContentType="application/json"
)

result = s3.list_objects_v2(Bucket=bucket)

print("Report saved successfully!")
print("Stored files:", [item["Key"] for item in result.get("Contents", [])])
