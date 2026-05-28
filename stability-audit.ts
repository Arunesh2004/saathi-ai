import { ChatService } from './src/services/ai/chat.service';
import { config } from 'dotenv';
config({ path: '.env.local' });

async function runAudit() {
  console.log("--- STARTING FORENSIC STABILITY AUDIT ---");
  const testCases = [
    { name: "Education (Valid)", text: "I want to study psychology after humanities." },
    { name: "Welfare (Valid)", text: "I am a 65 year old farmer from Maharashtra." },
    { name: "Empty Retrieval (Welfare)", text: "Are there any schemes for buying a spaceship in Bihar?" },
    { name: "General Guidance (No Domain)", text: "What should I do with my life?" },
    { name: "High Emotion", text: "I am urgently looking for help, I have no money and I am in distress." }
  ];

  for (const tc of testCases) {
    console.log(`\n\n>>> TESTING: ${tc.name}`);
    try {
      const messages = [{ id: '1', timestamp: new Date(), role: 'user' as const, content: tc.text }];
      
      const start = Date.now();
      const response = await ChatService.generateResponse(messages, { language: 'en' });
      const duration = Date.now() - start;
      
      console.log(`[SUCCESS] ${tc.name} returned in ${duration}ms.`);
      console.log(`- Domain: ${response.metadata.intent?.domain ?? 'N/A (lightweight response)'}`);
      console.log(`- Retrieved: ${response.metadata.retrievedCount}`);
      console.log(`- Content Length: ${response.content.length}`);
      
      // Simulate serialization to catch undefined or circular errors
      JSON.stringify(response);
      console.log(`- Serialization: PASS`);
    } catch (error) {
      console.error(`[FAILURE] ${tc.name} crashed!`);
      console.error(error);
    }
  }
}

runAudit();
