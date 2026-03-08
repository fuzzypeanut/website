<script lang="ts">
  import Breadcrumb from '$lib/components/Breadcrumb.svelte';
</script>

<svelte:head>
  <title>Deploy on AWS (EC2) — FuzzyPeanut</title>
  <meta name="description" content="Run FuzzyPeanut on an EC2 instance with Docker Compose, backed by RDS PostgreSQL and S3 for file storage." />
</svelte:head>

<Breadcrumb crumbs={[{ label: 'Docs', href: '/docs' }, { label: 'Deploy', href: '/deploy' }, { label: 'AWS (EC2)' }]} />

<section class="page-hero" style="--color: #E65100">
  <div class="container">
    <div class="page-icon" style="background: rgba(230,81,0,0.15); color: #FF9800;">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
      </svg>
    </div>
    <div class="page-hero-text">
      <div class="tag" style="background: rgba(230,81,0,0.15); color: #FF9800;">Amazon Web Services — Docker Compose</div>
      <h1>AWS: EC2 + Managed Services</h1>
      <p>Run FuzzyPeanut on an <strong>EC2</strong> instance with Docker Compose, backed by <strong>RDS PostgreSQL</strong> and <strong>S3</strong> for file storage. Managed database backups, automatic minor-version upgrades, and globally redundant object storage — without Kubernetes.</p>
    </div>
  </div>
</section>

