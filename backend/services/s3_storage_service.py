import json
import uuid
from datetime import datetime, timezone

import boto3
from botocore.exceptions import ClientError
from config import Config


def get_s3_client():
    return boto3.client(
        "s3",
        endpoint_url=Config.S3_ENDPOINT_URL,
        aws_access_key_id=Config.S3_ACCESS_KEY,
        aws_secret_access_key=Config.S3_SECRET_KEY,
        region_name=Config.S3_REGION,
    )


def ensure_bucket(s3):
    bucket = Config.S3_BUCKET

    try:
        s3.head_bucket(Bucket=bucket)
    except ClientError:
        s3.create_bucket(
            Bucket=bucket,
            CreateBucketConfiguration={
                "LocationConstraint": Config.S3_REGION
            },
        )


def save_report(report):
    s3 = get_s3_client()
    ensure_bucket(s3)

    report_id = str(uuid.uuid4())
    key = f"reports/{report_id}.json"

    document = {
        "report_id": report_id,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "report": report,
    }

    s3.put_object(
        Bucket=Config.S3_BUCKET,
        Key=key,
        Body=json.dumps(document, ensure_ascii=False),
        ContentType="application/json",
    )

    return document


def list_reports():
    s3 = get_s3_client()
    ensure_bucket(s3)

    response = s3.list_objects_v2(Bucket=Config.S3_BUCKET)

    return [
        {
            "key": item["Key"],
            "size": item["Size"],
        }
        for item in response.get("Contents", [])
        if item["Key"].startswith("reports/")
    ]


def get_report(key):
    if not key.startswith("reports/") or ".." in key:
        raise ValueError("Invalid report key.")

    s3 = get_s3_client()
    response = s3.get_object(
        Bucket=Config.S3_BUCKET,
        Key=key,
    )

    return json.loads(response["Body"].read().decode("utf-8"))
