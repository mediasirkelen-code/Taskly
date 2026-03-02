import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ActivityItem = {
  id: string;
  consumer_name: string | null;
  consumer_avatar: string | null;
  action: string;
};

export function RecentActivityList({ items }: { items: ActivityItem[] }) {
  if (!items.length) {
    return (
      <Card className="p-0">
        <CardHeader className="p-5 pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Nylig aktivitet
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <p className="text-sm text-muted-foreground">Ingen aktivitet ennå</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="p-0">
      <CardHeader className="p-5 pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Nylig aktivitet
        </CardTitle>
      </CardHeader>
      <CardContent className="px-5 pb-5">
        <ul className="space-y-3">
          {items.map((item) => {
            const initials = item.consumer_name
              ? item.consumer_name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2)
              : "?";

            return (
              <li key={item.id} className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={item.consumer_avatar ?? undefined} />
                  <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {item.consumer_name || "Ukjent bruker"}
                  </p>
                  <p className="text-xs text-muted-foreground">{item.action}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