<div class="guide-layout container">

  <nav class="guide-nav">
    <div class="sidebar-label">On this page</div>
    <a href="#prerequisites">Prerequisites</a>
    <a href="#vm">Launch EC2</a>
    <a href="#docker">Install Docker</a>
    <a href="#database">RDS PostgreSQL</a>
    <a href="#storage">S3 Bucket</a>
    <a href="#env">Configure .env</a>
    <a href="#run">Run FuzzyPeanut</a>
    <a href="#tls">TLS & Domain</a>
    <a href="#cost">Cost Estimate</a>
  </nav>

  <article class="guide-content">

    <section id="prerequisites">
      <h2>Prerequisites</h2>
      <ul>
        <li>An <a href="https://aws.amazon.com" target="_blank" rel="noopener">AWS account</a> with billing enabled</li>
        <li>AWS CLI installed and configured (<code>aws configure</code>)</li>
        <li>A domain name with DNS you control</li>
        <li>A VPC with public + private subnets (or use the default VPC to start)</li>
      </ul>
      <pre>{`# Verify CLI access
aws sts get-caller-identity`}</pre>
    </section>

    <section id="vm">
      <h2>Launch an EC2 Instance</h2>
      <p>A <code>t3.medium</code> (2 vCPU / 4 GB) is sufficient for the base stack. Ubuntu 22.04 LTS. The instance needs outbound internet access and inbound ports 22 (SSH), 80, and 443.</p>
      <pre>{`# Find the latest Ubuntu 22.04 LTS AMI in us-east-1
AMI=$(aws ec2 describe-images \
  --owners 099720109477 \
  --filters "Name=name,Values=ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*" \
            "Name=state,Values=available" \
  --query "sort_by(Images, &CreationDate)[-1].ImageId" \
  --output text)

# Create a security group
SG=$(aws ec2 create-security-group \
  --group-name fuzzypeanut-sg \
  --description "FuzzyPeanut web server" \
  --query GroupId --output text)

aws ec2 authorize-security-group-ingress --group-id $SG \
  --ip-permissions \
  IpProtocol=tcp,FromPort=22,ToPort=22,IpRanges=[{CidrIp=0.0.0.0/0}] \
  IpProtocol=tcp,FromPort=80,ToPort=80,IpRanges=[{CidrIp=0.0.0.0/0}] \
  IpProtocol=tcp,FromPort=443,ToPort=443,IpRanges=[{CidrIp=0.0.0.0/0}]

# Launch instance
aws ec2 run-instances \
  --image-id $AMI \
  --instance-type t3.medium \
  --key-name <your-key-pair> \
  --security-group-ids $SG \
  --block-device-mappings DeviceName=/dev/sda1,Ebs={VolumeSize=40} \
  --count 1

# Allocate and associate an Elastic IP
ALLOC=$(aws ec2 allocate-address --domain vpc --query AllocationId --output text)
INSTANCE_ID=<your-instance-id>
aws ec2 associate-address --instance-id $INSTANCE_ID --allocation-id $ALLOC

# SSH in
ssh -i <key.pem> ubuntu@<elastic-ip>`}</pre>
    </section>

    <section id="docker">
      <h2>Install Docker</h2>
      <pre>{`curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker

# Verify
docker run hello-world`}</pre>
    </section>

    <section id="database">
      <h2>RDS PostgreSQL</h2>
      <p>Create an RDS instance in the same region. Use a <strong>DB subnet group</strong> spanning private subnets and a security group allowing port 5432 from the EC2 security group only.</p>
      <pre>{`# Create a DB subnet group (needs at least 2 AZs)
aws rds create-db-subnet-group \
  --db-subnet-group-name fuzzypeanut-db-subnets \
  --db-subnet-group-description "FuzzyPeanut DB subnets" \
  --subnet-ids subnet-aaaa subnet-bbbb

# Security group for RDS — allow 5432 from EC2 SG only
DBSG=$(aws ec2 create-security-group \
  --group-name fuzzypeanut-rds-sg \
  --description "FuzzyPeanut RDS" \
  --query GroupId --output text)

aws ec2 authorize-security-group-ingress --group-id $DBSG \
  --protocol tcp --port 5432 --source-group $SG

# Create the RDS instance
aws rds create-db-instance \
  --db-instance-identifier fuzzypeanut-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version 16 \
  --master-username postgres \
  --master-user-password <strong-password> \
  --allocated-storage 20 \
  --storage-type gp3 \
  --no-publicly-accessible \
  --db-subnet-group-name fuzzypeanut-db-subnets \
  --vpc-security-group-ids $DBSG \
  --backup-retention-period 7

# Wait for instance to be available (3-5 minutes)
aws rds wait db-instance-available --db-instance-identifier fuzzypeanut-db

# Get the endpoint
aws rds describe-db-instances \
  --db-instance-identifier fuzzypeanut-db \
  --query "DBInstances[0].Endpoint.Address" \
  --output text`}</pre>
      <p>Create the per-service databases from the EC2 instance:</p>
      <pre>{`psql -h <rds-endpoint> -U postgres -c "CREATE DATABASE authentik;"
psql -h <rds-endpoint> -U postgres -c "CREATE DATABASE audit;"
psql -h <rds-endpoint> -U postgres -c "CREATE DATABASE calendar;"
psql -h <rds-endpoint> -U postgres -c "CREATE DATABASE contacts;"
psql -h <rds-endpoint> -U postgres -c "CREATE DATABASE files;"
psql -h <rds-endpoint> -U postgres -c "CREATE DATABASE media;"`}</pre>
    </section>

    <section id="storage">
      <h2>S3 Bucket + IAM Credentials</h2>
      <p>FuzzyPeanut's files module speaks the S3 API natively. Create a dedicated bucket and an IAM user with scoped access.</p>
      <pre>{`# Create the bucket (globally unique name)
aws s3api create-bucket \
  --bucket fuzzypeanut-files-<account-id> \
  --region us-east-1

# Block all public access
aws s3api put-public-access-block \
  --bucket fuzzypeanut-files-<account-id> \
  --public-access-block-configuration \
    BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true

# Create an IAM user
aws iam create-user --user-name fuzzypeanut-storage

# Attach an inline policy scoping access to the bucket
aws iam put-user-policy \
  --user-name fuzzypeanut-storage \
  --policy-name fuzzypeanut-s3 \
  --policy-document '{
    "Version": "2012-10-17",
    "Statement": [{
      "Effect": "Allow",
      "Action": ["s3:GetObject","s3:PutObject","s3:DeleteObject","s3:ListBucket"],
      "Resource": [
        "arn:aws:s3:::fuzzypeanut-files-<account-id>",
        "arn:aws:s3:::fuzzypeanut-files-<account-id>/*"
      ]
    }]
  }'

# Generate access keys (note the AccessKeyId and SecretAccessKey)
aws iam create-access-key --user-name fuzzypeanut-storage`}</pre>
      <p>The S3 endpoint for standard AWS regions is <code>https://s3.amazonaws.com</code> (or the regional variant <code>https://s3.us-east-1.amazonaws.com</code>).</p>
    </section>

    <section id="env">
      <h2>Configure .env</h2>
      <p>Clone FuzzyPeanut on your EC2 instance and configure <code>.env</code> to point at RDS and S3.</p>
      <pre>{`git clone https://github.com/fuzzypeanut/fuzzypeanut.git
cd fuzzypeanut
cp .env.example .env`}</pre>
      <p>Edit <code>.env</code> — managed services section:</p>
      <pre>{`# Domain
DOMAIN=yourdomain.com

# Authentik
AUTHENTIK_SECRET_KEY=$(openssl rand -hex 32)
AUTHENTIK_BOOTSTRAP_PASSWORD=<strong-password>

# PostgreSQL — use RDS endpoint for all services
POSTGRES_HOST=<rds-endpoint>.rds.amazonaws.com
POSTGRES_PASSWORD=<strong-password>

# Skip the local postgres container
POSTGRES_ENABLED=false

# Files module — AWS S3
FILES_S3_ENABLED=true
FILES_S3_ENDPOINT=https://s3.amazonaws.com
FILES_S3_BUCKET=fuzzypeanut-files-<account-id>
FILES_S3_REGION=us-east-1
FILES_S3_ACCESS_KEY=<iam-access-key-id>
FILES_S3_SECRET_KEY=<iam-secret-access-key>

# Provisioning
PROVISIONING_SECRET=$(openssl rand -hex 32)`}</pre>
    </section>

    <section id="run">
      <h2>Run FuzzyPeanut</h2>
      <pre>{`# Start without the local postgres service
docker compose --profile managed up -d

# Or scale postgres to zero if using the standard compose file:
docker compose up -d --scale postgres=0

# Check all services are healthy
docker compose ps`}</pre>
      <p>FuzzyPeanut will be available on port 80 and 443 once TLS is configured.</p>
    </section>

    <section id="tls">
      <h2>TLS & Domain</h2>
      <p>Point your domain's A record to the Elastic IP, then use Certbot:</p>
      <pre>{`# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain certificates (ensure DNS has propagated first)
sudo certbot --nginx -d yourdomain.com -d auth.yourdomain.com -d mail.yourdomain.com`}</pre>
      <p>Certbot will auto-renew. FuzzyPeanut's nginx config already listens on 443 — Certbot patches it in place.</p>
    </section>

    <section id="cost">
      <h2>Cost Estimate</h2>
      <table>
        <thead><tr><th>Resource</th><th>Spec</th><th>~Cost/mo</th></tr></thead>
        <tbody>
          <tr><td>EC2 Instance</td><td>t3.medium (2 vCPU / 4 GB)</td><td>~$30</td></tr>
          <tr><td>RDS PostgreSQL</td><td>db.t3.micro, 20 GB gp3</td><td>~$15</td></tr>
          <tr><td>S3 Storage</td><td>100 GB + requests</td><td>~$3–5</td></tr>
          <tr><td>Elastic IP</td><td>1× (free while attached)</td><td>~$0</td></tr>
          <tr><td>Data transfer</td><td>Outbound to internet</td><td>~$5–15</td></tr>
          <tr><td><strong>Total</strong></td><td></td><td><strong>~$53–65/mo</strong></td></tr>
        </tbody>
      </table>
      <p>Upgrade to <code>t3.large</code> + <code>db.t3.small</code> for more headroom at ~$75–90/mo. Switch to Savings Plan or Reserved Instances for ~30% off on long-running workloads.</p>
    </section>

  </article>
