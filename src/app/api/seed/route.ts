import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import type { Model } from 'mongoose';
import { connectDB } from '@/lib/db/mongoose';
import User from '@/models/User';

export async function GET() {
  try {
    await connectDB();
    const UserModel = User as Model<any>;
    
    // Check if guest user already exists
    const existingGuest = await UserModel.findOne({ email: 'guest@fixitfinder.com' });
    
    if (existingGuest) {
      return NextResponse.json({ 
        message: 'Guest user already exists!',
        guest: {
          email: existingGuest.email,
          name: existingGuest.name
        }
      });
    }
    
    // Create guest user
    const hashedPassword = await bcrypt.hash('guest123', 10);
    
    const guestUser = await UserModel.create({
      name: 'Guest User',
      email: 'guest@fixitfinder.com',
      password: hashedPassword,
      role: 'user',
      badges: ['👤 Guest'],
      xp: 0,
    });
    
    return NextResponse.json({ 
      message: 'Guest user created successfully!',
      guest: {
        email: guestUser.email,
        password: 'guest123',
        name: guestUser.name
      }
    });
  } catch (error) {
    console.error('Error creating guest user:', error);
    return NextResponse.json({ error: 'Failed to create guest user' }, { status: 500 });
  }
}
