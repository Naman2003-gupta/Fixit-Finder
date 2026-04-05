// app/api/chats/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import type { Model } from 'mongoose';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db/mongoose';
import Chat from '@/lib/models/Chat';

export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await connectDB();
  const ChatModel = Chat as Model<any>;

  const chats = await ChatModel.find({ userId }).sort({ updatedAt: -1 });

  return NextResponse.json({ chats });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { projectName, messages } = await req.json();

  if (!projectName || !messages) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  await connectDB();
  const ChatModel = Chat as Model<any>;

  const chat = await ChatModel.create({
    userId,
    projectName,
    messages,
  });

  return NextResponse.json({ chat }, { status: 201 });
}
