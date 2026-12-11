import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteCardByToken, getCardByToken, getTemplateById, verifyCardDeleteToken } from "@/lib/db";
import { deleteStoredImage } from "@/lib/storage";

export async function GET(
  _req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const card = getCardByToken(token, true);
  if (!card) {
    return NextResponse.json({ error: "Greeting card not found." }, { status: 404 });
  }
  const template = getTemplateById(card.templateId);
  return NextResponse.json({ card, template });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const deleteToken = req.headers.get("x-delete-token") || "";
  const isAdmin = await isAdminAuthenticated();
  const isCreator = deleteToken ? verifyCardDeleteToken(token, deleteToken) : false;

  if (!isAdmin && !isCreator) {
    return NextResponse.json({ error: "Unauthorized to delete this card." }, { status: 403 });
  }

  const mediaToken = deleteCardByToken(token);
  if (mediaToken) {
    deleteStoredImage(mediaToken);
  }
  return NextResponse.json({ deleted: true });
}
