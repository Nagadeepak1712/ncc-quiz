import { NextResponse } from 'next/server';
// import { PrismaClient } from '@prisma/client';
// const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { regimentalNumber, score, percentage, passed, timeTakenSec, violationsCount } = body;

    // Simulate saving result to database
    // await prisma.result.create({ data: { ... }});
    console.log(`[SUBMIT API] Exam submitted for ${regimentalNumber || 'Cadet'}. Score: ${score}, Passed: ${passed}`);

    return NextResponse.json({ success: true, message: 'Exam submitted successfully' });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to submit exam' }, { status: 500 });
  }
}
