import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { skill } = await req.json();

    if (!skill) {
      return NextResponse.json(
        { error: "Skill is required" },
        { status: 400 }
      );
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "Missing GROQ_API_KEY" },
        { status: 500 }
      );
    }

    const prompt = `
Generate a structured hierarchical roadmap for learning "${skill}".
Return ONLY valid JSON in this exact format:
{
  "id": "root",
  "title": "${skill} Learning Roadmap",
  "children": [
    {
      "id": "1",
      "title": "Topic name",
      "children": [
        {
          "id": "1.1",
          "title": "Subtopic name"
        }
      ]
    }
  ]
}

Rules:
- Each node must have "id" and "title"
- Use "children" array for nested topics
- Create 3-5 main topics with 2-4 subtopics each
- Return ONLY the JSON, no markdown, no explanation
`;

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7,
        }),
      }
    );

    const raw = await response.json();

    console.log("GROQ RESPONSE:", raw);

    if (!response.ok) {
      return NextResponse.json(
        { error: raw },
        { status: 500 }
      );
    }

    // Extract the actual content from Groq response
    const content = raw.choices?.[0]?.message?.content;
    
    if (!content) {
      return NextResponse.json(
        { error: "No content in response" },
        { status: 500 }
      );
    }

    // Parse the JSON from the content
    let roadmapData;
    try {
      // Remove markdown code blocks if present
      const cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      roadmapData = JSON.parse(cleanContent);
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError);
      return NextResponse.json(
        { error: "Failed to parse AI response", raw: content },
        { status: 500 }
      );
    }

    return NextResponse.json(roadmapData);
  } catch (err) {
    console.error("SERVER ERROR:", err);
    return NextResponse.json(
      { error: "Server crashed" },
      { status: 500 }
    );
  }
}
