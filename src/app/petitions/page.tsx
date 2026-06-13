import { createPetition } from "@/lib/actions";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PetitionCard } from "@/components/petition-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default async function PetitionBoardPage() {
  const session = await getSession();
  const petitions = await prisma.petition.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { name: true } },
      comments: {
        orderBy: { createdAt: "desc" },
        take: 3,
        include: { user: { select: { name: true } } }
      }
    }
  });

  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[380px_1fr]">
      <aside>
        <Card className="sticky top-24">
          <CardHeader>
            <CardTitle>Create Petition</CardTitle>
          </CardHeader>
          <CardContent>
            {session?.user ? (
              <form action={createPetition} className="space-y-3">
                <Input name="title" placeholder="Petition title" required />
                <Input name="category" placeholder="Category" required />
                <Textarea name="description" placeholder="Describe the policy change" required />
                <Button className="w-full">Submit petition</Button>
              </form>
            ) : (
              <p className="text-sm text-muted-foreground">Login to create a petition.</p>
            )}
          </CardContent>
        </Card>
      </aside>
      <section className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold tracking-normal">Petition Board</h1>
          <p className="mt-2 text-muted-foreground">
            Students can create, support, comment on, and track petitions through the full workflow.
          </p>
        </div>
        {petitions.map((petition) => (
          <PetitionCard
            key={petition.id}
            petition={petition}
            user={
              session?.user
                ? { id: session.user.id, role: session.user.role }
                : undefined
            }
          />
        ))}
      </section>
    </main>
  );
}
