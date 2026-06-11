import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";

export function NotFoundPage() {
  return (
    <EmptyState
      title="页面不存在"
      description="当前路由没有对应页面。"
      action={<Link to="/"><Button>返回工作台</Button></Link>}
    />
  );
}
