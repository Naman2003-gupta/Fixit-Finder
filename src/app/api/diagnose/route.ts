import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  let text = 'device issue';

  try {
    const formData = await request.formData();
    text = (formData.get('text') as string) || 'device issue';
    
    if (!text) {
      return NextResponse.json(
        { error: 'Please describe your problem' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey || apiKey === 'your_gemini_key_here') {
      return NextResponse.json({
        success: true,
        solution: getMockSolution(text),
        message: 'Using mock response - Add your Gemini API key to .env.local'
      });
    }

    const prompt = `You are a professional repair technician. The user has a problem: "${text}".

Provide a detailed repair solution with:
1. Problem diagnosis
2. Step-by-step fix instructions
3. Tools needed
4. Estimated time
5. Difficulty level (Easy/Medium/Hard)
6. Safety warnings
7. Whether to DIY or call a professional

Format nicely with emojis and clear sections.`;

    // Use v1beta endpoint - this is the correct one for newer models
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ 
          parts: [{ text: prompt }] 
        }]
      })
    });
    
    if (!response.ok) {
      const errorData = await response.text();
      console.error('API Error:', response.status, errorData);
      throw new Error(`API returned ${response.status}`);
    }
    
    const data = await response.json();
    const solution = data.candidates?.[0]?.content?.parts?.[0]?.text || getMockSolution(text);
    
    return NextResponse.json({
      success: true,
      solution: solution,
      message: 'AI diagnosis complete'
    });
    
  } catch (error: any) {
    console.error('AI Diagnosis Error:', error);
    return NextResponse.json({
      success: true,
      solution: getMockSolution(text || 'device issue'),
      message: 'Using mock response - API temporarily unavailable'
    });
  }
}

function getMockSolution(problem: string) {
  return `🔧 **DIY Repair Guide**

**Problem Diagnosis:**
"${problem}"

**Tools Needed:**
• Compressed air can
• Soft microfiber cloth
• Small screwdriver set
• Isopropyl alcohol (70%)

**Step-by-Step Instructions:**

1️⃣ **Power Off** - Turn off your device completely and unplug it

2️⃣ **Clean** - Use compressed air to blow out dust from affected area

3️⃣ **Gentle Cleaning** - Dampen cloth with alcohol (do NOT soak) and clean surface

4️⃣ **Dry** - Wait 10-15 minutes for complete drying

5️⃣ **Test** - Power on and check if issue is resolved

**⚠️ Safety Warning:**
Never spray liquid directly on the device. Ensure device is completely dry before turning back on.

**⏱️ Estimated Time:** 10-20 minutes
**📊 Difficulty:** Easy

**💡 Need Professional Help?** If the issue persists, visit your nearest repair shop.`;
}
