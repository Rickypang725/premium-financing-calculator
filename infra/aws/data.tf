# cloud-lab M2.7 的 pf_* outputs 是契約文件；以下是實際的單向查詢。
# 不複製 ARN/ID 進 tfvars：全毀重建後 SG/subnet/listener id 會變，name/tag 才是穩定錨點。
data "aws_region" "current" {}

data "aws_vpc" "platform" {
  filter {
    name   = "tag:Name"
    values = ["cloudlab-dev-vpc"]
  }
}

data "aws_subnet" "private" {
  filter {
    name   = "tag:Name"
    values = ["cloudlab-dev-subnet-private"] # M1.1 的原始 Name，不是私有命名猜測
  }
}

data "aws_security_group" "fargate" {
  filter {
    name   = "group-name"
    values = ["cloudlab-dev-sg-fargate-tasks"]
  }
}

data "aws_ecr_repository" "app" {
  name = "cloudlab-dev-app"
}

data "aws_ecs_cluster" "platform" {
  cluster_name = "cloudlab-dev"
}

data "aws_iam_role" "execution" {
  name = "cloudlab-dev-ecs-execution"
}

data "aws_cloudwatch_log_group" "ecs" {
  name = "/ecs/cloudlab-dev"
}

data "aws_lb" "platform" {
  name = "cloudlab-dev-alb"
}

data "aws_lb_listener" "http" {
  load_balancer_arn = data.aws_lb.platform.arn
  port              = 80
}