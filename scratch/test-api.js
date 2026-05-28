async function test() {
  try {
    const res = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: 'en',
        messages: [{ 
          role: 'user', 
          content: 'Uploaded document for analysis',
          extractedData: {
            success: true,
            confidence: 0.9,
            fields: [
              { label: 'Name', value: 'John Doe', confidence: 0.9 },
              { label: 'Disability', value: 'Locomotor 45%', confidence: 0.9 },
            ]
          }
        }]
      })
    });
    const text = await res.text();
    console.log("Status:", res.status);
    console.log("Response:", text);
  } catch (e) {
    console.error(e);
  }
}

test();
