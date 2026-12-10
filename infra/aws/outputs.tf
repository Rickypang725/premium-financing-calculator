output "app_url" {
  value = "http://${data.aws_lb.platform.dns_name}"
}

output "target_group_arn" {
  value = aws_lb_target_group.app.arn
}