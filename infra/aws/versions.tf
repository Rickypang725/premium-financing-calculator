terraform {
  required_version = ">= 1.11"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # backend 唔支援 variable interpolation；與 cloud-lab 同一 bucket、獨立 key。
  # 只保存 Repo 2 state，唔係 terraform_remote_state，唔改變 M2b 跨 repo data-source 契約。
  backend "s3" {
    bucket       = "tf-state-433269483086"
    key          = "premium-financing-calculator/envs/dev/terraform.tfstate"
    region       = "ap-east-1"
    use_lockfile = true
    encrypt      = true
  }
}