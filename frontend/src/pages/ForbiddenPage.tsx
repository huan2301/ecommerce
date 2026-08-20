import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";
import { useNavigate } from "react-router";

const ForbiddenPage = () => {
  const navigate = useNavigate();

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-background p-4 text-center">
      <div className="mb-4 rounded-full bg-destructive/10 p-6">
        <ShieldAlert className="h-16 w-16 text-destructive" />
      </div>
      <h1 className="mb-2 text-4xl font-bold tracking-tight">403 - Truy cập bị từ chối</h1>
      <p className="mb-8 text-muted-foreground">
        Rất tiếc, bạn không có quyền truy cập vào khu vực này. <br />
        Vui lòng liên hệ quản trị viên nếu bạn cho rằng đây là một sự nhầm lẫn.
      </p>
      <div className="flex gap-4">
        <Button variant="outline" onClick={() => navigate(-1)}>
          Quay lại
        </Button>
        <Button onClick={() => navigate("/")}>
          Về trang chủ
        </Button>
      </div>
    </div>
  );
};

export default ForbiddenPage;