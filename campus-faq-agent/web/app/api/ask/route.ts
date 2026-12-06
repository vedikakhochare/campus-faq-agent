import { NextResponse } from "next/server";
import { answerQuestion } from "@/lib/faq";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON body with a question." }, { status: 400 });
  }

  const question =
    typeof body === "object" &&
    body !== null &&
    "question" in body &&
    typeof body.question === "string"
      ? body.question.trim()
      : "";

  if (!question) {
    return NextResponse.json({ error: "Ask a question." }, { status: 400 });
  }
  if (question.length > 500) {
    return NextResponse.json(
      { error: "Ask a question of 500 characters or fewer." },
      { status: 400 },
    );
  }

  return NextResponse.json(answerQuestion(question));
}
