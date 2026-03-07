export function SystemMessage({ content }: { content: string; timestamp: string }) {
  return (
    <div className="flex justify-center py-2">
      <div className="rounded-full bg-navy-100/60 px-3 py-1">
        <p className="text-xs text-dim">{content}</p>
      </div>
    </div>
  );
}