</div>

<section class="cta-band">
  <div class="container">
    <p>Want full Kubernetes? See the <a href="/deploy/aws">EKS guide</a>.</p>
    <a href="/get-started" class="btn-primary">Docker Compose quick start →</a>
  </div>
</section>

<style>
  .page-hero {
    background: var(--hero-bg);
    padding: 72px 0 60px;
  }
  .page-hero h1 { font-size: clamp(1.8rem, 4vw, 2.8rem); color: #fff; margin-bottom: 16px; }
  .page-hero p { font-size: 1rem; color: rgba(255,255,255,0.65); max-width: 640px; line-height: 1.7; }
  .page-hero p strong { color: rgba(255,255,255,0.9); }
  .page-icon {
    width: 56px; height: 56px; border-radius: 14px;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 20px;
  }
  .tag {
    display: inline-block; padding: 4px 12px; border-radius: 20px;
    font-size: 0.75rem; font-weight: 700; letter-spacing: 0.05em;
    text-transform: uppercase; margin-bottom: 14px;
  }

  .guide-layout {
    display: grid;
    grid-template-columns: 220px 1fr;
    gap: 48px;
    padding-top: 60px;
    padding-bottom: 80px;
    align-items: start;
  }
  .guide-nav {
    position: sticky;
    top: calc(var(--nav-h) + 48px);
    max-height: calc(100vh - var(--nav-h) - 72px);
    overflow-y: auto;
    display: flex; flex-direction: column; gap: 4px;
  }
  .sidebar-label {
    font-size: 0.7rem; font-weight: 700; letter-spacing: 0.1em;
    text-transform: uppercase; color: var(--text-faint);
    padding: 0 12px; margin-bottom: 6px; margin-top: 8px;
  }
  .guide-nav a {
    font-size: 0.88rem; color: var(--text-muted);
    padding: 6px 12px; border-radius: var(--radius-sm); transition: all 0.15s;
  }
  .guide-nav a:hover { color: var(--text); background: var(--surface-warm); }

  .guide-content { min-width: 0; display: flex; flex-direction: column; gap: 56px; }
  .guide-content section { display: flex; flex-direction: column; gap: 16px; }
  .guide-content h2 { font-size: 1.35rem; padding-bottom: 10px; border-bottom: 2px solid var(--border); }
  .guide-content p { font-size: 0.95rem; color: var(--text-muted); line-height: 1.7; }
  .guide-content ul { list-style: none; display: flex; flex-direction: column; gap: 8px; }
  .guide-content li { font-size: 0.92rem; color: var(--text-muted); padding-left: 20px; position: relative; }
  .guide-content li::before { content: '→'; position: absolute; left: 0; color: var(--primary); font-weight: 700; }
  .guide-content a { color: var(--primary); font-weight: 500; }

  pre {
    background: var(--hero-bg); color: #e2e8f0;
    padding: 20px 24px; border-radius: var(--radius);
    overflow-x: auto; font-size: 0.82rem; line-height: 1.7;
    font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
    scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.15) transparent;
  }
  code {
    background: var(--border); padding: 2px 6px; border-radius: 4px;
    font-size: 0.83em; font-family: 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
  }
  table { border-collapse: collapse; width: 100%; }
  th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid var(--border); font-size: 0.88rem; }
  th { font-weight: 700; color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.06em; background: var(--surface); }
  td strong { font-weight: 700; }

  .cta-band { background: var(--primary); padding: 48px 0; }
  .cta-band .container { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 20px; }
  .cta-band p { font-size: 1.1rem; color: rgba(255,255,255,0.9); }
  .cta-band a:not(.btn-primary) { color: #fff; font-weight: 600; text-decoration: underline; }
  .btn-primary {
    background: #fff; color: var(--primary); padding: 12px 24px;
    border-radius: var(--radius-sm); font-weight: 700; font-size: 0.95rem;
    white-space: nowrap; transition: all 0.15s;
  }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }

  @media (max-width: 900px) {
    .guide-layout { grid-template-columns: 1fr; }
    .guide-nav { position: static; flex-direction: row; flex-wrap: wrap; gap: 6px; }
    .sidebar-label { display: none; }
  }
</style>
