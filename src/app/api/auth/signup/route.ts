import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import type { Model } from 'mongoose';
import { connectDB } from '@/lib/db/mongoose';
import User from '@/models/User';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, password } = body;

    // Validate input
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    await connectDB();

    // Check if user already exists
    const UserModel = User as Model<any>;
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await UserModel.create({
      name,
      email,
      password: hashedPassword,
      role: 'user',
      badges: ['🔧 Rookie Fixer'],
      xp: 0,
    });

    return NextResponse.json(
      { 
        message: 'User created successfully', 
        userId: user._id,
        user: { name: user.name, email: user.email }
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
