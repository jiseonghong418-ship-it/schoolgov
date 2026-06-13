import { redirect } from "next/navigation";
import { PetitionStatus, Role } from "@prisma/client";
import { changeStatus, createGovernmentProposal, createNotice } from "@/lib/actions";
import { getSession } from "@/lib/auth";
import { allowedTransitions, canAccessDashboard } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { formatStatus } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session?.user) redirect("/auth/login");
  if (!canAccessDashboard(session.user.role)) redirect("/petitions");

  const [users, petitions, proposals, feedback, notices] = await Promise.all([
    prisma.user.findMany({ orderBy: { role: "asc" } }),
    prisma.petition.findMany({
      orderBy: { updatedAt: "desc" },
      include: { author: { select: { name: true } } }
    }),
    prisma.petition.count({
      where: {
        status: {
          in: [
            PetitionStatus.PROPOSED,
            PetitionStatus.COMMITTEE_REVIEW,
            PetitionStatus.ASSEMBLY_PENDING,
            PetitionStatus.APPROVED,
            PetitionStatus.IMPLEMENTING
          ]
        }
      }
    }),
    prisma.feedback.count(),
    prisma.notice.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { publisher: { select: { name: true } } }
    })
  ]);

  const stats = [
    ["Users", users.length],
    ["Petitions", petitions.length],
    ["Active proposals", proposals],
    ["Feedback", feedback],
    ["Notices", notices.length]
  ];

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-3xl font-bold tracking-normal">Admin Dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Authorized workspace for proposal management, status updates, statistics, and user review.
        </p>
      </div>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map(([label, value]) => (
          <Card key={label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">{label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{value}</p>
            </CardContent>
          </Card>
        ))}
      </section>
      <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader>
            <CardTitle>Proposal Management</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {petitions.map((petition) => {
              const transitions = allowedTransitions(session.user.role, petition.status);
              return (
                <div
                  key={petition.id}
                  className="grid gap-3 rounded-md border p-4 lg:grid-cols-[1fr_auto]"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold">{petition.title}</h2>
                      <Badge>{formatStatus(petition.status)}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {petition.author.name} | {petition.supportCount} supports
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {transitions.map((status) => (
                      <form action={changeStatus} key={status}>
                        <input type="hidden" name="petitionId" value={petition.id} />
                        <input type="hidden" name="toStatus" value={status} />
                        <Button size="sm">Move to {formatStatus(status)}</Button>
                      </form>
                    ))}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>User Management</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {users.map((user) => (
              <div key={user.id} className="rounded-md border p-3 text-sm">
                <p className="font-medium">{user.name}</p>
                <p className="text-muted-foreground">{user.email}</p>
                <Badge className="mt-2">{user.role}</Badge>
              </div>
            ))}
            {session.user.role === Role.ADMIN ? (
              <p className="text-xs text-muted-foreground">
                Administration Office accounts can publish notices and manage implementation.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </section>
      {session.user.role === Role.ADMIN ? (
        <section className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Publish Notice</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form action={createNotice} className="space-y-3">
                <input
                  name="title"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  placeholder="Notice title"
                  required
                />
                <textarea
                  name="body"
                  className="min-h-24 w-full rounded-md border bg-background px-3 py-2 text-sm"
                  placeholder="Notice body"
                  required
                />
                <Button>Publish notice</Button>
              </form>
              {notices.map((notice) => (
                <div key={notice.id} className="rounded-md border p-3 text-sm">
                  <p className="font-medium">{notice.title}</p>
                  <p className="text-muted-foreground">{notice.body}</p>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Government Proposal</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={createGovernmentProposal} className="space-y-3">
                <input
                  name="title"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  placeholder="Proposal title"
                  required
                />
                <input
                  name="category"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  placeholder="Category"
                  required
                />
                <textarea
                  name="description"
                  className="min-h-24 w-full rounded-md border bg-background px-3 py-2 text-sm"
                  placeholder="Implementation proposal"
                  required
                />
                <Button>Create government proposal</Button>
              </form>
            </CardContent>
          </Card>
        </section>
      ) : null}
    </main>
  );
}
