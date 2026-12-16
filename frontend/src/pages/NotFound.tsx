import { Link } from "react-router-dom";
import { Compass, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/EmptyState";

export default function NotFound() {
  return (
    <Card className="mx-auto max-w-xl">
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The page you are looking for does not exist or has been moved."
        action={
          <Button asChild>
            <Link to="/">
              <LayoutDashboard /> Back to Dashboard
            </Link>
          </Button>
        }
      />
    </Card>
  );
}
