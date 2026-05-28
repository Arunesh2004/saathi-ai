import { MockScenario } from '@/types/chat';

export const mockScenarios: MockScenario[] = [
  {
    id: 'farmer-scheme',
    title: 'Farmer Schemes',
    titleHi: 'किसान योजनाएं',
    messages: [
      {
        id: '1',
        role: 'user',
        content: 'I am a farmer. Which government schemes can help me?',
        contentHi: 'मैं एक किसान हूँ। कौन सी सरकारी योजनाएं मेरी मदद कर सकती हैं?',
        timestamp: new Date(),
      },
      {
        id: '2',
        role: 'assistant',
        content: 'Namaste! I understand you are looking for agricultural schemes. Based on your profile, here are the top government initiatives designed to support farmers like you with financial assistance, crop insurance, and equipment subsidies.',
        contentHi: 'नमस्ते! मैं समझता हूँ कि आप कृषि योजनाओं की तलाश कर रहे हैं। आपके प्रोफ़ाइल के आधार पर, यहाँ शीर्ष सरकारी पहलें दी गई हैं जो आप जैसे किसानों को वित्तीय सहायता, फसल बीमा और उपकरण सब्सिडी के साथ मदद करने के लिए बनाई गई हैं।',
        timestamp: new Date(),
        schemes: [
          {
            id: 'pm-kisan',
            title: 'PM-KISAN Samman Nidhi',
            titleHi: 'पीएम-किसान सम्मान निधि',
            description: 'Direct income support of ₹6,000 per year for all landholding farmers, transferred in three equal installments.',
            descriptionHi: 'सभी भूमिधारक किसानों के लिए प्रति वर्ष ₹6,000 की प्रत्यक्ष आय सहायता, तीन समान किस्तों में हस्तांतरित।',
            matchPercentage: 98,
            category: 'Financial Assistance',
            categoryHi: 'वित्तीय सहायता',
            requiredDocuments: ['Aadhaar Card', 'Land holding papers', 'Bank account details'],
            requiredDocumentsHi: ['आधार कार्ड', 'भूमि जोत के कागजात', 'बैंक खाता विवरण'],
          },
          {
            id: 'pm-fby',
            title: 'PM Fasal Bima Yojana',
            titleHi: 'पीएम फसल बीमा योजना',
            description: 'Comprehensive crop insurance coverage against natural calamities, pests, and diseases at very low premiums.',
            descriptionHi: 'प्राकृतिक आपदाओं, कीटों और बीमारियों के खिलाफ बहुत कम प्रीमियम पर व्यापक फसल बीमा कवरेज।',
            matchPercentage: 92,
            category: 'Insurance',
            categoryHi: 'बीमा',
            requiredDocuments: ['Aadhaar Card', 'Bank Passbook', 'Sowing Certificate'],
            requiredDocumentsHi: ['आधार कार्ड', 'बैंक पासबुक', 'बुवाई प्रमाण पत्र'],
          }
        ]
      }
    ]
  },
  {
    id: 'disability-upload',
    title: 'Disability Assistance',
    titleHi: 'विकलांगता सहायता',
    messages: [
      {
        id: 'd1',
        role: 'user',
        content: 'Uploaded file: disability_certificate.pdf',
        contentHi: 'अपलोड की गई फ़ाइल: विकलांगता_प्रमाणपत्र.pdf',
        timestamp: new Date(),
        isScanning: true,
      },
      {
        id: 'd2',
        role: 'assistant',
        content: 'I have analyzed your Disability Certificate. I see you have a certified 40% locomotor disability. Here are the customized benefits and schemes you are eligible for immediately:',
        contentHi: 'मैंने आपके विकलांगता प्रमाणपत्र का विश्लेषण किया है। मैं देख रहा हूँ कि आपको 40% लोकोमोटर विकलांगता प्रमाणित है। यहाँ अनुकूलित लाभ और योजनाएं दी गई हैं जिनके लिए आप तुरंत पात्र हैं:',
        timestamp: new Date(),
        schemes: [
          {
            id: 'adp-scheme',
            title: 'ADIP Scheme',
            titleHi: 'एडिप योजना',
            description: 'Assistance to Disabled Persons for Purchase/Fitting of Aids and Appliances.',
            descriptionHi: 'विकलांग व्यक्तियों को सहायक उपकरण और उपकरण खरीदने/लगाने के लिए सहायता।',
            matchPercentage: 100,
            category: 'Equipment',
            categoryHi: 'उपकरण',
            requiredDocuments: ['Disability Certificate (Verified)', 'Income Certificate', 'Aadhaar Card'],
            requiredDocumentsHi: ['विकलांगता प्रमाणपत्र (सत्यापित)', 'आय प्रमाण पत्र', 'आधार कार्ड'],
          },
          {
            id: 'pension-scheme',
            title: 'National Disability Pension',
            titleHi: 'राष्ट्रीय विकलांगता पेंशन',
            description: 'Monthly financial assistance for persons with severe or multiple disabilities.',
            descriptionHi: 'गंभीर या एकाधिक विकलांग व्यक्तियों के लिए मासिक वित्तीय सहायता।',
            matchPercentage: 85,
            category: 'Financial Assistance',
            categoryHi: 'वित्तीय सहायता',
            requiredDocuments: ['Disability Certificate (Verified)', 'Age Proof', 'Bank Details'],
            requiredDocumentsHi: ['विकलांगता प्रमाणपत्र (सत्यापित)', 'आयु प्रमाण', 'बैंक विवरण'],
          }
        ]
      }
    ]
  },
  {
    id: 'scholarship-discovery',
    title: 'Scholarship Discovery',
    titleHi: 'छात्रवृत्ति खोज',
    messages: [
      {
        id: 's1',
        role: 'user',
        content: 'I am a 10th pass student from a low-income family. Are there any scholarships for me?',
        contentHi: 'मैं कम आय वाले परिवार का 10वीं पास छात्र हूँ। क्या मेरे लिए कोई छात्रवृत्ति है?',
        timestamp: new Date(),
      },
      {
        id: 's2',
        role: 'assistant',
        content: 'Congratulations on completing your 10th grade! Education is very important. Since your family income is in the lower bracket, you are highly eligible for these central and state scholarships to support your further studies.',
        contentHi: '10वीं कक्षा पूरी करने पर बधाई! शिक्षा बहुत महत्वपूर्ण है। चूंकि आपके परिवार की आय निचले ब्रैकेट में है, इसलिए आप अपनी आगे की पढ़ाई में सहायता के लिए इन केंद्रीय और राज्य छात्रवृत्तियों के लिए अत्यधिक पात्र हैं।',
        timestamp: new Date(),
        schemes: [
          {
            id: 'post-matric',
            title: 'Post Matric Scholarship',
            titleHi: 'पोस्ट मैट्रिक छात्रवृत्ति',
            description: 'Financial assistance for students studying at post matriculation or post-secondary stage.',
            descriptionHi: 'मैट्रिक या माध्यमिक स्तर के बाद अध्ययन कर रहे छात्रों के लिए वित्तीय सहायता।',
            matchPercentage: 95,
            category: 'Education',
            categoryHi: 'शिक्षा',
            requiredDocuments: ['10th Marksheet', 'Income Certificate', 'Caste Certificate (if applicable)'],
            requiredDocumentsHi: ['10वीं की मार्कशीट', 'आय प्रमाण पत्र', 'जाति प्रमाण पत्र (यदि लागू हो)'],
          }
        ]
      }
    ]
  },
  {
    id: 'elderly-pension',
    title: 'Elderly Pension (Voice)',
    titleHi: 'वृद्धावस्था पेंशन (आवाज़)',
    messages: [
      {
        id: 'e1',
        role: 'user',
        content: '[Voice Note] Beta, meri umar 65 saal hai, koi pension scheme batao.',
        contentHi: '[आवाज़ संदेश] बेटा, मेरी उम्र 65 साल है, कोई पेंशन योजना बताओ।',
        timestamp: new Date(),
      },
      {
        id: 'e2',
        role: 'assistant',
        content: 'Namaste ji. Aapki umar 65 saal hai, isliye aap Indira Gandhi National Old Age Pension Scheme (IGNOAPS) ke liye bilkul patra hain. Main aapko iski jankari aur apply karne ka tarika batata hoon.',
        contentHi: 'नमस्ते जी। आपकी उम्र 65 साल है, इसलिए आप इंदिरा गांधी राष्ट्रीय वृद्धावस्था पेंशन योजना (IGNOAPS) के लिए बिल्कुल पात्र हैं। मैं आपको इसकी जानकारी और आवेदन करने का तरीका बताता हूँ।',
        timestamp: new Date(),
        schemes: [
          {
            id: 'ignoaps',
            title: 'Indira Gandhi National Old Age Pension Scheme',
            titleHi: 'इंदिरा गांधी राष्ट्रीय वृद्धावस्था पेंशन योजना',
            description: 'Monthly pension for senior citizens above 60 years belonging to Below Poverty Line (BPL) households.',
            descriptionHi: 'गरीबी रेखा से नीचे (बीपीएल) परिवारों से संबंधित 60 वर्ष से अधिक आयु के वरिष्ठ नागरिकों के लिए मासिक पेंशन।',
            matchPercentage: 100,
            category: 'Pension',
            categoryHi: 'पेंशन',
            requiredDocuments: ['Age Proof (Aadhaar/Voter ID)', 'BPL Ration Card', 'Bank Account'],
            requiredDocumentsHi: ['आयु प्रमाण (आधार/वोटर आईडी)', 'बीपीएल राशन कार्ड', 'बैंक खाता'],
          }
        ]
      }
    ]
  },
  {
    id: 'women-entrepreneurship',
    title: 'Women Entrepreneurship',
    titleHi: 'महिला उद्यमिता',
    messages: [
      {
        id: 'w1',
        role: 'user',
        content: 'I want to start a home tailoring business. How can the government help?',
        contentHi: 'मैं घर से सिलाई का व्यवसाय शुरू करना चाहती हूँ। सरकार कैसे मदद कर सकती है?',
        timestamp: new Date(),
      },
      {
        id: 'w2',
        role: 'assistant',
        content: 'That\'s a wonderful initiative! Empowering women entrepreneurs is a key focus. The government offers micro-loans and skill development programs perfectly suited for setting up a home tailoring unit.',
        contentHi: 'यह एक अद्भुत पहल है! महिला उद्यमियों को सशक्त बनाना एक प्रमुख फोकस है। सरकार माइक्रो-लोन और कौशल विकास कार्यक्रम प्रदान करती है जो घर पर सिलाई इकाई स्थापित करने के लिए पूरी तरह उपयुक्त हैं।',
        timestamp: new Date(),
        schemes: [
          {
            id: 'mudra',
            title: 'Pradhan Mantri MUDRA Yojana (Shishu)',
            titleHi: 'प्रधानमंत्री मुद्रा योजना (शिशु)',
            description: 'Loans up to ₹50,000 for starting small new micro-enterprises like tailoring, with no collateral required.',
            descriptionHi: 'सिलाई जैसे छोटे नए सूक्ष्म उद्यम शुरू करने के लिए ₹50,000 तक का ऋण, जिसमें कोई संपार्श्विक (collateral) आवश्यक नहीं है।',
            matchPercentage: 95,
            category: 'Business Loan',
            categoryHi: 'व्यावसायिक ऋण',
            requiredDocuments: ['Aadhaar', 'Business Plan (Simple)', 'Quotations for Sewing Machines'],
            requiredDocumentsHi: ['आधार', 'व्यवसाय योजना (सरल)', 'सिलाई मशीनों के लिए कोटेशन'],
          }
        ]
      }
    ]
  }
];
