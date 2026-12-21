import { NextResponse } from "next/server";
import { getMongoDatabase } from "../../lib/mongodb";
import { getSupabaseServerClient } from "../../lib/supabase/server";

export async function GET() {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Sign in with Google to view your analysis history." },
      { status: authError?.status >= 500 ? 503 : 401 },
    );
  }

  if (!process.env.MONGODB_URI) {
    return NextResponse.json({ configured: false, history: [] });
  }

  try {
    const database = await getMongoDatabase();
    const records = await database
      .collection("analyses")
      .find({ userId: user.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    return NextResponse.json({
      configured: true,
      history: records.map((record) => ({
        id: record._id.toString(),
        resumeName: record.resumeName,
        score: record.score,
        response: record.response,
        expectedInterviewQuestions: record.expectedInterviewQuestions,
        createdAt: record.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("MongoDB analysis history load failed:", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
    return NextResponse.json(
      { error: "Could not load your analysis history. Please try again." },
      { status: 503 },
    );
  }
}
