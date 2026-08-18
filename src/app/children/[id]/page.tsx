import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getSessionUser } from "@/lib/session";
import { getChildForViewer } from "@/lib/access/child-access";
import { NotFoundError } from "@/lib/access/errors";
import { SignOutButton } from "@/components/sign-out-button";

interface ChildPageProps {
  params: Promise<{ id: string }>;
}

export default async function ChildPage({ params }: ChildPageProps) {
  const viewer = await getSessionUser();
  if (!viewer) {
    redirect("/login");
  }

  const { id } = await params;

  // getChildForViewer is the same authorization function used by
  // /api/children/[id] — this is the one and only place a child record is
  // read for display, so the ownership/center check can't be bypassed by
  // hitting this URL directly with someone else's id.
  let child;
  try {
    child = await getChildForViewer(id, viewer);
  } catch (error) {
    if (error instanceof NotFoundError) {
      notFound();
    }
    throw error;
  }

  return (
    <main className="page">
      <div className="topbar">
        {viewer.role === "center_manager" ? (
          <Link href="/children">&larr; Back to roster</Link>
        ) : (
          <span />
        )}
        <SignOutButton />
      </div>
      <h1>{child.name}</h1>
      <div className="card">
        <p>
          <strong>Date of birth:</strong>{" "}
          {child.dateOfBirth.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
        <p>
          <strong>Health / allergy note:</strong> {child.healthNote}
        </p>
      </div>
    </main>
  );
}
