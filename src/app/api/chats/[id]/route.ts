// app/api/chats/[id]/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import type { Model } from 'mongoose';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db/mongoose';
import Chat from '@/lib/models/Chat';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  const { id } = await params;
  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await connectDB();
  const ChatModel = Chat as Model<any>;

  const chat = await ChatModel.findOne({ _id: id, userId });

  if (!chat) {
    return NextResponse.json({ error: 'Chat not found' }, { status: 404 });
  }

  return NextResponse.json({ chat });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  const { id } = await params;
  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await connectDB();
  const ChatModel = Chat as Model<any>;

  const result = await ChatModel.deleteOne({ _id: id, userId });

  if (result.deletedCount === 0) {
    return NextResponse.json({ error: 'Chat not found' }, { status: 404 });
  }

  return NextResponse.json({ message: 'Chat deleted' });
}
