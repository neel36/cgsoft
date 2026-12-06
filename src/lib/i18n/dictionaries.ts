import type { Locale } from "@/types/database";

export interface UiDictionary {
  nav: {
    home: string;
    services: string;
    about: string;
    portfolio: string;
    blog: string;
    faq: string;
    contact: string;
    getStarted: string;
  };
  common: {
    primaryFocus: string;
    contactForPricing: string;
    learnMore: string;
    viewAllServices: string;
    requestQuote: string;
    chatOnWhatsApp: string;
    callUs: string;
    emailUs: string;
    visitUs: string;
    readArticle: string;
    minRead: string;
    publishedOn: string;
    backToHome: string;
    backToServices: string;
    backToBlog: string;
    theme: string;
    light: string;
    dark: string;
    system: string;
    language: string;
    english: string;
    hindi: string;
    allRightsReserved: string;
    adminPortal: string;
  };
  sections: {
    servicesEyebrow: string;
    servicesTitle: string;
    servicesSubtitle: string;
    primaryFocusTitle: string;
    additionalServicesTitle: string;
    whyCgsoftEyebrow: string;
    whyCgsoftTitle: string;
    whyCgsoftSubtitle: string;
    portfolioEyebrow: string;
    portfolioTitle: string;
    portfolioEmptyTitle: string;
    portfolioEmptyBody: string;
    testimonialsEyebrow: string;
    testimonialsTitle: string;
    blogEyebrow: string;
    blogTitle: string;
    blogEmptyTitle: string;
    blogEmptyBody: string;
    faqEyebrow: string;
    faqTitle: string;
    faqEmptyBody: string;
    aboutMission: string;
    aboutVision: string;
    deliverables: string;
    keyCapabilities: string;
    servicePricing: string;
  };
  contactForm: {
    title: string;
    subtitle: string;
    fullName: string;
    fullNamePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    companyName: string;
    companyPlaceholder: string;
    serviceInterest: string;
    selectService: string;
    preferredMethod: string;
    methodWhatsApp: string;
    methodPhone: string;
    methodEmail: string;
    subject: string;
    subjectPlaceholder: string;
    message: string;
    messagePlaceholder: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successBody: string;
    errorGeneric: string;
  };
  pillars: Array<{
    title: string;
    description: string;
    icon: "Cpu" | "TrendingUp" | "ShieldCheck" | "Layers";
  }>;
}

