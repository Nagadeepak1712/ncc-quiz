import { NextResponse } from 'next/server';
// import { PrismaClient } from '@prisma/client';
// const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { regimentalNumber, type, description } = body;

    // Simulate saving violation to database
    // await prisma.violation.create({ data: { cadetId: '...', type, description }});
    console.log(`[VIOLATION API] ${type} logged for ${regimentalNumber || 'Cadet'}: ${description}`);

    return NextResponse.json({ success: true, message: 'Violation logged successfully' });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to log violation' }, { status: 500 });
  }
}
