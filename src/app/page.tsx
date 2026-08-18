import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { getOwnChildForParent } from "@/lib/access/child-access";

export default async function HomePage() {
  const viewer = await getSessionUser();

  if (!viewer) {
    redirect("/login");
  }

  if (viewer.role === "center_manager") {
    redirect("/children");
  }

  const ownChild = await getOwnChildForParent(viewer);
  if (ownChild) {
    redirect(`/children/${ownChild.id}`);
  }

  return (
    <main className="page">
      <h1>Brilliant Stars</h1>
      <p className="muted">No child is linked to your account yet.</p>
    </main>
  );
}