export const dictionaries: Record<Locale, UiDictionary> = {
  en: {
    nav: {
      home: "Home",
      services: "Services",
      about: "About",
      portfolio: "Portfolio",
      blog: "Blog",
      faq: "FAQ",
      contact: "Contact",
      getStarted: "Consult Now",
    },
    common: {
      primaryFocus: "Primary Focus",
      contactForPricing: "Contact for Pricing",
      learnMore: "Explore Service",
      viewAllServices: "View All 7 Services",
      requestQuote: "Request Service Consultation",
      chatOnWhatsApp: "Chat on WhatsApp",
      callUs: "Call Us",
      emailUs: "Email Us",
      visitUs: "Office Address",
      readArticle: "Read Article",
      minRead: "min read",
      publishedOn: "Published",
      backToHome: "Back to Home",
      backToServices: "All Services",
      backToBlog: "All Articles",
      theme: "Theme",
      light: "Light",
      dark: "Dark",
      system: "System",
      language: "Language",
      english: "English",
      hindi: "हिंदी",
      allRightsReserved: "All rights reserved.",
      adminPortal: "Admin CMS",
    },
    sections: {
      servicesEyebrow: "Our Digital Capabilities",
      servicesTitle: "Complete Technology & Growth Services",
      servicesSubtitle:
        "Focused on AI Automation and Digital Marketing, supported by full-stack web, Android, branding, business software, and computer services.",
      primaryFocusTitle: "Primary Business Focus",
      additionalServicesTitle: "Specialized Digital Services",
      whyCgsoftEyebrow: "Built for Real Growth",
      whyCgsoftTitle: "How CGSOFT SOLUTIONS Helps Your Business",
      whyCgsoftSubtitle:
        "Practical digital engineering and measurable marketing designed around real operational workflows.",
      portfolioEyebrow: "Selected Work",
      portfolioTitle: "Portfolio & Implementations",
      portfolioEmptyTitle: "Portfolio Case Studies Coming Soon",
      portfolioEmptyBody:
        "We only publish verified client work with permission. Contact us directly to discuss relevant solutions for your business.",
      testimonialsEyebrow: "Client Feedback",
      testimonialsTitle: "What Our Clients Say",
      blogEyebrow: "Knowledge Hub",
      blogTitle: "Latest Insights & Guides",
      blogEmptyTitle: "Insights & Articles Coming Soon",
      blogEmptyBody:
        "Practical guides on AI Automation, Digital Marketing, and modern web engineering will appear here once published.",
      faqEyebrow: "Common Questions",
      faqTitle: "Frequently Asked Questions",
      faqEmptyBody: "No FAQs published yet. Contact us for any questions.",
      aboutMission: "Our Mission",
      aboutVision: "Our Vision",
      deliverables: "What You Receive",
      keyCapabilities: "Key Capabilities",
      servicePricing: "Pricing & Engagement",
    },
    contactForm: {
      title: "Send an Enquiry",
      subtitle:
        "Share your business requirement and our team will respond via your preferred channel.",
      fullName: "Full Name",
      fullNamePlaceholder: "Enter your full name",
      email: "Email Address",
      emailPlaceholder: "you@company.com",
      phone: "Phone / WhatsApp Number",
      phonePlaceholder: "+91 98XXXXXXXX",
      companyName: "Business / Organization (Optional)",
      companyPlaceholder: "Your business name",
      serviceInterest: "Service of Interest",
      selectService: "Select a service...",
      preferredMethod: "Preferred Contact Method",
      methodWhatsApp: "WhatsApp",
      methodPhone: "Phone Call",
      methodEmail: "Email",
      subject: "Subject (Optional)",
      subjectPlaceholder: "Brief summary of your requirement",
      message: "Project / Requirement Details",
      messagePlaceholder:
        "Tell us about your business goals, timeline, or automation needs...",
      submit: "Submit Enquiry",
      submitting: "Submitting...",
      successTitle: "Enquiry Received Successfully",
      successBody:
        "Thank you for contacting CGSOFT SOLUTIONS. Our team will reach out shortly.",
      errorGeneric: "Unable to submit enquiry right now. Please try WhatsApp or phone.",
    },
    pillars: [
      {
        title: "Automation-First Efficiency",
        description:
          "Eliminate manual bottlenecks with custom AI workflows, automated lead routing, and smart notifications.",
        icon: "Cpu",
      },
      {
        title: "Sustainable Digital Growth",
        description:
          "Combine SEO, local search visibility, and high-converting digital touchpoints to reach more customers.",
        icon: "TrendingUp",
      },
      {
        title: "Security & Reliability",
        description:
          "Clean engineering practices, validated forms, role-based access control, and dependable cloud deployment.",
        icon: "ShieldCheck",
      },
      {
        title: "End-to-End Delivery",
        description:
          "From branding and websites to Android apps, custom software, and online computer support under one roof.",
        icon: "Layers",
      },
    ],
  },
  hi: {
    nav: {
      home: "होम",
      services: "सेवाएं",
      about: "हमारे बारे में",
      portfolio: "पोर्टफोलियो",
      blog: "ब्लॉग",
      faq: "सामान्य प्रश्न",
      contact: "संपर्क करें",
      getStarted: "परामर्श लें",
    },
    common: {
      primaryFocus: "मुख्य फोकस",
      contactForPricing: "मूल्य के लिए संपर्क करें",
      learnMore: "विस्तार से देखें",
      viewAllServices: "सभी 7 सेवाएं देखें",
      requestQuote: "सेवा परामर्श का अनुरोध करें",
      chatOnWhatsApp: "व्हाट्सएप पर बात करें",
      callUs: "कॉल करें",
      emailUs: "ईमेल करें",
      visitUs: "कार्यालय का पता",
      readArticle: "लेख पढ़ें",
      minRead: "मिनट पठन",
      publishedOn: "प्रकाशित",
      backToHome: "होम पर वापस जाएं",
      backToServices: "सभी सेवाएं",
      backToBlog: "सभी लेख",
      theme: "थीम",
      light: "लाइट",
      dark: "डार्क",
      system: "सिस्टम",
      language: "भाषा",
      english: "English",
      hindi: "हिंदी",
      allRightsReserved: "सर्वाधिकार सुरक्षित।",
      adminPortal: "एडमिन CMS",
    },
    sections: {
      servicesEyebrow: "हमारी डिजिटल क्षमताएं",
      servicesTitle: "संपूर्ण टेक्नोलॉजी और ग्रोथ सेवाएं",
      servicesSubtitle:
        "एआई ऑटोमेशन और डिजिटल मार्केटिंग पर विशेष ध्यान, साथ ही वेबसाइट, एंड्रॉइड ऐप, ब्रांडिंग, बिजनेस सॉफ्टवेयर और ऑनलाइन कंप्यूटर सेवाएं।",
      primaryFocusTitle: "मुख्य व्यावसायिक फोकस",
      additionalServicesTitle: "विशेषज्ञ डिजिटल सेवाएं",
      whyCgsoftEyebrow: "वास्तविक विकास के लिए निर्मित",
      whyCgsoftTitle: "CGSOFT SOLUTIONS आपके व्यवसाय की मदद कैसे करता है",
      whyCgsoftSubtitle:
        "व्यावहारिक डिजिटल इंजीनियरिंग और परिणाम-उन्मुख मार्केटिंग जो वास्तविक व्यावसायिक आवश्यकताओं के अनुरूप है।",
      portfolioEyebrow: "चयनित कार्य",
      portfolioTitle: "पोर्टफोलियो और प्रोजेक्ट्स",
      portfolioEmptyTitle: "पोर्टफोलियो केस स्टडीज़ जल्द ही उपलब्ध होंगी",
      portfolioEmptyBody:
        "हम केवल सत्यापित कार्य ही ग्राहक की अनुमति से प्रकाशित करते हैं। अपने व्यवसाय के अनुरूप समाधानों पर चर्चा के लिए सीधे संपर्क करें।",
      testimonialsEyebrow: "ग्राहक प्रतिक्रिया",
      testimonialsTitle: "हमारे ग्राहक क्या कहते हैं",
      blogEyebrow: "ज्ञान केंद्र",
      blogTitle: "नवीनतम लेख और मार्गदर्शन",
      blogEmptyTitle: "लेख और मार्गदर्शिकाएं जल्द ही उपलब्ध होंगी",
      blogEmptyBody:
        "एआई ऑटोमेशन, डिजिटल मार्केटिंग और आधुनिक वेब तकनीक पर उपयोगी लेख प्रकाशित होने पर यहाँ दिखाई देंगे।",
      faqEyebrow: "सामान्य प्रश्न",
      faqTitle: "अक्सर पूछे जाने वाले प्रश्न",
      faqEmptyBody: "अभी कोई प्रश्न प्रकाशित नहीं है। किसी भी जानकारी के लिए संपर्क करें।",
      aboutMission: "हमारा मिशन",
      aboutVision: "हमारा विज़न",
      deliverables: "आपको क्या मिलेगा",
      keyCapabilities: "मुख्य विशेषताएं",
      servicePricing: "मूल्य एवं परामर्श",
    },
    contactForm: {
      title: "पूछताछ भेजें",
      subtitle:
        "अपनी व्यावसायिक आवश्यकता साझा करें और हमारी टीम आपकी पसंदीदा माध्यम से संपर्क करेगी।",
      fullName: "पूरा नाम",
      fullNamePlaceholder: "अपना पूरा नाम दर्ज करें",
      email: "ईमेल पता",
      emailPlaceholder: "you@company.com",
      phone: "फ़ोन / व्हाट्सएप नंबर",
      phonePlaceholder: "+91 98XXXXXXXX",
      companyName: "व्यवसाय / संस्था का नाम (वैकल्पिक)",
      companyPlaceholder: "आपके व्यवसाय का नाम",
      serviceInterest: "इच्छित सेवा",
      selectService: "एक सेवा चुनें...",
      preferredMethod: "संपर्क का पसंदीदा माध्यम",
      methodWhatsApp: "व्हाट्सएप",
      methodPhone: "फ़ोन कॉल",
      methodEmail: "ईमेल",
      subject: "विषय (वैकल्पिक)",
      subjectPlaceholder: "आवश्यकता का संक्षिप्त विवरण",
      message: "प्रोजेक्ट / आवश्यकता का विवरण",
      messagePlaceholder:
        "हमें अपने व्यावसायिक लक्ष्यों, समय-सीमा या ऑटोमेशन आवश्यकताओं के बारे में बताएं...",
      submit: "पूछताछ सबमिट करें",
      submitting: "सबमिट हो रहा है...",
      successTitle: "पूछताछ सफलतापूर्वक प्राप्त हुई",
      successBody:
        "CGSOFT SOLUTIONS से संपर्क करने के लिए धन्यवाद। हमारी टीम शीघ्र ही आपसे संपर्क करेगी।",
      errorGeneric:
        "अभी पूछताछ सबमिट नहीं हो सकी। कृपया व्हाट्सएप या फ़ोन द्वारा संपर्क करें।",
    },
    pillars: [
      {
        title: "ऑटोमेशन-आधारित दक्षता",
        description:
          "कस्टम एआई वर्कफ़्लो, स्वचालित लीड रूटिंग और स्मार्ट नोटिफिकेशन के साथ मैन्युअल समय बचाएं।",
        icon: "Cpu",
      },
      {
        title: "सतत डिजिटल विकास",
        description:
          "अधिक ग्राहकों तक पहुँचने के लिए SEO, लोकल सर्च विज़िबिलिटी और प्रभावी डिजिटल माध्यमों का उपयोग करें।",
        icon: "TrendingUp",
      },
      {
        title: "सुरक्षा और विश्वसनीयता",
        description:
          "स्वच्छ इंजीनियरिंग, सत्यापित फ़ॉर्म, सुरक्षित एक्सेस नियंत्रण और विश्वसनीय क्लाउड डिप्लॉयमेंट।",
        icon: "ShieldCheck",
      },
      {
        title: "संपूर्ण डिजिटल समाधान",
        description:
          "ब्रांडिंग और वेबसाइट से लेकर एंड्रॉइड ऐप, कस्टम सॉफ्टवेयर और ऑनलाइन कंप्यूटर सहायता एक ही स्थान पर।",
        icon: "Layers",
      },
    ],
  },
};

export function getDictionary(locale: Locale): UiDictionary {
  return dictionaries[locale] ?? dictionaries.en;
}
