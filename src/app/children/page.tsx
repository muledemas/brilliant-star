import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { listChildrenForViewer } from "@/lib/access/child-access";
import { SignOutButton } from "@/components/sign-out-button";

export default async function ChildrenPage() {
  const viewer = await getSessionUser();
  if (!viewer) {
    redirect("/login");
  }

  // Parents don't get a roster — there is nothing to list beyond their own
  // child, so send them straight to it.
  if (viewer.role !== "center_manager") {
    redirect("/");
  }

  const children = await listChildrenForViewer(viewer);

  return (
    <main className="page">
      <div className="topbar">
        <h1>Your center&apos;s children</h1>
        <SignOutButton />
      </div>
      {children.length === 0 && <p className="muted">No children found for your center.</p>}
      {children.map((child) => (
        <Link key={child.id} href={`/children/${child.id}`} className="card">
          <strong>{child.name}</strong>
        </Link>
      ))}
    </main>
  );
}
