# Task definition 是「如何啟動一個容器」的版本化規格；service 是「維持幾份、掛哪個 TG」。
# 兩者分開是 ECS 的部署模型：改 image/cpu 會產生新 revision，service 再引用新 revision。
resource "aws_ecs_task_definition" "app" {
  family                   = "pf-dev-calculator"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"   # Fargate 必要；每個 task 有自己的 ENI/私有 IP
  cpu                      = "256"      # 0.25 vCPU：FastAPI 計算工具的 dev 最小合理配置
  memory                   = "512"      # Fargate 的 cpu/memory 必須是支援的組合，不可任意填
  execution_role_arn       = data.aws_iam_role.execution.arn

  # 刻意省略 task_role_arn：應用只算數，不呼叫 S3/DynamoDB/SSM 等 AWS API。
  # execution role 是 Fargate agent 拉映像/寫日誌用；task role 才會變成容器內憑證。
  runtime_platform {
    operating_system_family = "LINUX"
    cpu_architecture        = "X86_64"   # 對齊 M2b.3 的 docker build --platform linux/amd64
  }

  container_definitions = jsonencode([
    {
      name      = "pfpro"
      image     = "${data.aws_ecr_repository.app.repository_url}:${var.image_tag}"
      essential = true

      portMappings = [
        {
          name          = "http"
          containerPort = 8080
          hostPort      = 8080       # awsvpc 下必須與 containerPort 相同
          protocol      = "tcp"
          appProtocol   = "http"
        }
      ]

      logConfiguration = {
        logDriver = "awslogs"
        options = {
          awslogs-group         = data.aws_cloudwatch_log_group.ecs.name
          awslogs-region        = data.aws_region.current.name
          awslogs-stream-prefix = "pfpro"
        }
      }
    }
  ])

  tags = {
    Name = "pf-dev-task-calculator"
    Task = "m2b-5"
  }
}

resource "aws_ecs_service" "app" {
  name            = "pf-dev-calculator"
  cluster         = data.aws_ecs_cluster.platform.arn
  task_definition = aws_ecs_task_definition.app.arn
  desired_count   = 1
  launch_type     = "FARGATE"

  # ALB 可能先做一次失敗的 health check；給容器啟動與註冊留下 60 秒，
  # 避免剛啟動就被 service 判定不健康而反覆替換。
  health_check_grace_period_seconds = 60

  # 部署失敗時讓 ECS 自動回到上一個可用 revision；這是 CreateService 的內建欄位，
  # 不是另接一條 CI/CD 或自寫 rollback script。
  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  network_configuration {
    subnets          = [data.aws_subnet.private.id]
    security_groups  = [data.aws_security_group.fargate.id]
    assign_public_ip = false   # private subnet + endpoints，無 NAT，也不應有公網 IP
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.app.arn
    container_name   = "pfpro"  # 必須與 container_definitions 的 name 完全相同
    container_port   = 8080
  }

  # TG 已由 load_balancer 引用；額外依賴 listener rule 是讓「入口已接線」
  # 早於 task 啟動，避免部署中途把流量送到尚未準備好的路由。
  depends_on = [aws_lb_listener_rule.app]

  tags = {
    Name = "pf-dev-service-calculator"
    Task = "m2b-5"
  }
}