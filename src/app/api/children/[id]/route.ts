import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { getChildForViewer } from "@/lib/access/child-access";
import { NotFoundError } from "@/lib/access/errors";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const viewer = await getSessionUser();
  if (!viewer) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const child = await getChildForViewer(id, viewer);
    return NextResponse.json({ child });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    throw error;
  }
}
