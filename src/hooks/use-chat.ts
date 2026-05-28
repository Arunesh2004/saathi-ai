import { useState, useCallback, useRef, useEffect } from 'react';
import { ChatMessage, Language, InputMode } from '@/types/chat';

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [language, setLanguage] = useState<Language>('en');
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const [isListening, setIsListening] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false); // Default to false so dynamic orchestrator is active
  const [demoStep, setDemoStep] = useState<number>(0);
  const [isPresentationLayout, setIsPresentationLayout] = useState<boolean>(false);
  const [progressState, setProgressState] = useState<string>('');
  
  // State refs for safe async access and StrictMode double-invocation protection
  const messagesRef = useRef<ChatMessage[]>([]);
  const activeResponseRef = useRef<boolean>(false);
  const activeTimerRef = useRef<NodeJS.Timeout | null>(null);
  const memorySummaryRef = useRef<string>('');

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (activeTimerRef.current) clearTimeout(activeTimerRef.current);
    };
  }, []);
  
  // Hidden Demo Mode Toggle (Ctrl + Shift + D)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setIsDemoMode(prev => {
          const next = !prev;
          console.log(`Demo Mode: ${next ? 'ENABLED' : 'DISABLED'}`);
          return next;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  // Ref to simulate real-time scrolling and tracking latest response
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const addMessage = useCallback((message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMessage: ChatMessage = {
      ...message,
      id: Math.random().toString(36).substring(7),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
    setTimeout(scrollToBottom, 100);
  }, [scrollToBottom]);

  const simulateResponse = useCallback(async (currentMessages: ChatMessage[]) => {
    if (activeResponseRef.current) return;
    activeResponseRef.current = true;
    setIsTyping(true);
    
    // Pitch Mode / Demo Mode Override
    if (isDemoMode) {
      activeTimerRef.current = setTimeout(() => {
        setIsTyping(false);
        activeResponseRef.current = false;
        const lastMsg = currentMessages[currentMessages.length - 1].content.toLowerCase();
        
        if (lastMsg.includes('upload') || lastMsg.includes('document')) {
          addMessage({
            role: 'assistant',
            content: language === 'hi' 
              ? "मैंने आपके 'UDID Disability Certificate' को स्कैन कर लिया है। मुझे पता चला है कि आपके पास 40% लोकोमोटर डिसेबिलिटी है। आपकी प्रोफाइल अपडेट कर दी गई है।\n\nइसके आधार पर, आपको 'Niramaya Health Insurance Scheme' के तहत 1 लाख रुपये तक का स्वास्थ्य बीमा मिल सकता है।"
              : "I have successfully scanned your 'UDID Disability Certificate'. I extracted that you have 40% Locomotor Disability. Your profile has been updated.\n\nBased on this, you are highly eligible for the 'Niramaya Health Insurance Scheme' which provides health coverage up to Rs. 1 Lakh.",
            contentHi: "मैंने आपके 'UDID Disability Certificate' को स्कैन कर लिया है। मुझे पता चला है कि आपके पास 40% लोकोमोटर डिसेबिलिटी है। आपकी प्रोफाइल अपडेट कर दी गई है।\n\nइसके आधार पर, आपको 'Niramaya Health Insurance Scheme' के तहत 1 लाख रुपये तक का स्वास्थ्य बीमा मिल सकता है।",
            schemes: [
              {
                id: "scheme-disability-1",
                title: "Niramaya Health Insurance Scheme",
                description: "Affordable health insurance to persons with Autism, Cerebral Palsy, Mental Retardation, and Multiple Disabilities.",
                category: "Disability Support",
                matchPercentage: 98,
                requiredDocuments: ["Disability Certificate (Verified)", "Aadhar Card", "Income Certificate"],
                url: "#",
                ministry: "Ministry of Social Justice and Empowerment",
                eligibilityState: "Eligible"
              }
            ]
          });
        } else {
          addMessage({
            role: 'assistant',
            content: language === 'hi' 
              ? "नमस्ते! मैं Saathi AI हूँ। मैं समझता हूँ कि आप विकलांगता योजनाओं के बारे में जानना चाहते हैं। अपनी पात्रता की सटीक जांच के लिए, कृपया अपना डिसेबिलिटी सर्टिफिकेट (UDID) अपलोड करें या मुझे अपना प्रतिशत बताएं।"
              : "Namaste! I am Saathi AI. I understand you are looking for disability support schemes. To accurately check your eligibility, please upload your Disability Certificate (UDID) or tell me your disability percentage.",
            contentHi: "नमस्ते! मैं Saathi AI हूँ। मैं समझता हूँ कि आप विकलांगता योजनाओं के बारे में जानना चाहते हैं के लिए, कृपया अपना डिसेबिलिटी सर्टिफिकेट (UDID) अपलोड करें या मुझे अपना प्रतिशत बताएं।"
          });
        }
      }, 1200); // Stable deterministic timing
      return;
    }

    setProgressState('Analyzing context...');
    
    const stages = ['Retrieving schemes...', 'Evaluating eligibility...', 'Synthesizing guidance...'];
    let stageIndex = 0;
    
    // Use the active timer ref to guarantee cleanup if unmounted
    activeTimerRef.current = setInterval(() => {
      if (stageIndex < stages.length) {
        setProgressState(stages[stageIndex]);
        stageIndex++;
      }
    }, 2000);

    const safeCleanup = () => {
      if (activeTimerRef.current) {
        clearInterval(activeTimerRef.current);
        clearTimeout(activeTimerRef.current);
      }
      setProgressState('');
      setIsTyping(false);
      activeResponseRef.current = false;
    };

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: currentMessages.map(m => ({ role: m.role, content: m.content, extractedData: m.extractedData })),
          language,
          memorySummary: memorySummaryRef.current
        }),
      });

      let data;
      try {
        data = await res.json();
      } catch (parseError) {
        console.warn('[useChat] Failed to parse API response:', parseError);
        data = null;
      }

      if (!res.ok || !data || !data.content) {
        console.warn('[useChat] API returned an error or malformed payload:', { status: res.status, data });
        safeCleanup();
        addMessage({
          role: 'assistant',
          content: language === 'en' 
            ? "Could you try asking again? I want to make sure I understand what you need."
            : "क्या आप फिर से पूछ सकते हैं? मैं समझना चाहता हूँ कि आपको क्या चाहिए।",
          contentHi: "क्या आप फिर से पूछ सकते हैं? मैं समझना चाहता हूँ कि आपको क्या चाहिए।"
        });
        return;
      }
      
      if (data.memorySummary) {
        memorySummaryRef.current = data.memorySummary;
      }
      
      safeCleanup();
      addMessage({
        role: 'assistant',
        content: data.content,
        contentHi: data.content, // Since it translates server side
        schemes: data.schemes,
        metadata: data.metadata,
      });

    } catch (error) {
      console.error('[useChat] Chat network/system error:', error);
      safeCleanup();
      addMessage({
        role: 'assistant',
        content: language === 'en'
          ? "Something went wrong on my end. Could you try again?"
          : "कुछ गलत हो गया। क्या आप फिर से कोशिश कर सकते हैं?",
        contentHi: "कुछ गलत हो गया। क्या आप फिर से कोशिश कर सकते हैं?"
      });
    }
  }, [addMessage, language, isDemoMode]);

  const handleSendMessage = useCallback((text: string) => {
    if (!text.trim() || activeResponseRef.current) return;
    
    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date(),
      role: 'user',
      content: text,
      contentHi: text, 
    };

    const newMessages = [...messagesRef.current, newMessage];
    setMessages(newMessages);
    
    // Safely execute outside of setMessages to prevent StrictMode double-invocation
    simulateResponse(newMessages);
    
    setTimeout(scrollToBottom, 100);
  }, [scrollToBottom, simulateResponse]);

  const handleFileUpload = useCallback((file: File) => {
    const messageId = Math.random().toString(36).substring(7);
    const newMessage: ChatMessage = {
      id: messageId,
      timestamp: new Date(),
      role: 'user',
      content: `Uploaded document for analysis: ${file.name}`,
      contentHi: `विश्लेषण के लिए अपलोड किया गया दस्तावेज़: ${file.name}`,
      isScanning: true,
      scanProgress: 'Initializing Analysis Engine...',
      scanProgressHi: 'विश्लेषण इंजन शुरू हो रहा है...',
    };
    
    setMessages(prev => [...prev, newMessage]);
    setTimeout(scrollToBottom, 100);

    // Dynamic import to avoid SSR issues with Tesseract
    import('@/services/ocr/extraction.service').then(({ extractionService }) => {
      extractionService.processDocument(file, (status) => {
        let statusHi = status;
        if (status.includes('Initializing')) statusHi = 'विश्लेषण इंजन शुरू हो रहा है...';
        else if (status.includes('Loading')) statusHi = 'भाषा मॉडल लोड हो रहे हैं...';
        else if (status.includes('Activating')) statusHi = 'OCR पाइपलाइन सक्रिय हो रही है...';
        else if (status.includes('Extracting')) statusHi = 'टेक्स्ट निकाला जा रहा है...';
        else if (status.includes('Structuring')) statusHi = 'जानकारी संरचित की जा रही है...';
        else if (status.includes('Eligibility')) statusHi = 'पात्रता विश्लेषण चल रहा है...';

        setMessages(prev => prev.map(m => m.id === messageId ? { ...m, scanProgress: status, scanProgressHi: statusHi } : m));
      }).then(data => {
        const newMsgs = messagesRef.current.map(m => m.id === messageId ? { 
          ...m, 
          isScanning: false, 
          extractedData: data,
          content: `Document: ${file.name} (Successfully Verified)`,
          contentHi: `दस्तावेज़: ${file.name} (सफलतापूर्वक सत्यापित)`
        } : m);
        
        setMessages(newMsgs);
        
        // Trigger the real backend orchestrator safely outside of setState
        simulateResponse(newMsgs);
      }).catch(err => {
        console.error(err);
        setMessages(prev => prev.map(m => m.id === messageId ? { ...m, isScanning: false } : m));
        addMessage({
          role: 'assistant',
          content: language === 'hi' 
            ? "क्षमा करें, मैं इस दस्तावेज़ से स्पष्ट रूप से जानकारी नहीं निकाल सका। कृपया सुनिश्चित करें कि छवि स्पष्ट है और फिर से प्रयास करें।" 
            : "I'm sorry, I couldn't extract information clearly from this document. Please make sure the image is clear and try again.",
          contentHi: language === 'hi' 
            ? "क्षमा करें, मैं इस दस्तावेज़ से स्पष्ट रूप से जानकारी नहीं निकाल सका। कृपया सुनिश्चित करें कि छवि स्पष्ट है और फिर से प्रयास करें।" 
            : "I'm sorry, I couldn't extract information clearly from this document. Please make sure the image is clear and try again."
        });
      });
    });

  }, [scrollToBottom, addMessage, language, simulateResponse]);

  const toggleLanguage = useCallback(() => {
    setLanguage(prev => prev === 'en' ? 'hi' : 'en');
  }, []);
  
  const startListening = useCallback(() => {
    setInputMode('voice');
    setIsListening(true);
    // Simulate listening duration
    setTimeout(() => {
      setIsListening(false);
      // Automatically send a mock voice query after listening
      handleSendMessage(language === 'en' ? 'Beta, meri umar 65 saal hai, koi pension scheme batao.' : 'बेटा, मेरी उम्र 65 साल है, कोई पेंशन योजना बताओ।');
      setInputMode('text');
    }, 3000);
  }, [handleSendMessage, language]);

  // RESET — Clear conversation and session state
  const resetDemo = useCallback(() => {
    setMessages([]);
    messagesRef.current = [];
    setDemoStep(0);
    setIsTyping(false);
    activeResponseRef.current = false;
    memorySummaryRef.current = '';
    if (activeTimerRef.current) {
      clearInterval(activeTimerRef.current);
      clearTimeout(activeTimerRef.current);
    }
  }, []);

  // ADVANCED CINEMATIC DEMO JOURNEY PROGRESSION
  const nextDemoStep = useCallback(() => {
    if (activeResponseRef.current) return;
    
    const isHi = language === 'hi';
    const nextStep = demoStep + 1;
    setDemoStep(nextStep);

    if (nextStep === 1) {
      // Step 1: Saathi welcomes the user (Human Problem Framing)
      activeResponseRef.current = true;
      setIsTyping(true);
      activeTimerRef.current = setTimeout(() => {
        setIsTyping(false);
        activeResponseRef.current = false;
        addMessage({
          role: 'assistant',
          content: isHi 
            ? "नमस्ते! मैं Saathi AI हूँ, भारत का सुलभ डिजिटल सहायक। मेरा उद्देश्य सरकारी योजनाओं और वित्तीय सहायता तक पहुंचने की जटिलता को दूर करना है। मैं आपकी या आपके परिवार की आज कैसे मदद कर सकता हूँ?"
            : "Namaste! I am Saathi AI, Bharat's accessible digital assistant. My goal is to remove the complexity of accessing government schemes and financial support. How can I help you or your family today?",
          contentHi: isHi 
            ? "नमस्ते! मैं Saathi AI हूँ, भारत का सुलभ डिजिटल सहायक। मेरा उद्देश्य सरकारी योजनाओं और वित्तीय सहायता तक पहुंचने की जटिलता को दूर करना है। मैं आपकी या आपके परिवार की आज कैसे मदद कर सकता हूँ?"
            : "Namaste! I am Saathi AI, Bharat's accessible digital assistant. My goal is to remove the complexity of accessing government schemes and financial support. How can I help you or your family today?"
        });
      }, 1500); // Narrative Pause
    } else if (nextStep === 2) {
      // Step 2: User responds (Hardship + Semantic Match)
      addMessage({
        role: 'user',
        content: isHi
          ? "मेरे पिताजी विकलांग हैं और हम आर्थिक रूप से संघर्ष कर रहे हैं। क्या कोई सहायता उपलब्ध है?"
          : "My father is disabled and we are struggling financially right now. Is there any support available?",
        contentHi: isHi
          ? "मेरे पिताजी विकलांग हैं और हम आर्थिक रूप से संघर्ष कर रहे हैं। क्या कोई सहायता उपलब्ध है?"
          : "My father is disabled and we are struggling financially right now. Is there any support available?"
      });
      activeResponseRef.current = true;
      setIsTyping(true);
      activeTimerRef.current = setTimeout(() => {
        setIsTyping(false);
        activeResponseRef.current = false;
        addMessage({
          role: 'assistant',
          content: isHi
            ? "मैं समझ सकता हूँ कि यह मुश्किल है। आइए इसे सुलझाने की कोशिश करते हैं।\n\nमुझे कुछ संभावित सहायता विकल्प दिखाई दे रहे हैं। क्या आपके पास अपने पिताजी का विकलांगता प्रमाणपत्र (UDID) है? यदि हां, तो कृपया इसे अपलोड करें ताकि मैं सटीक पात्रता सत्यापित कर सकूं।"
            : "I can see this is difficult. Let's figure this out together.\n\nThere are several support options available. Do you happen to have your father's Disability Certificate (UDID)? If so, please upload it and I will verify his exact eligibility.",
          contentHi: isHi
            ? "मैं समझ सकता हूँ कि यह मुश्किल है। आइए इसे सुलझाने की कोशिश करते हैं।\n\nमुझे कुछ संभावित सहायता विकल्प दिखाई दे रहे हैं। क्या आपके पास अपने पिताजी का विकलांगता प्रमाणपत्र (UDID) है? यदि हां, तो कृपया इसे अपलोड करें ताकि मैं सटीक पात्रता सत्यापित कर सकूं।"
            : "I can see this is difficult. Let's figure this out together.\n\nThere are several support options available. Do you happen to have your father's Disability Certificate (UDID)? If so, please upload it and I will verify his exact eligibility.",
          telemetry: ['Semantic Match: Hardship', 'Relationship Detected: Father']
        });
      }, 2500); // Narrative Pause
    } else if (nextStep === 3) {
      // Step 3: Document scanning simulation
      addMessage({
        role: 'user',
        content: isHi
          ? "अपलोड की गई फ़ाइल: fathers_disability_certificate.pdf"
          : "Uploaded file: fathers_disability_certificate.pdf",
        contentHi: isHi
          ? "अपलोड की गई फ़ाइल: fathers_disability_certificate.pdf"
          : "Uploaded file: fathers_disability_certificate.pdf",
        isScanning: true
      });
    } else if (nextStep === 4) {
      // Step 4: Resolve Scan and show Recommendations (OCR Grounded)
      setMessages(prev => {
        const nextMsgs = [...prev];
        if (nextMsgs.length > 0 && nextMsgs[nextMsgs.length - 1].isScanning) {
          nextMsgs[nextMsgs.length - 1] = {
            ...nextMsgs[nextMsgs.length - 1],
            isScanning: false,
            content: isHi ? "दस्तावेज़: fathers_disability_certificate.pdf (सफलतापूर्वक सत्यापित)" : "Document: fathers_disability_certificate.pdf (Successfully Verified)",
            contentHi: isHi ? "दस्तावेज़: fathers_disability_certificate.pdf (सफलतापूर्वक सत्यापित)" : "Document: fathers_disability_certificate.pdf (Successfully Verified)"
          };
        }
        return nextMsgs;
      });

      activeResponseRef.current = true;
      setIsTyping(true);
      activeTimerRef.current = setTimeout(() => {
        setIsTyping(false);
        activeResponseRef.current = false;
        addMessage({
          role: 'assistant',
          content: isHi 
            ? "दस्तावेज़ की जाँच पूरी हो गई है। मुझे पता चला है कि आपके पिताजी के पास 40% लोकोमोटर डिसेबिलिटी है।\n\nइन सत्यापित विवरणों के आधार पर, यहाँ कुछ योजनाएं हैं जिनके लिए आपके पिताजी पात्र हो सकते हैं:"
            : "I've successfully reviewed the document. I extracted that your father has a certified 40% Locomotor Disability.\n\nBased on these verified details, here are the programs your father qualifies for:",
          contentHi: isHi 
            ? "दस्तावेज़ की जाँच पूरी हो गई है। मुझे पता चला है कि आपके पिताजी के पास 40% लोकोमोटर डिसेबिलिटी है।\n\nइन सत्यापित विवरणों के आधार पर, यहाँ कुछ योजनाएं हैं जिनके लिए आपके पिताजी पात्र हो सकते हैं:"
            : "I've successfully reviewed the document. I extracted that your father has a certified 40% Locomotor Disability.\n\nBased on these verified details, here are the programs your father qualifies for:",
          telemetry: ['OCR Verification: 40% Disability', 'Confidence: High'],
          schemes: [
            {
              id: "scheme-disability-1",
              title: "Indira Gandhi National Disability Pension",
              description: "Monthly pension of ₹300 for persons with severe or multiple disabilities in BPL households.",
              category: "Financial Assistance",
              matchPercentage: 98,
              requiredDocuments: ["Disability Certificate (Verified)", "Aadhar Card", "BPL Ration Card"],
              url: "#",
              ministry: "Ministry of Rural Development",
              eligibilityState: "Eligible"
            }
          ]
        });
      }, 3500); // Longer pause for "Analysis" feel
    } else if (nextStep === 5) {
      // Step 5: Simple explanation request & reply (Final Vision Moment)
      addMessage({
        role: 'user',
        content: isHi ? "क्या आप इसे मेरे लिए आवेदन कर सकते हैं?" : "Can you help me apply for this?",
        contentHi: isHi ? "क्या आप इसे मेरे लिए आवेदन कर सकते हैं?" : "Can you help me apply for this?"
      });

      activeResponseRef.current = true;
      setIsTyping(true);
      activeTimerRef.current = setTimeout(() => {
        setIsTyping(false);
        activeResponseRef.current = false;
        addMessage({
          role: 'assistant',
          content: isHi
            ? "हां, बिल्कुल! मैं आवेदन पत्र को ऑटो-फिल कर सकता हूँ और इसे सीधे आपके नजदीकी कॉमन सर्विस सेंटर (CSC) में जमा कर सकता हूँ।\n\nSaathi AI में, हमारा दृष्टिकोण यह सुनिश्चित करना है कि भारत में कोई भी परिवार भाषा, साक्षरता, या तकनीकी बाधाओं के कारण अपनी हकदार सहायता से वंचित न रहे। क्या हम आवेदन प्रक्रिया शुरू करें?"
            : "Yes, absolutely! I can auto-fill the application form using the details we verified and submit it directly to your nearest Common Service Centre (CSC).\n\nAt Saathi AI, our vision is to ensure no family in Bharat is left behind due to language, literacy, or technical barriers. Shall we begin the application process?",
          contentHi: isHi
            ? "हां, बिल्कुल! मैं आवेदन पत्र को ऑटो-फिल कर सकता हूँ और इसे सीधे आपके नजदीकी कॉमन सर्विस सेंटर (CSC) में जमा कर सकता हूँ।\n\nSaathi AI में, हमारा दृष्टिकोण यह सुनिश्चित करना है कि भारत में कोई भी परिवार भाषा, साक्षरता, या तकनीकी बाधाओं के कारण अपनी हकदार सहायता से वंचित न रहे। क्या हम आवेदन प्रक्रिया शुरू करें?"
            : "Yes, absolutely! I can auto-fill the application form using the details we verified and submit it directly to your nearest Common Service Centre (CSC).\n\nAt Saathi AI, our vision is to ensure no family in Bharat is left behind due to language, literacy, or technical barriers. Shall we begin the application process?"
        });
      }, 2500);
    }
  }, [demoStep, language, addMessage]);

  return {
    messages,
    isTyping,
    language,
    inputMode,
    isListening,
    isDemoMode,
    setIsDemoMode,
    progressState,
    demoStep,
    setDemoStep,
    nextDemoStep,
    resetDemo,
    isPresentationLayout,
    setIsPresentationLayout,
    messagesEndRef,
    handleSendMessage,
    handleFileUpload,
    toggleLanguage,
    startListening,
    setMessages,
  };
}
