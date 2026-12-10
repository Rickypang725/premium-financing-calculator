# target_type=ip 是 Fargate/awsvpc 的必要條件：ALB 的目標是 task ENI 的私有 IP，
# 不是 EC2 instance id。port/health check 屬於應用知識，所以資源住在 Repo 2。
resource "aws_lb_target_group" "app" {
  name        = "pf-dev-calculator"
  port        = 8080
  protocol    = "HTTP"
  target_type = "ip"
  vpc_id      = data.aws_vpc.platform.id
  
  # dev 環境縮短 drain window：destroy/redeploy 唔使死等 5 分鐘。
  # 30s 遠大於本 API 任何 in-flight request 嘅 p99——graceful drain 語義保留。
  # prod 預設 300 係 deliberate safety default（保長請求），唔係坑位；日後上 prod 要重新評估。
  deregistration_delay = 30

  health_check {
    enabled             = true
    path                = "/healthz" # 對齊 M1 FastAPI，而非另造 /health
    protocol            = "HTTP"
    port                = "traffic-port"
    matcher             = "200"
    interval            = 30
    timeout             = 5
    healthy_threshold   = 2
    unhealthy_threshold = 3
  }

  tags = {
    Name = "pf-dev-tg-calculator"
    Task = "m2b-4"
  }
}

# 平台 listener 的 default 仍是固定 503；本 rule 以較高優先權接管所有 path。
# 保留 default 的價值：日後刪除應用 rule，入口會回到明示的「未就緒」，不會黑洞。
resource "aws_lb_listener_rule" "app" {
  listener_arn = data.aws_lb_listener.http.arn
  priority     = 100

  action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.app.arn
  }

  condition {
    path_pattern {
      values = ["/*"]
    }
  }

  tags = {
    Name = "pf-dev-rule-calculator"
    Task = "m2b-4"
  }
}