export function SystemMessage({ content }: { content: string; timestamp: string }) {
  return (
    <div className="flex justify-center py-2">
      <div className="rounded-full bg-muted/60 px-3 py-1">
        <p className="text-xs text-muted-foreground">{content}</p>
      </div>
    </div>
  );
}
