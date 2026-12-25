module.exports = {
 "id": "aws",
 "course": {
  "name": "AWS Cloud Basics",
  "badge": "AWS",
  "color": "#FFEDD5",
  "ink": "#7C2D12",
  "mode": "remote",
  "runtime": "none",
  "file": "policy.json",
  "lang": "json",
  "tagline": "Cloud ideas you need on day one",
  "desc": "Learn the cloud basics behind AWS: regions, IAM permissions, S3 storage and Lambda functions. Practice-and-check lessons that explain the ideas."
 },
 "order": [
  "iam-policy",
  "s3-storage",
  "lambda"
 ],
 "lessons": [
  {
   "slug": "iam-policy",
   "title": "IAM policies",
   "desc": "Write a permission policy that follows least privilege.",
   "body": "**IAM** decides who can do what in AWS. A **policy** is a JSON document with statements: an **Effect** (Allow or Deny), the **Action**, and the **Resource**.\n\n~~~\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Action\": \"s3:GetObject\",\n    \"Resource\": \"arn:aws:s3:::my-bucket/*\"\n  }]\n}\n~~~\n\n**Least privilege** means giving only the permissions that are needed, nothing more.",
   "starter": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Action\": \"s3:*\",\n    \"Resource\": \"arn:aws:s3:::my-bucket/*\"\n  }]\n}\n",
   "task": "This policy allows too much. Change the action to only <code>\"s3:GetObject\"</code> (read files).",
   "solution": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Action\": \"s3:GetObject\",\n    \"Resource\": \"arn:aws:s3:::my-bucket/*\"\n  }]\n}\n",
   "expect": { in: "code", re: /\"Action\":\s*\"s3:GetObject\"/ }
  },
  {
   "slug": "s3-storage",
   "title": "S3 storage",
   "desc": "Understand buckets and objects, and use the AWS CLI to copy a file.",
   "body": "**S3** stores files, called **objects**, inside **buckets**. A bucket name is unique in the world.\n\n~~~\naws s3 cp photo.jpg s3://my-bucket/photo.jpg\naws s3 ls s3://my-bucket\n~~~\n\nS3 is cheap, durable and never runs out of space, which is why many websites keep images and backups there.",
   "starter": "aws s3 ls s3://my-bucket\n",
   "task": "Add a line that uploads the file: <code>aws s3 cp photo.jpg s3://my-bucket/photo.jpg</code>.",
   "solution": "aws s3 cp photo.jpg s3://my-bucket/photo.jpg\naws s3 ls s3://my-bucket\n",
   "expect": { in: "code", re: /aws\s+s3\s+cp\s+photo\.jpg\s+s3:\/\/my-bucket\/photo\.jpg/ }
  },
  {
   "slug": "lambda",
   "title": "Lambda functions",
   "desc": "Write a serverless Lambda handler in Python.",
   "body": "**Lambda** runs your function only when something happens (a web request, a new file). You pay only for the time it runs. There are no servers to manage.\n\n~~~\ndef lambda_handler(event, context):\n    return {\"statusCode\": 200, \"body\": \"Hello\"}\n~~~\n\nAWS calls [[lambda_handler]] with the [[event]] that triggered it.",
   "starter": "def lambda_handler(event, context):\n    return {\"statusCode\": 500, \"body\": \"Hello\"}\n",
   "task": "Fix the status code so a success returns <code>200</code>.",
   "solution": "def lambda_handler(event, context):\n    return {\"statusCode\": 200, \"body\": \"Hello\"}\n",
   "expect": { in: "code", re: /\"statusCode\":\s*200/ }
  }
 ]
};
