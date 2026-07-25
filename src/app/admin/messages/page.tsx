import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Mail } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";
import { updateMessageStatusAction } from "@/features/admin/message-actions";

export const metadata: Metadata = { title: "Contact Messages" };

const STATUS_TONE = { NEW: "accent", READ: "neutral", RESOLVED: "success" } as const;

export default async function AdminMessagesPage() {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });

  if (messages.length === 0) {
    return (
      <EmptyState icon={<Mail className="h-10 w-10" />} title="No messages yet" description="Contact form submissions will appear here." />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-foreground">Contact Messages</h1>

      <div className="flex flex-col gap-4">
        {messages.map((message) => (
          <Card key={message.id}>
            <CardContent>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-foreground">{message.subject}</p>
                    <Badge tone={STATUS_TONE[message.status]}>{message.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {message.name} &lt;{message.email}&gt; · {formatDateTime(message.createdAt)}
                  </p>
                </div>
                <div className="flex gap-2">
                  {message.status !== "READ" && (
                    <form action={updateMessageStatusAction}>
                      <input type="hidden" name="id" value={message.id} />
                      <input type="hidden" name="status" value="READ" />
                      <Button type="submit" variant="outline" size="sm">
                        Mark read
                      </Button>
                    </form>
                  )}
                  {message.status !== "RESOLVED" && (
                    <form action={updateMessageStatusAction}>
                      <input type="hidden" name="id" value={message.id} />
                      <input type="hidden" name="status" value="RESOLVED" />
                      <Button type="submit" size="sm">
                        Mark resolved
                      </Button>
                    </form>
                  )}
                </div>
              </div>
              <p className="mt-4 whitespace-pre-line text-sm text-foreground">{message.message}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
