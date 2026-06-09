import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface NavigationBarProps {
  previousId: string | null;
  nextId: string | null;
}

export function NavigationBar({ previousId, nextId }: NavigationBarProps) {
  return (
    <div className="flex items-center justify-between pt-8 mt-8 border-t">
      {previousId ? (
        <Link href={`/chapters/${previousId}`}>
          <Button variant="outline">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Previous
          </Button>
        </Link>
      ) : (
        <Button variant="outline" disabled>
          <ChevronLeft className="mr-1 h-4 w-4" />
          Previous
        </Button>
      )}
      {nextId ? (
        <Link href={`/chapters/${nextId}`}>
          <Button variant="outline">
            Next
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </Link>
      ) : (
        <Button variant="outline" disabled>
          Next
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
