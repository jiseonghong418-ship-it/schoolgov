import { PetitionStatus } from "@prisma/client";
import { addFeedback } from "@/lib/actions";
import { getSession } from "@/lib/auth";
import { oppositionThreshold } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { formatDate, formatStatus } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export default async function FeedbackBoardPage() {
  const session = await getSession();
  const policies = await prisma.petition.findMany({
    where: { status: { in: [PetitionStatus.FEEDBACK, PetitionStatus.RECONSIDERATION] } },
    orderBy: { updatedAt: "desc" },
    include: {
      feedback: {
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true } } }
      }
    }
  });

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-3xl font-bold tracking-normal">Feedback Board</h1>
        <p className="mt-2 text-muted-foreground">
          Students can leave opinions or oppose completed policies. {oppositionThreshold} opposed
          responses automatically create a reconsideration request.
        </p>
      </div>
      {policies.map((policy) => {
        const opposition = policy.feedback.filter((item) => item.opposed).length;
        return (
          <Card key={policy.id}>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <CardTitle>{policy.title}</CardTitle>
                <Badge>{formatStatus(policy.status)}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{policy.description}</p>
              <p className="text-sm font-medium">
                Opposition: {opposition}/{oppositionThreshold}
              </p>
              {session?.user ? (
                <form action={addFeedback} className="space-y-2">
                  <input type="hidden" name="petitionId" value={policy.id} />
                  <Textarea name="body" placeholder="Leave an opinion" required />
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="opposed" className="h-4 w-4" />
                    Oppose this policy
                  </label>
                  <Button>Submit feedback</Button>
                </form>
              ) : null}
              <div className="space-y-2">
                {policy.feedback.map((item) => (
                  <div key={item.id} className="rounded-md border bg-muted/50 p-3 text-sm">
                    <p>{item.body}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.user.name} | {formatDate(item.createdAt)}
                      {item.opposed ? " | Opposed" : ""}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </main>
  );
}
