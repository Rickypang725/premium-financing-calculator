terraform {
  required_version = ">= 1.5"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0" # 與 cloud-lab 同大版本；避免兩 repo 同時引入不同 provider 行為
    }
  }
}