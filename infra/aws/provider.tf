provider "aws" {
  region = var.region

  # 共通血統標籤集中一層；個別資源只補 Name/Task。
  # 這也表示 deployer 需要各服務的 tag read/write actions（M2b.1 已補）。
  default_tags {
    tags = {
      Project     = "premium-financing-calculator"
      Environment = "dev"
      ManagedBy   = "terraform"
    }
  }
}