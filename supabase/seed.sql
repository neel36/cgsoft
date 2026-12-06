-- CGSOFT SOLUTIONS - Verified Business Profile & Services Seed
-- Strictly adheres to Content Policy:
-- - Complete verified business profile and all 7 service categories.
-- - Zero invented testimonials, projects, client names, stats, awards, certifications, or branches.
-- - All service prices start as NULL so "Contact for Pricing" is displayed until configured in Admin.

-- 1. Website Configuration (id = 'default')
INSERT INTO public.site_settings (
  id,
  business_name,
  business_type,
  tagline_en,
  tagline_hi,
  brand_positioning_en,
  brand_positioning_hi,
  intro_en,
  intro_hi,
  website_url,
  email,
  phone,
  whatsapp_number,
  address_line1_en,
  address_line2_en,
  city_en,
  state_en,
  postal_code,
  country_en,
  address_line1_hi,
  address_line2_hi,
  city_hi,
  state_hi,
  country_hi,
  hero_badge_en,
  hero_badge_hi,
  hero_title_en,
  hero_title_hi,
  hero_subtitle_en,
  hero_subtitle_hi,
  hero_cta_primary_en,
  hero_cta_primary_hi,
  hero_cta_secondary_en,
  hero_cta_secondary_hi,
  about_title_en,
  about_title_hi,
  about_body_en,
  about_body_hi,
  mission_en,
  mission_hi,
  vision_en,
  vision_hi,
  cta_title_en,
  cta_title_hi,
  cta_subtitle_en,
  cta_subtitle_hi,
  social_links,
  default_theme,
  default_locale,
  show_portfolio_section,
  show_testimonials_section,
  show_blog_section,
  show_faq_section,
  whatsapp_enabled,
  whatsapp_default_message_en,
  whatsapp_default_message_hi,
  logo_url,
  favicon_url
)
VALUES (
  'default',
  'CGSOFT SOLUTIONS',
  'Digital Solutions & Technology Company',
  'SMART DIGITAL. SMARTER BUSINESS.',
  'स्मार्ट डिजिटल। स्मार्टर बिजनेस।',
  'AI Automation & Digital Growth Agency.',
  'एआई ऑटोमेशन और डिजिटल ग्रोथ एजेंसी।',
  'CGSOFT SOLUTIONS is a Digital Solutions & Technology Company dedicated to helping businesses grow through innovation, automation and modern technology. We specialize in AI Automation, Digital Marketing, Website Designing, App Development and customized digital solutions that help businesses improve productivity, reach more customers and achieve sustainable growth.',
  'CGSOFT SOLUTIONS एक डिजिटल सॉल्यूशंस और टेक्नोलॉजी कंपनी है, जो नवाचार, ऑटोमेशन और आधुनिक तकनीक के माध्यम से व्यवसायों को आगे बढ़ाने के लिए समर्पित है। हम एआई ऑटोमेशन, डिजिटल मार्केटिंग, वेबसाइट डिजाइनिंग, ऐप डेवलपमेंट और कस्टमाइज्ड डिजिटल समाधानों में विशेषज्ञ हैं, जो व्यवसायों की उत्पादकता बढ़ाने, अधिक ग्राहकों तक पहुँचने और सतत विकास प्राप्त करने में मदद करते हैं।',
  'https://www.cgsoft.in',
  'contact@cgsoft.in',
  '+91 9993030065',
  '+919993030065',
  'Barbhatha Mohalla Main Road, Devri',
  'District Janjgir-Champa',
  'Janjgir-Champa',
  'Chhattisgarh',
  '495687',
  'India',
  'बरभाठा मोहल्ला मुख्य मार्ग, देवरी',
  'जिला जांजगीर-चांपा',
  'जांजगीर-चांपा',
  'छत्तीसगढ़',
  'भारत',
  'AI Automation & Digital Growth Agency',
  'एआई ऑटोमेशन और डिजिटल ग्रोथ एजेंसी',
  'SMART DIGITAL. SMARTER BUSINESS.',
  'स्मार्ट डिजिटल। स्मार्टर बिजनेस।',
  'Helping businesses grow through AI Automation, Digital Marketing, modern Websites, Android Apps, and customized digital solutions.',
  'एआई ऑटोमेशन, डिजिटल मार्केटिंग, आधुनिक वेबसाइट, एंड्रॉइड ऐप और कस्टमाइज्ड डिजिटल समाधानों के माध्यम से आपके व्यवसाय की डिजिटल प्रगति।',
  'Request a Consultation',
  'परामर्श का अनुरोध करें',
  'Explore Services',
  'सेवाएं देखें',
  'Empowering Businesses with Practical Technology & Digital Growth',
  'व्यावहारिक तकनीक और डिजिटल ग्रोथ के साथ व्यवसायों का सशक्तिकरण',
  'CGSOFT SOLUTIONS is a Digital Solutions & Technology Company based in Devri, District Janjgir-Champa, Chhattisgarh, India. We combine AI Automation, Digital Marketing, Website Designing & Development, Android App Development, Graphic Designing & Branding, Business Digital Solutions, and Online Computer Works to deliver dependable technology tailored to real business needs.',
  'CGSOFT SOLUTIONS देवरी, जिला जांजगीर-चांपा, छत्तीसगढ़, भारत में स्थित एक डिजिटल सॉल्यूशंस और टेक्नोलॉजी कंपनी है। हम वास्तविक व्यावसायिक आवश्यकताओं के अनुरूप विश्वसनीय तकनीक प्रदान करने के लिए एआई ऑटोमेशन, डिजिटल मार्केटिंग, वेबसाइट डिजाइनिंग एवं डेवलपमेंट, एंड्रॉइड ऐप डेवलपमेंट, ग्राफिक डिजाइनिंग एवं ब्रांडिंग, बिजनेस डिजिटल सॉल्यूशंस और ऑनलाइन कंप्यूटर वर्क्स को जोड़ते हैं।',
  'To make modern AI automation, digital marketing, and reliable software solutions accessible and impactful for growing businesses.',
  'बढ़ते व्यवसायों के लिए आधुनिक एआई ऑटोमेशन, डिजिटल मार्केटिंग और विश्वसनीय सॉफ्टवेयर समाधानों को सुलभ और प्रभावशाली बनाना।',
  'To be a trusted technology partner enabling businesses to operate smarter, serve customers faster, and achieve sustainable digital growth.',
  'एक विश्वसनीय टेक्नोलॉजी पार्टनर बनना जो व्यवसायों को अधिक स्मार्ट ढंग से काम करने, ग्राहकों को तेज़ी से सेवा देने और सतत डिजिटल विकास हासिल करने में सक्षम बनाए।',
  'Ready to Build Smarter Digital Workflows for Your Business?',
  'क्या आप अपने व्यवसाय के लिए स्मार्ट डिजिटल वर्कफ़्लो बनाने के लिए तैयार हैं?',
  'Connect with CGSOFT SOLUTIONS via enquiry form or WhatsApp to discuss your goals and receive a tailored solution plan.',
  'अपने लक्ष्यों पर चर्चा करने और उपयुक्त समाधान योजना प्राप्त करने के लिए पूछताछ फ़ॉर्म या व्हाट्सएप के माध्यम से CGSOFT SOLUTIONS से जुड़ें।',
  '{}'::jsonb,
  'system',
  'en',
  true,
  true,
  true,
  true,
  true,
  'Hello CGSOFT SOLUTIONS, I would like to discuss a digital solution for my business.',
  'नमस्ते CGSOFT SOLUTIONS, मैं अपने व्यवसाय के लिए डिजिटल समाधान पर चर्चा करना चाहता हूँ।',
  '/images/cgsoft-logo.png',
  '/icons/cgsoft-icon.png'
)
ON CONFLICT (id) DO NOTHING;

-- 2. Seven Service Categories (Primary Focus: #1 and #2)
INSERT INTO public.services (
  slug,
  display_order,
  is_primary_focus,
  is_published,
  icon_name,
  title_en,
  title_hi,
  short_description_en,
  short_description_hi,
  full_description_en,
  full_description_hi,
  features_en,
  features_hi,
  deliverables_en,
  deliverables_hi,
  price_amount,
  price_currency,
  price_unit_en,
  price_unit_hi,
  price_label_en,
  price_label_hi,
  seo_title_en,
  seo_title_hi,
  seo_description_en,
  seo_description_hi,
  seo_keywords
)
VALUES
  (
    'ai-automation',
    1,
    true,
    true,
    'Bot',
    'AI Automation',
    'एआई ऑटोमेशन',
    'Intelligent workflow automation, AI assistants, and process optimization to save time and boost operational productivity.',
    'समय बचाने और व्यावसायिक उत्पादकता बढ़ाने के लिए स्मार्ट वर्कफ़्लो ऑटोमेशन, एआई असिस्टेंट और प्रक्रिया अनुकूलन।',
    'We design and implement practical AI Automation systems tailored to your daily operations—automating repetitive customer support, lead capture, follow-ups, document workflows, and business reporting so your team can focus on high-value decisions.',
    'हम आपके दैनिक कार्यों के अनुरूप व्यावहारिक एआई ऑटोमेशन सिस्टम डिज़ाइन और लागू करते हैं—जिससे ग्राहक सहायता, लीड कैप्चर, फॉलो-अप, दस्तावेज़ वर्कफ़्लो और व्यावसायिक रिपोर्टिंग स्वचालित होती है।',
    '["Custom AI Workflow Automation", "WhatsApp & Website Lead Assistants", "CRM & Notification Automation", "Repetitive Task & Data Sync Automation"]'::jsonb,
    '["कस्टम एआई वर्कफ़्लो ऑटोमेशन", "व्हाट्सएप और वेबसाइट लीड असिस्टेंट", "सीआरएम और नोटिफिकेशन ऑटोमेशन", "दोहराव वाले कार्य और डेटा सिंक ऑटोमेशन"]'::jsonb,
    '["Workflow Architecture", "Automated Integrations", "Testing & Documentation", "Team Onboarding"]'::jsonb,
    '["वर्कफ़्लो आर्किटेक्चर", "स्वचालित इंटीग्रेशन", "परीक्षण और दस्तावेज़ीकरण", "टीम प्रशिक्षण"]'::jsonb,
    NULL,
    'INR',
    NULL,
    NULL,
    NULL,
    NULL,
    'AI Automation Services | CGSOFT SOLUTIONS',
    'एआई ऑटोमेशन सेवाएं | CGSOFT SOLUTIONS',
    'Automate workflows, lead follow-ups, and business operations with AI Automation solutions by CGSOFT SOLUTIONS.',
    'CGSOFT SOLUTIONS की एआई ऑटोमेशन सेवाओं के साथ व्यवसायिक वर्कफ़्लो और संचालन को स्वचालित बनाएं।',
    'AI Automation, Business Automation, Workflow Automation, CGSOFT SOLUTIONS'
  ),
  (
    'digital-marketing',
    2,
    true,
    true,
    'Megaphone',
    'Digital Marketing',
    'डिजिटल मार्केटिंग',
    'Result-oriented digital campaigns, search visibility, and social media growth strategies to reach more customers.',
    'अधिक ग्राहकों तक पहुँचने के लिए परिणाम-केंद्रित डिजिटल अभियान, सर्च विज़िबिलिटी और सोशल मीडिया ग्रोथ रणनीतियाँ।',
    'Our Digital Marketing services help businesses build strong online visibility and generate consistent customer enquiries through search engine optimization (SEO), social media marketing, local business visibility, and targeted digital campaigns.',
    'हमारी डिजिटल मार्केटिंग सेवाएं सर्च इंजन ऑप्टिमाइजेशन (SEO), सोशल मीडिया मार्केटिंग, लोकल बिजनेस विज़िबिलिटी और लक्षित डिजिटल अभियानों के माध्यम से आपके व्यवसाय की ऑनलाइन पहचान और ग्राहक पूछताछ बढ़ाने में मदद करती हैं।',
    '["Search Engine Optimization (SEO)", "Social Media Marketing & Management", "Local Business & Google Profile Optimization", "Targeted Lead Generation Campaigns"]'::jsonb,
    '["सर्च इंजन ऑप्टिमाइजेशन (SEO)", "सोशल मीडिया मार्केटिंग और प्रबंधन", "लोकल बिजनेस और गूगल प्रोफाइल ऑप्टिमाइजेशन", "लक्षित लीड जनरेशन अभियान"]'::jsonb,
    '["Digital Audit & Strategy", "Campaign Setup & Creative Direction", "Monthly Performance Insights", "Conversion Optimization"]'::jsonb,
    '["डिजिटल ऑडिट और रणनीति", "अभियान सेटअप और क्रिएटिव दिशा", "मासिक प्रदर्शन रिपोर्ट", "कन्वर्जन अनुकूलन"]'::jsonb,
    NULL,
    'INR',
    NULL,
    NULL,
    NULL,
    NULL,
    'Digital Marketing Services | CGSOFT SOLUTIONS',
    'डिजिटल मार्केटिंग सेवाएं | CGSOFT SOLUTIONS',
    'Grow your reach and customer enquiries with Digital Marketing and SEO services from CGSOFT SOLUTIONS.',
    'CGSOFT SOLUTIONS की डिजिटल मार्केटिंग और SEO सेवाओं के साथ अपने व्यवसाय की ऑनलाइन पहुँच बढ़ाएं।',
    'Digital Marketing, SEO, Social Media Marketing, Lead Generation, CGSOFT SOLUTIONS'
  ),
  (
    'website-designing-development',
    3,
    false,
    true,
    'Globe',
    'Website Designing & Development',
    'वेबसाइट डिजाइनिंग एवं डेवलपमेंट',
    'Fast, responsive, SEO-ready business websites and dynamic web applications tailored to your brand.',
    'आपके ब्रांड के अनुरूप तेज़, रिस्पॉन्सिव, SEO-अनुकूल बिजनेस वेबसाइट और डायनामिक वेब एप्लिकेशन।',
    'We build modern, mobile-first websites and dynamic CMS platforms using reliable web technologies. Every website is crafted for speed, clean user experience, search engine readiness, and effortless content management.',
    'हम विश्वसनीय वेब तकनीकों का उपयोग करके आधुनिक, मोबाइल-फ्रेंडली वेबसाइट और डायनामिक CMS प्लेटफॉर्म बनाते हैं, जो गति, स्वच्छ उपयोगकर्ता अनुभव और SEO के लिए अनुकूलित होते हैं।',
    '["Responsive Mobile-First Design", "Dynamic Admin CMS Integration", "SEO-Ready Structure & Fast Performance", "Contact Forms & WhatsApp Integration"]'::jsonb,
    '["रिस्पॉन्सिव मोबाइल-फर्स्ट डिज़ाइन", "डायनामिक एडमिन CMS इंटीग्रेशन", "SEO-अनुकूल संरचना और तेज़ गति", "कॉन्टैक्ट फ़ॉर्म और व्हाट्सएप इंटीग्रेशन"]'::jsonb,
    '["Custom UI/UX Design", "Production Web Application", "Basic On-Page SEO Setup", "Launch & Handover Support"]'::jsonb,
    '["कस्टम UI/UX डिज़ाइन", "प्रोडक्शन वेब एप्लिकेशन", "ऑन-पेज SEO सेटअप", "लॉन्च और सहायता"]'::jsonb,
    NULL,
    'INR',
    NULL,
    NULL,
    NULL,
    NULL,
    'Website Designing & Development | CGSOFT SOLUTIONS',
    'वेबसाइट डिजाइनिंग एवं डेवलपमेंट | CGSOFT SOLUTIONS',
    'Custom responsive websites and dynamic web applications designed and developed by CGSOFT SOLUTIONS.',
    'CGSOFT SOLUTIONS द्वारा डिज़ाइन और विकसित कस्टम रिस्पॉन्सिव वेबसाइट और डायनामिक वेब एप्लिकेशन।',
    'Website Designing, Web Development, Business Website, CGSOFT SOLUTIONS'
  ),
  (
    'android-app-development',
    4,
    false,
    true,
    'Smartphone',
    'Android App Development',
    'एंड्रॉइड ऐप डेवलपमेंट',
    'Reliable, user-friendly Android mobile applications designed for customer engagement and business workflows.',
    'ग्राहक जुड़ाव और व्यावसायिक उपयोग के लिए विश्वसनीय, सरल और आधुनिक एंड्रॉइड मोबाइल एप्लिकेशन।',
    'We develop practical Android applications tailored to your business requirements—from customer-facing service apps to internal operational tools with secure backend connectivity and clean mobile interfaces.',
    'हम आपकी व्यावसायिक आवश्यकताओं के अनुरूप व्यावहारिक एंड्रॉइड एप्लिकेशन विकसित करते हैं—ग्राहक-उन्मुख सेवा ऐप से लेकर सुरक्षित बैकएंड और सहज मोबाइल इंटरफ़ेस वाले आंतरिक टूल्स तक।',
    '["Clean Mobile UI & Smooth Navigation", "Secure API & Database Connectivity", "Push Notifications & User Authentication", "Play Store Readiness Support"]'::jsonb,
    '["स्वच्छ मोबाइल UI और सहज नेविगेशन", "सुरक्षित API और डेटाबेस कनेक्टिविटी", "पुश नोटिफिकेशन और यूज़र ऑथेंटिकेशन", "प्ले स्टोर तैयारी सहायता"]'::jsonb,
    '["Android App Build (APK/AAB)", "Backend API Integration", "Functional Testing", "Deployment Guidance"]'::jsonb,
    '["एंड्रॉइड ऐप बिल्ड (APK/AAB)", "बैकएंड API इंटीग्रेशन", "फंक्शनल टेस्टिंग", "डिप्लॉयमेंट मार्गदर्शन"]'::jsonb,
    NULL,
    'INR',
    NULL,
    NULL,
    NULL,
    NULL,
    'Android App Development | CGSOFT SOLUTIONS',
    'एंड्रॉइड ऐप डेवलपमेंट | CGSOFT SOLUTIONS',
    'Custom Android mobile app development services for growing businesses by CGSOFT SOLUTIONS.',
    'CGSOFT SOLUTIONS द्वारा बढ़ते व्यवसायों के लिए कस्टम एंड्रॉइड मोबाइल ऐप डेवलपमेंट सेवाएं।',
    'Android App Development, Mobile App, Business App, CGSOFT SOLUTIONS'
  ),
  (
    'graphic-designing-branding',
    5,
    false,
    true,
    'Palette',
    'Graphic Designing & Branding',
    'ग्राफिक डिजाइनिंग एवं ब्रांडिंग',
    'Cohesive visual identity, logos, social media creatives, and marketing collateral that make your brand memorable.',
    'लोगो, सोशल मीडिया क्रिएटिव और मार्केटिंग डिज़ाइन सहित प्रभावशाली विजुअल पहचान और ब्रांडिंग।',
    'We create clean, modern visual branding assets that communicate trust and professionalism across digital and print touchpoints—including brand identity systems, logos, social media creatives, brochures, and promotional graphics.',
    'हम डिजिटल और प्रिंट दोनों माध्यमों के लिए स्वच्छ और आधुनिक विजुअल ब्रांडिंग सामग्री तैयार करते हैं—जिसमें लोगो, ब्रांड पहचान, सोशल मीडिया क्रिएटिव, ब्रोशर और प्रचार ग्राफिक्स शामिल हैं।',
    '["Logo & Visual Brand Identity", "Social Media Post & Banner Creatives", "Business Cards, Flyers & Brochures", "Consistent Brand Color & Typography Guides"]'::jsonb,
    '["लोगो और विजुअल ब्रांड पहचान", "सोशल मीडिया पोस्ट और बैनर क्रिएटिव", "बिजनेस कार्ड, फ़्लायर और ब्रोशर", "सुसंगत ब्रांड रंग और टाइपोग्राफी"]'::jsonb,
    '["Print-Ready & Digital Formats", "Vector Source Files", "Social Media Ready Exports", "Brand Usage Guidelines"]'::jsonb,
    '["प्रिंट-रेडी और डिजिटल फ़ॉर्मेट", "वेक्टर सोर्स फ़ाइलें", "सोशल मीडिया रेडी एक्सपोर्ट", "ब्रांड उपयोग दिशानिर्देश"]'::jsonb,
    NULL,
    'INR',
    NULL,
    NULL,
    NULL,
    NULL,
    'Graphic Designing & Branding | CGSOFT SOLUTIONS',
    'ग्राफिक डिजाइनिंग एवं ब्रांडिंग | CGSOFT SOLUTIONS',
    'Professional graphic designing, logo creation, and brand identity services by CGSOFT SOLUTIONS.',
    'CGSOFT SOLUTIONS द्वारा पेशेवर ग्राफिक डिजाइनिंग, लोगो निर्माण और ब्रांड पहचान सेवाएं।',
    'Graphic Designing, Branding, Logo Design, Social Media Creatives, CGSOFT SOLUTIONS'
  ),
  (
    'business-digital-solutions',
    6,
    false,
    true,
    'Briefcase',
    'Business Digital Solutions',
    'बिजनेस डिजिटल सॉल्यूशंस',
    'Customized software, CRM, enquiry pipelines, and digital tools built around your specific business processes.',
    'आपकी विशिष्ट व्यावसायिक प्रक्रियाओं के अनुरूप कस्टमाइज्ड सॉफ्टवेयर, सीआरएम और डिजिटल टूल्स।',
    'Every business has unique operational needs. We deliver tailored Business Digital Solutions—including enquiry portals, customer and lead tracking systems, billing/record tools, and cloud-ready digital workflows that modernize how your business operates.',
    'हर व्यवसाय की आवश्यकताएं अलग होती हैं। हम कस्टम पूछताछ पोर्टल, ग्राहक एवं लीड ट्रैकिंग सिस्टम, रिकॉर्ड प्रबंधन टूल्स और क्लाउड-रेडी डिजिटल वर्कफ़्लो सहित अनुकूलित बिजनेस डिजिटल सॉल्यूशंस प्रदान करते हैं।',
    '["Custom Business Portals & Dashboards", "Lead & Customer Management Systems", "Process Digitization & Cloud Setup", "Role-Based Access & Data Security"]'::jsonb,
    '["कस्टम बिजनेस पोर्टल और डैशबोर्ड", "लीड और ग्राहक प्रबंधन सिस्टम", "प्रक्रिया डिजिटलीकरण और क्लाउड सेटअप", "रोल-आधारित एक्सेस और डेटा सुरक्षा"]'::jsonb,
    '["Requirement Mapping", "Tailored Digital Solution", "Admin Training", "Ongoing Support Options"]'::jsonb,
    '["आवश्यकता विश्लेषण", "अनुकूलित डिजिटल समाधान", "एडमिन प्रशिक्षण", "निरंतर सहायता विकल्प"]'::jsonb,
    NULL,
    'INR',
    NULL,
    NULL,
    NULL,
    NULL,
    'Business Digital Solutions | CGSOFT SOLUTIONS',
    'बिजनेस डिजिटल सॉल्यूशंस | CGSOFT SOLUTIONS',
    'Customized digital tools, dashboards, and process digitization solutions from CGSOFT SOLUTIONS.',
    'CGSOFT SOLUTIONS से कस्टमाइज्ड डिजिटल टूल्स, डैशबोर्ड और बिजनेस डिजिटलीकरण समाधान।',
    'Business Digital Solutions, Custom Software, CRM, Process Digitization, CGSOFT SOLUTIONS'
  ),
  (
    'online-computer-works',
    7,
    false,
    true,
    'Monitor',
    'Online Computer Works',
    'ऑनलाइन कंप्यूटर वर्क्स',
    'Accurate, dependable online documentation, form submissions, digital services, and computer-assisted support.',
    'सटीक और विश्वसनीय ऑनलाइन दस्तावेज़ीकरण, फ़ॉर्म सबमिशन, डिजिटल सेवाएं और कंप्यूटर आधारित सहायता।',
    'We provide reliable Online Computer Works and digital assistance for individuals and businesses—supporting accurate online form processing, document digitization, formatting, utility submissions, and everyday digital computer services.',
    'हम व्यक्तियों और व्यवसायों के लिए सटीक ऑनलाइन फ़ॉर्म प्रोसेसिंग, दस्तावेज़ डिजिटलीकरण, फ़ॉर्मेटिंग और दैनिक डिजिटल कंप्यूटर सेवाओं सहित विश्वसनीय ऑनलाइन कंप्यूटर वर्क्स प्रदान करते हैं।',
    '["Online Application & Form Assistance", "Document Digitization & Formatting", "PDF, Scanning & Digital File Preparation", "Reliable Local & Digital Support"]'::jsonb,
    '["ऑनलाइन आवेदन और फ़ॉर्म सहायता", "दस्तावेज़ डिजिटलीकरण और फ़ॉर्मेटिंग", "PDF, स्कैनिंग और डिजिटल फ़ाइल तैयारी", "विश्वसनीय स्थानीय और डिजिटल सहायता"]'::jsonb,
    '["Accurate Submission Records", "Clean Formatted Digital Documents", "Timely Assistance"]'::jsonb,
    '["सटीक सबमिशन रिकॉर्ड", "स्वच्छ डिजिटल दस्तावेज़", "समयबद्ध सहायता"]'::jsonb,
    NULL,
    'INR',
    NULL,
    NULL,
    NULL,
    NULL,
    'Online Computer Works | CGSOFT SOLUTIONS',
    'ऑनलाइन कंप्यूटर वर्क्स | CGSOFT SOLUTIONS',
    'Dependable online computer works, form assistance, and digital document support at CGSOFT SOLUTIONS.',
    'CGSOFT SOLUTIONS में विश्वसनीय ऑनलाइन कंप्यूटर वर्क्स, फ़ॉर्म सहायता और डिजिटल दस्तावेज़ सेवाएं।',
    'Online Computer Works, Document Digitization, Online Services, CGSOFT SOLUTIONS'
  )
ON CONFLICT (slug) DO NOTHING;

-- 3. Verified Factual Starter FAQs (Grounded strictly in verified business profile)
INSERT INTO public.faqs (
  question_en,
  question_hi,
  answer_en,
  answer_hi,
  category,
  display_order,
  is_published
)
SELECT * FROM (
  VALUES
    (
      'What services does CGSOFT SOLUTIONS provide?',
      'CGSOFT SOLUTIONS कौन-कौन सी सेवाएं प्रदान करता है?',
      'CGSOFT SOLUTIONS specializes in AI Automation and Digital Marketing as primary focus areas, alongside Website Designing & Development, Android App Development, Graphic Designing & Branding, Business Digital Solutions, and Online Computer Works.',
      'CGSOFT SOLUTIONS मुख्य रूप से एआई ऑटोमेशन और डिजिटल मार्केटिंग के साथ-साथ वेबसाइट डिजाइनिंग एवं डेवलपमेंट, एंड्रॉइड ऐप डेवलपमेंट, ग्राफिक डिजाइनिंग एवं ब्रांडिंग, बिजनेस डिजिटल सॉल्यूशंस और ऑनलाइन कंप्यूटर वर्क्स सेवाएं प्रदान करता है।',
      'services',
      1,
      true
    ),
    (
      'How is pricing structured for services and custom projects?',
      'सेवाओं और कस्टम प्रोजेक्ट्स का मूल्य निर्धारण कैसे किया जाता है?',
      'Pricing depends on project scope, technical requirements, and customization. Services without a listed fixed price display "Contact for Pricing" so we can provide an accurate quote after understanding your goals.',
      'मूल्य निर्धारण प्रोजेक्ट के दायरे, तकनीकी आवश्यकताओं और कस्टमाइजेशन पर निर्भर करता है। जिन सेवाओं का निश्चित मूल्य सूचीबद्ध नहीं है, वहां "मूल्य के लिए संपर्क करें" दिखाया जाता है ताकि आपकी आवश्यकताओं को समझकर सटीक कोटेशन दिया जा सके।',
      'pricing',
      2,
      true
    ),
    (
      'Where is CGSOFT SOLUTIONS located and how can we reach you?',
      'CGSOFT SOLUTIONS कहां स्थित है और आपसे संपर्क कैसे किया जा सकता है?',
      'Our office is located at Barbhatha Mohalla Main Road, Devri, District Janjgir-Champa, Chhattisgarh – 495687, India. You can reach us via our website contact form, email at contact@cgsoft.in, or phone/WhatsApp at +91 9993030065.',
      'हमारा कार्यालय बरभाठा मोहल्ला मुख्य मार्ग, देवरी, जिला जांजगीर-चांपा, छत्तीसगढ़ – 495687, भारत में स्थित है। आप वेबसाइट के कॉन्टैक्ट फ़ॉर्म, ईमेल contact@cgsoft.in या फ़ोन/व्हाट्सएप +91 9993030065 के माध्यम से संपर्क कर सकते हैं।',
      'general',
      3,
      true
    ),
    (
      'Can CGSOFT SOLUTIONS build solutions in both English and Hindi?',
      'क्या CGSOFT SOLUTIONS अंग्रेजी और हिंदी दोनों भाषाओं में समाधान बना सकता है?',
      'Yes. We build modern bilingual digital experiences supporting both English and Hindi interfaces, content management, and customer communication.',
      'हाँ। हम अंग्रेजी और हिंदी दोनों भाषाओं के इंटरफ़ेस, कंटेंट प्रबंधन और ग्राहक संचार का समर्थन करने वाले आधुनिक द्विभाषी डिजिटल समाधान बनाते हैं।',
      'general',
      4,
      true
    )
) AS v(question_en, question_hi, answer_en, answer_hi, category, display_order, is_published)
WHERE NOT EXISTS (SELECT 1 FROM public.faqs);

-- 4. Default Per-Page SEO Configuration
INSERT INTO public.seo_configs (
  page_key,
  route_path,
  title_en,
  title_hi,
  description_en,
  description_hi,
  keywords,
  canonical_url,
  no_index
)
VALUES
  (
    'home',
    '/',
    'CGSOFT SOLUTIONS | SMART DIGITAL. SMARTER BUSINESS.',
    'CGSOFT SOLUTIONS | स्मार्ट डिजिटल। स्मार्टर बिजनेस।',
    'CGSOFT SOLUTIONS is an AI Automation & Digital Growth Agency offering AI Automation, Digital Marketing, Website Designing, Android App Development, Graphic Designing, Business Digital Solutions, and Online Computer Works.',
    'CGSOFT SOLUTIONS एक एआई ऑटोमेशन और डिजिटल ग्रोथ एजेंसी है जो एआई ऑटोमेशन, डिजिटल मार्केटिंग, वेबसाइट डिजाइनिंग, एंड्रॉइड ऐप डेवलपमेंट और बिजनेस डिजिटल सॉल्यूशंस प्रदान करती है।',
    'CGSOFT SOLUTIONS, AI Automation, Digital Marketing, Website Designing, Android App Development, Chhattisgarh, Janjgir-Champa',
    'https://www.cgsoft.in',
    false
  ),
  (
    'services',
    '/services',
    'Services | CGSOFT SOLUTIONS',
    'सेवाएं | CGSOFT SOLUTIONS',
    'Explore AI Automation, Digital Marketing, Website Designing & Development, Android App Development, Graphic Designing & Branding, Business Digital Solutions, and Online Computer Works.',
    'एआई ऑटोमेशन, डिजिटल मार्केटिंग, वेबसाइट डिजाइनिंग, एंड्रॉइड ऐप डेवलपमेंट, ग्राफिक डिजाइनिंग और बिजनेस डिजिटल सॉल्यूशंस की सभी सेवाएं देखें।',
    'CGSOFT Services, AI Automation, Digital Marketing, Web Development, App Development',
    'https://www.cgsoft.in/services',
    false
  ),
  (
    'about',
    '/about',
    'About Us | CGSOFT SOLUTIONS',
    'हमारे बारे में | CGSOFT SOLUTIONS',
    'Learn about CGSOFT SOLUTIONS — a Digital Solutions & Technology Company in Devri, Janjgir-Champa, Chhattisgarh dedicated to business growth through innovation and automation.',
    'CGSOFT SOLUTIONS के बारे में जानें — देवरी, जांजगीर-चांपा, छत्तीसगढ़ स्थित डिजिटल सॉल्यूशंस और टेक्नोलॉजी कंपनी।',
    'About CGSOFT SOLUTIONS, Technology Company Janjgir-Champa, Chhattisgarh Digital Agency',
    'https://www.cgsoft.in/about',
    false
  ),
  (
    'portfolio',
    '/portfolio',
    'Portfolio | CGSOFT SOLUTIONS',
    'पोर्टफोलियो | CGSOFT SOLUTIONS',
    'Explore work and digital solutions crafted by CGSOFT SOLUTIONS.',
    'CGSOFT SOLUTIONS द्वारा तैयार किए गए डिजिटल समाधान और प्रोजेक्ट्स देखें।',
    'CGSOFT Portfolio, Digital Projects, Case Studies',
    'https://www.cgsoft.in/portfolio',
    false
  ),
  (
    'blog',
    '/blog',
    'Blog & Insights | CGSOFT SOLUTIONS',
    'ब्लॉग और जानकारियाँ | CGSOFT SOLUTIONS',
    'Insights on AI Automation, Digital Marketing, Web Engineering, and practical business technology from CGSOFT SOLUTIONS.',
    'CGSOFT SOLUTIONS से एआई ऑटोमेशन, डिजिटल मार्केटिंग और आधुनिक व्यवसाय तकनीक पर उपयोगी लेख।',
    'CGSOFT Blog, AI Automation Insights, Digital Marketing Tips',
    'https://www.cgsoft.in/blog',
    false
  ),
  (
    'faq',
    '/faq',
    'Frequently Asked Questions | CGSOFT SOLUTIONS',
    'अक्सर पूछे जाने वाले प्रश्न | CGSOFT SOLUTIONS',
    'Answers to common questions about CGSOFT SOLUTIONS services, pricing, location, and consultation process.',
    'CGSOFT SOLUTIONS की सेवाओं, मूल्य निर्धारण, स्थान और परामर्श प्रक्रिया के बारे में सामान्य प्रश्नों के उत्तर।',
    'CGSOFT FAQ, Services Questions, Pricing Inquiry',
    'https://www.cgsoft.in/faq',
    false
  ),
  (
    'contact',
    '/contact',
    'Contact Us | CGSOFT SOLUTIONS',
    'संपर्क करें | CGSOFT SOLUTIONS',
    'Contact CGSOFT SOLUTIONS at +91 9993030065, contact@cgsoft.in, or visit Devri, District Janjgir-Champa, Chhattisgarh – 495687.',
    'CGSOFT SOLUTIONS से +91 9993030065, contact@cgsoft.in या देवरी, जिला जांजगीर-चांपा, छत्तीसगढ़ – 495687 पर संपर्क करें।',
    'Contact CGSOFT SOLUTIONS, WhatsApp +91 9993030065, Janjgir-Champa',
    'https://www.cgsoft.in/contact',
    false
  )
ON CONFLICT (page_key) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Phase 2 Extended Seed Data (Service Categories, Pages, Sections, Menus, SEO)
-- ---------------------------------------------------------------------------

-- 5. Seven Service Categories
INSERT INTO public.service_categories (
  slug, name_en, name_hi, description_en, description_hi,
  icon_name, is_primary_focus, display_order, is_featured, status
)
VALUES
  (
    'ai-automation',
    'AI Automation',
    'एआई ऑटोमेशन',
    'Intelligent workflow automation, AI assistants, and process optimization.',
    'स्मार्ट वर्कफ़्लो ऑटोमेशन, एआई असिस्टेंट और प्रक्रिया अनुकूलन।',
    'Bot', true, 1, true, 'published'
  ),
  (
    'digital-marketing',
    'Digital Marketing',
    'डिजिटल मार्केटिंग',
    'SEO, social media marketing, and targeted customer growth campaigns.',
    'SEO, सोशल मीडिया मार्केटिंग और लक्षित ग्राहक विकास अभियान।',
    'Megaphone', true, 2, true, 'published'
  ),
  (
    'website-designing-development',
    'Website Designing & Development',
    'वेबसाइट डिजाइनिंग एवं डेवलपमेंट',
    'Fast, responsive, SEO-ready websites and dynamic web applications.',
    'तेज़, रिस्पॉन्सिव, SEO-अनुकूल वेबसाइट और डायनामिक वेब एप्लिकेशन।',
    'Globe', false, 3, false, 'published'
  ),
  (
    'android-app-development',
    'Android App Development',
    'एंड्रॉइड ऐप डेवलपमेंट',
    'Reliable Android mobile applications for customer and business workflows.',
    'ग्राहक और व्यावसायिक उपयोग के लिए विश्वसनीय एंड्रॉइड मोबाइल ऐप।',
    'Smartphone', false, 4, false, 'published'
  ),
  (
    'graphic-designing-branding',
    'Graphic Designing & Branding',
    'ग्राफिक डिजाइनिंग एवं ब्रांडिंग',
    'Logos, visual identity, and social media design creatives.',
    'लोगो, विजुअल पहचान और सोशल मीडिया डिज़ाइन क्रिएटिव।',
    'Palette', false, 5, false, 'published'
  ),
  (
    'business-digital-solutions',
    'Business Digital Solutions',
    'बिजनेस डिजिटल सॉल्यूशंस',
    'Customized software, CRM, and digital workflow systems.',
    'कस्टमाइज्ड सॉफ्टवेयर, सीआरएम और डिजिटल वर्कफ़्लो सिस्टम।',
    'Briefcase', false, 6, false, 'published'
  ),
  (
    'online-computer-works',
    'Online Computer Works',
    'ऑनलाइन कंप्यूटर वर्क्स',
    'Accurate online documentation, forms, and computer-assisted digital works.',
    'सटीक ऑनलाइन दस्तावेज़ीकरण, फ़ॉर्म और कंप्यूटर आधारित डिजिटल कार्य।',
    'Monitor', false, 7, false, 'published'
  )
ON CONFLICT (slug) DO NOTHING;

-- Link services to their matching service_categories
UPDATE public.services s
SET category_id = sc.id,
    status = CASE WHEN s.is_published THEN 'published' ELSE 'draft' END,
    is_featured = s.is_primary_focus
FROM public.service_categories sc
WHERE s.slug = sc.slug
  AND s.category_id IS NULL;

-- 6. Normalized Service Features for the 7 Services
INSERT INTO public.service_features (service_id, feature_type, title_en, title_hi, display_order, status)
SELECT s.id, 'feature', f.en_text, f.hi_text, f.ord, 'published'
FROM public.services s
CROSS JOIN LATERAL (
  SELECT
    elem_en AS en_text,
    COALESCE(elem_hi, elem_en) AS hi_text,
    idx AS ord
  FROM jsonb_array_elements_text(s.features_en) WITH ORDINALITY AS t_en(elem_en, idx)
  LEFT JOIN jsonb_array_elements_text(s.features_hi) WITH ORDINALITY AS t_hi(elem_hi, idx_hi)
    ON idx = idx_hi
) f
WHERE NOT EXISTS (
  SELECT 1 FROM public.service_features sf WHERE sf.service_id = s.id
);

-- 7. Pages & Initial Homepage / About / Contact Sections
INSERT INTO public.pages (slug, page_key, title_en, title_hi, subtitle_en, subtitle_hi, status, is_system, display_order)
VALUES
  (
    'home', 'home',
    'CGSOFT SOLUTIONS | SMART DIGITAL. SMARTER BUSINESS.',
    'CGSOFT SOLUTIONS | स्मार्ट डिजिटल। स्मार्टर बिजनेस।',
    'AI Automation & Digital Growth Agency.',
    'एआई ऑटोमेशन और डिजिटल ग्रोथ एजेंसी।',
    'published', true, 1
  ),
  (
    'about', 'about',
    'About CGSOFT SOLUTIONS',
    'CGSOFT SOLUTIONS के बारे में',
    'Empowering Businesses with Practical Technology & Digital Growth',
    'व्यावहारिक तकनीक और डिजिटल ग्रोथ के साथ व्यवसायों का सशक्तिकरण',
    'published', true, 2
  ),
  (
    'services', 'services',
    'Our Services',
    'हमारी सेवाएं',
    'AI Automation, Digital Marketing & Complete Digital Solutions',
    'एआई ऑटोमेशन, डिजिटल मार्केटिंग और संपूर्ण डिजिटल समाधान',
    'published', true, 3
  ),
  (
    'contact', 'contact',
    'Contact CGSOFT SOLUTIONS',
    'CGSOFT SOLUTIONS से संपर्क करें',
    'Barbhatha Mohalla Main Road, Devri, District Janjgir-Champa, Chhattisgarh – 495687, India',
    'बरभाठा मोहल्ला मुख्य मार्ग, देवरी, जिला जांजगीर-चांपा, छत्तीसगढ़ – 495687, भारत',
    'published', true, 4
  )
ON CONFLICT (page_key) DO NOTHING;

INSERT INTO public.page_sections (
  page_id, section_key, section_type, title_en, title_hi,
  subtitle_en, subtitle_hi, body_en, body_hi,
  cta_label_en, cta_label_hi, cta_href, display_order, is_featured, status
)
SELECT
  p.id,
  'hero',
  'hero',
  'SMART DIGITAL. SMARTER BUSINESS.',
  'स्मार्ट डिजिटल। स्मार्टर बिजनेस।',
  'AI Automation & Digital Growth Agency.',
  'एआई ऑटोमेशन और डिजिटल ग्रोथ एजेंसी।',
  'CGSOFT SOLUTIONS is a Digital Solutions & Technology Company dedicated to helping businesses grow through innovation, automation and modern technology.',
  'CGSOFT SOLUTIONS एक डिजिटल सॉल्यूशंस और टेक्नोलॉजी कंपनी है, जो नवाचार, ऑटोमेशन और आधुनिक तकनीक के माध्यम से व्यवसायों को आगे बढ़ाने के लिए समर्पित है।',
  'Request a Consultation',
  'परामर्श का अनुरोध करें',
  '/contact',
  1,
  true,
  'published'
FROM public.pages p
WHERE p.page_key = 'home'
ON CONFLICT (page_id, section_key) DO NOTHING;

-- 8. Blog Categories (Topic Structure Only — Zero Invented Articles)
INSERT INTO public.blog_categories (slug, name_en, name_hi, display_order, status)
VALUES
  ('ai-automation', 'AI Automation', 'एआई ऑटोमेशन', 1, 'published'),
  ('digital-marketing', 'Digital Marketing', 'डिजिटल मार्केटिंग', 2, 'published'),
  ('web-and-mobile', 'Web & Mobile Engineering', 'वेब और मोबाइल इंजीनियरिंग', 3, 'published')
ON CONFLICT (slug) DO NOTHING;

-- 9. Navigation Menus
INSERT INTO public.navigation_menus (menu_location, label_en, label_hi, href, display_order, status)
SELECT * FROM (
  VALUES
    ('header', 'Home', 'होम', '/', 1, 'published'),
    ('header', 'Services', 'सेवाएं', '/services', 2, 'published'),
    ('header', 'About', 'हमारे बारे में', '/about', 3, 'published'),
    ('header', 'Portfolio', 'पोर्टफोलियो', '/portfolio', 4, 'published'),
    ('header', 'Blog', 'ब्लॉग', '/blog', 5, 'published'),
    ('header', 'FAQ', 'सामान्य प्रश्न', '/faq', 6, 'published'),
    ('header', 'Contact', 'संपर्क करें', '/contact', 7, 'published'),
    ('footer_legal', 'Privacy Policy', 'गोपनीयता नीति', '/privacy-policy', 1, 'published'),
    ('footer_legal', 'Terms & Conditions', 'नियम एवं शर्तें', '/terms-and-conditions', 2, 'published'),
    ('footer_legal', 'Disclaimer', 'अस्वीकरण', '/disclaimer', 3, 'published'),
    ('footer_legal', 'Refund Policy', 'रिफंड नीति', '/refund-policy', 4, 'published')
) AS v(menu_location, label_en, label_hi, href, display_order, status)
WHERE NOT EXISTS (SELECT 1 FROM public.navigation_menus);

-- 10. Sync seo_metadata from seo_configs + add legal routes
INSERT INTO public.seo_metadata (
  page_key, route_path, title_en, title_hi, description_en, description_hi,
  keywords, canonical_url, no_index
)
SELECT
  page_key, route_path, title_en, title_hi, description_en, description_hi,
  keywords, canonical_url, no_index
FROM public.seo_configs
ON CONFLICT (page_key) DO NOTHING;

INSERT INTO public.seo_metadata (
  page_key, route_path, title_en, title_hi, description_en, description_hi, canonical_url, no_index
)
VALUES
  (
    'privacy-policy', '/privacy-policy',
    'Privacy Policy | CGSOFT SOLUTIONS',
    'गोपनीयता नीति | CGSOFT SOLUTIONS',
    'Privacy Policy for CGSOFT SOLUTIONS website and enquiry data handling.',
    'CGSOFT SOLUTIONS की वेबसाइट और पूछताछ डेटा सुरक्षा से संबंधित गोपनीयता नीति।',
    'https://www.cgsoft.in/privacy-policy', false
  ),
  (
    'terms-and-conditions', '/terms-and-conditions',
    'Terms & Conditions | CGSOFT SOLUTIONS',
    'नियम एवं शर्तें | CGSOFT SOLUTIONS',
    'Terms and Conditions governing CGSOFT SOLUTIONS services and website usage.',
    'CGSOFT SOLUTIONS सेवाओं और वेबसाइट उपयोग के नियम एवं शर्तें।',
    'https://www.cgsoft.in/terms-and-conditions', false
  ),
  (
    'disclaimer', '/disclaimer',
    'Disclaimer | CGSOFT SOLUTIONS',
    'अस्वीकरण | CGSOFT SOLUTIONS',
    'Disclaimer for CGSOFT SOLUTIONS website information and external links.',
    'CGSOFT SOLUTIONS वेबसाइट जानकारी से संबंधित अस्वीकरण।',
    'https://www.cgsoft.in/disclaimer', false
  ),
  (
    'refund-policy', '/refund-policy',
    'Refund Policy | CGSOFT SOLUTIONS',
    'रिफंड नीति | CGSOFT SOLUTIONS',
    'Refund and cancellation policy for CGSOFT SOLUTIONS digital services.',
    'CGSOFT SOLUTIONS डिजिटल सेवाओं के लिए रिफंड और निरस्तीकरण नीति।',
    'https://www.cgsoft.in/refund-policy', false
  )
ON CONFLICT (page_key) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Phase 4 Dynamic Homepage, About, Contact & Footer Seed Updates
-- ---------------------------------------------------------------------------

UPDATE public.site_settings
SET
  hero_title_en = 'Transform Your Business with AI, Automation & Digital Innovation.',
  hero_title_hi = 'एआई, ऑटोमेशन और डिजिटल नवाचार के साथ अपने व्यवसाय को आगे बढ़ाएं।',
  hero_subtitle_en = 'We help businesses grow smarter with AI-powered automation, result-driven digital marketing and innovative technology solutions.',
  hero_subtitle_hi = 'हम एआई-संचालित ऑटोमेशन, परिणाम-उन्मुख डिजिटल मार्केटिंग और आधुनिक टेक्नोलॉजी समाधानों के साथ व्यवसायों को स्मार्ट तरीके से बढ़ने में मदद करते हैं।',
  hero_cta_primary_en = 'Get Free Consultation',
  hero_cta_primary_hi = 'निःशुल्क परामर्श लें',
  hero_cta_secondary_en = 'Explore Our Services',
  hero_cta_secondary_hi = 'हमारी सेवाएं देखें',
  cta_title_en = 'Ready to Grow Your Business?',
  cta_title_hi = 'क्या आप अपने व्यवसाय को बढ़ाने के लिए तैयार हैं?',
  cta_subtitle_en = 'Speak with CGSOFT SOLUTIONS to automate workflows, strengthen your digital presence, and launch reliable software.',
  cta_subtitle_hi = 'वर्कफ़्लो ऑटोमेशन, डिजिटल उपस्थिति और विश्वसनीय सॉफ्टवेयर के लिए CGSOFT SOLUTIONS से संपर्क करें।',
  about_approach_en = 'We begin by understanding your business goals and operational bottlenecks before recommending practical AI automation, marketing, or software architecture.',
  about_approach_hi = 'हम व्यावहारिक एआई ऑटोमेशन, मार्केटिंग या सॉफ्टवेयर संरचना सुझाने से पहले आपके व्यावसायिक लक्ष्यों और दैनिक चुनौतियों को समझते हैं।',
  about_expertise_en = 'Our expertise spans AI Automation and Digital Marketing as primary pillars, complemented by Website Designing & Development, Android App Development, Graphic Designing & Branding, Business Digital Solutions, and Online Computer Works.',
  about_expertise_hi = 'हमारी विशेषज्ञता एआई ऑटोमेशन और डिजिटल मार्केटिंग के मुख्य स्तंभों के साथ वेबसाइट डिजाइनिंग, एंड्रॉइड ऐप डेवलपमेंट, ग्राफिक डिजाइनिंग, बिजनेस डिजिटल सॉल्यूशंस और ऑनलाइन कंप्यूटर वर्क्स तक विस्तृत है।',
  about_why_us_en = 'We focus on measurable productivity, clear communication, transparent engagement, and modern scalable engineering tailored to your exact requirements.',
  about_why_us_hi = 'हम मापने योग्य उत्पादकता, स्पष्ट संवाद, पारदर्शी कार्यप्रणाली और आपकी वास्तविक आवश्यकताओं के अनुरूप आधुनिक स्केलेबल समाधान पर ध्यान केंद्रित करते हैं।',
  about_tech_en = 'We adopt modern cloud infrastructure, responsive web frameworks, secure PostgreSQL databases, and practical AI workflow integrations built for long-term maintainability.',
  about_tech_hi = 'हम दीर्घकालिक विश्वसनीयता के लिए आधुनिक क्लाउड इंफ्रास्ट्रक्चर, रिस्पॉन्सिव वेब फ्रेमवर्क, सुरक्षित डेटाबेस और व्यावहारिक एआई वर्कफ़्लो इंटीग्रेशन का उपयोग करते हैं।',
  footer_description_en = 'CGSOFT SOLUTIONS is a Digital Solutions & Technology Company dedicated to helping businesses grow through AI Automation, Digital Marketing, Websites, Android Apps, and customized digital solutions.',
  footer_description_hi = 'CGSOFT SOLUTIONS एक डिजिटल सॉल्यूशंस और टेक्नोलॉजी कंपनी है जो एआई ऑटोमेशन, डिजिटल मार्केटिंग, वेबसाइट, एंड्रॉइड ऐप और कस्टमाइज्ड डिजिटल समाधानों के माध्यम से व्यवसायों के विकास के लिए समर्पित है।',
  copyright_text_en = 'CGSOFT SOLUTIONS. All rights reserved.',
  copyright_text_hi = 'CGSOFT SOLUTIONS। सर्वाधिकार सुरक्षित।'
WHERE id = 'default';

INSERT INTO public.page_sections (
  page_id, section_key, section_type, title_en, title_hi,
  subtitle_en, subtitle_hi, content_json, display_order, is_featured, status
)
SELECT
  p.id,
  'why_choose',
  'features_grid',
  'Why Choose CGSOFT SOLUTIONS',
  'CGSOFT SOLUTIONS क्यों चुनें',
  'Practical digital engineering and automation designed around real business outcomes.',
  'वास्तविक व्यावसायिक परिणामों के लिए डिज़ाइन की गई व्यावहारिक डिजिटल इंजीनियरिंग और ऑटोमेशन।',
  '[
    {"icon":"Sparkles","title_en":"Smart & Innovative Solutions","title_hi":"स्मार्ट और नवीन समाधान","desc_en":"Modern problem-solving tailored to real business workflows.","desc_hi":"वास्तविक व्यावसायिक कार्यप्रणाली के अनुरूप आधुनिक समाधान।"},
    {"icon":"Bot","title_en":"AI-Driven Business Automation","title_hi":"एआई-संचालित बिजनेस ऑटोमेशन","desc_en":"Automate repetitive enquiries, follow-ups, and operational tasks.","desc_hi":"दोहराव वाली पूछताछ, फॉलो-अप और दैनिक कार्यों को स्वचालित बनाएं।"},
    {"icon":"Users","title_en":"Customer-Focused Approach","title_hi":"ग्राहक-केंद्रित दृष्टिकोण","desc_en":"Every solution is planned around usability and measurable customer value.","desc_hi":"हर समाधान उपयोगिता और ग्राहक लाभ को ध्यान में रखकर बनाया जाता है।"},
    {"icon":"TrendingUp","title_en":"Affordable & Scalable Solutions","title_hi":"किफायती और स्केलेबल समाधान","desc_en":"Flexible scopes that grow cleanly alongside your business.","desc_hi":"लचीले समाधान जो आपके व्यवसाय के साथ आसानी से बढ़ते हैं।"},
    {"icon":"Cpu","title_en":"Modern Technology","title_hi":"आधुनिक तकनीक","desc_en":"Built on fast, secure, and maintainable web, mobile, and cloud stacks.","desc_hi":"तेज़, सुरक्षित और आधुनिक वेब, मोबाइल और क्लाउड तकनीक पर आधारित।"},
    {"icon":"ShieldCheck","title_en":"Dedicated Customer Support","title_hi":"समर्पित ग्राहक सहायता","desc_en":"Responsive post-launch assistance via phone, WhatsApp, and email.","desc_hi":"लॉन्च के बाद फ़ोन, व्हाट्सएप और ईमेल के माध्यम से विश्वसनीय सहायता।"}
  ]'::jsonb,
  2,
  true,
  'published'
FROM public.pages p
WHERE p.page_key = 'home'
ON CONFLICT (page_id, section_key) DO NOTHING;

INSERT INTO public.page_sections (
  page_id, section_key, section_type, title_en, title_hi,
  subtitle_en, subtitle_hi, content_json, display_order, is_featured, status
)
SELECT
  p.id,
  'working_process',
  'process_steps',
  'Our Working Process',
  'हमारी कार्यप्रणाली',
  'A transparent five-step delivery workflow from discovery to continuous improvement.',
  'आवश्यकता समझने से लेकर निरंतर सुधार तक एक पारदर्शी 5-चरणीय प्रक्रिया।',
  '[
    {"step":"01","title_en":"Understand Requirements","title_hi":"आवश्यकताओं को समझना","desc_en":"Listen closely to your business goals, challenges, and target audience.","desc_hi":"आपके व्यावसायिक लक्ष्यों, चुनौतियों और ग्राहकों की जरूरतों को गहराई से समझना।"},
    {"step":"02","title_en":"Plan & Strategize","title_hi":"योजना और रणनीति","desc_en":"Define clear scope, architecture, automation points, and timeline.","desc_hi":"स्पष्ट कार्यक्षेत्र, तकनीकी संरचना, ऑटोमेशन और समय-सीमा तैयार करना।"},
    {"step":"03","title_en":"Design & Develop","title_hi":"डिज़ाइन और डेवलपमेंट","desc_en":"Build clean interfaces, reliable backend workflows, and SEO-ready structures.","desc_hi":"स्वच्छ इंटरफ़ेस, विश्वसनीय बैकएंड और SEO-अनुकूल संरचना का निर्माण करना।"},
    {"step":"04","title_en":"Test & Implement","title_hi":"परीक्षण और कार्यान्वयन","desc_en":"Validate functionality, responsiveness, security, and deploy smoothly.","desc_hi":"कार्यक्षमता, रिस्पॉन्सिवनेस और सुरक्षा का परीक्षण कर सुचारु रूप से लॉन्च करना।"},
    {"step":"05","title_en":"Support & Improve","title_hi":"सहायता और सुधार","desc_en":"Provide ongoing guidance, updates, and optimization as your needs evolve.","desc_hi":"व्यवसाय की बढ़ती आवश्यकताओं के अनुसार निरंतर सहायता और सुधार प्रदान करना।"}
  ]'::jsonb,
  3,
  true,
  'published'
FROM public.pages p
WHERE p.page_key = 'home'
ON CONFLICT (page_id, section_key) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Phase 5 Complete Services, Sub-Services & Benefits Seed Updates
-- ---------------------------------------------------------------------------

UPDATE public.service_categories SET name_en = 'AI Automation Services', name_hi = 'एआई ऑटोमेशन सेवाएं' WHERE slug = 'ai-automation';
UPDATE public.service_categories SET name_en = 'Digital Marketing Services', name_hi = 'डिजिटल मार्केटिंग सेवाएं' WHERE slug = 'digital-marketing';

UPDATE public.services SET
  title_en = 'AI Automation Services',
  title_hi = 'एआई ऑटोमेशन सेवाएं',
  pricing_mode = 'contact_for_pricing',
  sub_services_en = '["AI Chatbots","Customer Support Automation","WhatsApp Automation","Workflow Automation","Lead Management Automation","AI-Powered Business Solutions","Custom AI Integrations"]'::jsonb,
  sub_services_hi = '["एआई चैटबॉट्स","कस्टमर सपोर्ट ऑटोमेशन","व्हाट्सएप ऑटोमेशन","वर्कफ़्लो ऑटोमेशन","लीड मैनेजमेंट ऑटोमेशन","एआई-संचालित बिजनेस सॉल्यूशंस","कस्टम एआई इंटीग्रेशन"]'::jsonb,
  benefits_en = '["Reduce manual follow-up delays and human errors","Respond to customer enquiries consistently 24/7","Save team hours on repetitive administrative tasks","Connect leads, enquiries, and notifications seamlessly"]'::jsonb,
  benefits_hi = '["मैन्युअल फॉलो-अप देरी और त्रुटियों को कम करें","ग्राहक पूछताछ का 24/7 त्वरित उत्तर दें","दोहराव वाले प्रशासनिक कार्यों में टीम का समय बचाएं","लीड्स, पूछताछ और नोटिफिकेशन को सहजता से जोड़ें"]'::jsonb
WHERE slug = 'ai-automation';

UPDATE public.services SET
  title_en = 'Digital Marketing Services',
  title_hi = 'डिजिटल मार्केटिंग सेवाएं',
  pricing_mode = 'contact_for_pricing',
  sub_services_en = '["Social Media Marketing","Search Engine Optimization","Google Business Profile Optimization","Online Advertising","Lead Generation","Brand Promotion","Digital Growth Strategies"]'::jsonb,
  sub_services_hi = '["सोशल मीडिया मार्केटिंग","सर्च इंजन ऑप्टिमाइजेशन (SEO)","गूगल बिजनेस प्रोफाइल ऑप्टिमाइजेशन","ऑनलाइन विज्ञापन","लीड जनरेशन","ब्रांड प्रमोशन","डिजिटल ग्रोथ रणनीतियाँ"]'::jsonb,
  benefits_en = '["Reach local and regional customers actively searching for your services","Build consistent brand recognition across search and social channels","Convert digital traffic into trackable phone, WhatsApp, and form enquiries","Align campaigns with clear monthly goals and transparent reporting"]'::jsonb,
  benefits_hi = '["आपकी सेवाओं की तलाश करने वाले स्थानीय और क्षेत्रीय ग्राहकों तक पहुँचें","सर्च और सोशल मीडिया पर मजबूत ब्रांड पहचान बनाएं","डिजिटल ट्रैफिक को फ़ोन, व्हाट्सएप और फ़ॉर्म पूछताछ में बदलें","मासिक लक्ष्यों और स्पष्ट रिपोर्टिंग के साथ अभियान चलाएं"]'::jsonb
WHERE slug = 'digital-marketing';

UPDATE public.services SET
  pricing_mode = 'contact_for_pricing',
  sub_services_en = '["Business Websites","WordPress Websites","E-Commerce Websites","Landing Pages","Custom Web Applications","Website Redesign","Website Maintenance"]'::jsonb,
  sub_services_hi = '["बिजनेस वेबसाइट्स","वर्डप्रेस वेबसाइट्स","ई-कॉमर्स वेबसाइट्स","लैंडिंग पेजेज़","कस्टम वेब एप्लिकेशन","वेबसाइट रीडिज़ाइन","वेबसाइट मेंटेनेंस"]'::jsonb,
  benefits_en = '["Make a credible, modern first impression on desktop and mobile","Update services, blogs, and pages yourself without editing code","Load fast for visitors on mobile networks across India","Capture enquiries directly into your admin panel and WhatsApp"]'::jsonb,
  benefits_hi = '["डेस्कटॉप और मोबाइल पर पेशेवर और विश्वसनीय पहचान बनाएं","कोड बदले बिना एडमिन पैनल से स्वयं सामग्री अपडेट करें","मोबाइल नेटवर्क पर तेज़ पेज लोडिंग प्राप्त करें","पूछताछ को सीधे एडमिन और व्हाट्सएप पर प्राप्त करें"]'::jsonb
WHERE slug = 'website-designing-development';

UPDATE public.services SET
  pricing_mode = 'contact_for_pricing',
  sub_services_en = '["Custom Android Apps","Business Applications","Educational & E-Learning Apps","E-Commerce Applications","App UI & UX","App Maintenance"]'::jsonb,
  sub_services_hi = '["कस्टम एंड्रॉइड ऐप्स","बिजनेस एप्लिकेशंस","एजुकेशनल एवं ई-लर्निंग ऐप्स","ई-कॉमर्स एप्लिकेशंस","ऐप UI एवं UX","ऐप मेंटेनेंस"]'::jsonb,
  benefits_en = '["Engage customers directly on Android smartphones","Streamline internal staff or student workflows on mobile","Ensure secure authentication and structured cloud data sync","Keep your app updated and compatible with new Android versions"]'::jsonb,
  benefits_hi = '["एंड्रॉइड स्मार्टफोन पर ग्राहकों से सीधे जुड़ें","मोबाइल पर स्टाफ या छात्रों के कार्यप्रवाह को सरल बनाएं","सुरक्षित लॉगिन और क्लाउड डेटा सिंक सुनिश्चित करें","नए एंड्रॉइड संस्करणों के साथ ऐप को अपडेट रखें"]'::jsonb
WHERE slug = 'android-app-development';

UPDATE public.services SET
  pricing_mode = 'contact_for_pricing',
  sub_services_en = '["Logo Design","Social Media Creatives","Promotional Posters","Business Banners","Business Cards","Branding Materials","Digital Marketing Creatives"]'::jsonb,
  sub_services_hi = '["लोगो डिज़ाइन","सोशल मीडिया क्रिएटिव","प्रमोशनल पोस्टर","बिजनेस बैनर","बिजनेस कार्ड","ब्रांडिंग सामग्री","डिजिटल मार्केटिंग क्रिएटिव"]'::jsonb,
  benefits_en = '["Stand out with a consistent, memorable visual identity","Attract attention across social feeds and local promotions","Receive both high-resolution digital and print-ready files","Maintain brand consistency across web, print, and social channels"]'::jsonb,
  benefits_hi = '["सुसंगत और यादगार विजुअल पहचान के साथ अलग दिखें","सोशल मीडिया और स्थानीय प्रचार में ध्यान आकर्षित करें","डिजिटल और प्रिंट-रेडी दोनों उच्च गुणवत्ता फ़ाइलें प्राप्त करें","वेब, प्रिंट और सोशल मीडिया पर ब्रांड एकरूपता बनाए रखें"]'::jsonb
WHERE slug = 'graphic-designing-branding';

UPDATE public.services SET
  pricing_mode = 'contact_for_pricing',
  sub_services_en = '["Custom Software Solutions","Business Process Automation","Cloud-Based Solutions","Data & Business Tools","Digital Transformation Support","Customized Online Solutions"]'::jsonb,
  sub_services_hi = '["कस्टम सॉफ्टवेयर सॉल्यूशंस","बिजनेस प्रोसेस ऑटोमेशन","क्लाउड-आधारित समाधान","डेटा और बिजनेस टूल्स","डिजिटल ट्रांसफ़ॉर्मेशन सहायता","कस्टमाइज्ड ऑनलाइन समाधान"]'::jsonb,
  benefits_en = '["Replace scattered spreadsheets with structured digital tools","Access business records securely from office or mobile","Improve accountability with clean dashboards and status tracking","Customize workflows to match your real operational steps"]'::jsonb,
  benefits_hi = '["बिखरी हुई स्प्रेडशीट्स को व्यवस्थित डिजिटल टूल्स से बदलें","ऑफिस या मोबाइल से सुरक्षित रूप से डेटा एक्सेस करें","डैशबोर्ड और स्टेटस ट्रैकिंग से पारदर्शिता बढ़ाएं","अपने वास्तविक संचालन के अनुसार वर्कफ़्लो कस्टमाइज़ करें"]'::jsonb
WHERE slug = 'business-digital-solutions';

UPDATE public.services SET
  pricing_mode = 'contact_for_pricing',
  sub_services_en = '["Online Forms & Applications","Government Online Services","Printing","Scanning","Photocopy","Typing & Documentation","PDF Editing & Conversion","Photo & ID Card Services","Resume & CV Making","Computer & Laptop Support","Software Installation & Troubleshooting","Data Entry & Online Services"]'::jsonb,
  sub_services_hi = '["ऑनलाइन फ़ॉर्म और आवेदन","सरकारी ऑनलाइन सेवाएं","प्रिंटिंग","स्कैनिंग","फ़ोटोकॉपी","टाइपिंग और दस्तावेज़ीकरण","PDF एडिटिंग और कन्वर्जन","फोटो और आईडी कार्ड सेवाएं","रिज्यूमे और CV निर्माण","कंप्यूटर और लैपटॉप सहायता","सॉफ्टवेयर इंस्टॉलेशन और ट्रबलशूटिंग","डेटा एंट्री और ऑनलाइन सेवाएं"]'::jsonb,
  benefits_en = '["Accurate form filling and document verification before submission","Fast turnaround for everyday printing, scanning, and PDF tasks","Clean, well-structured resumes and official documentation","Trusted local support in Devri, Janjgir-Champa"]'::jsonb,
  benefits_hi = '["सबमिशन से पहले सटीक फ़ॉर्म भरना और दस्तावेज़ जांच","प्रिंटिंग, स्कैनिंग और PDF कार्यों का त्वरित निपटान","स्वच्छ, पेशेवर रिज्यूमे और आधिकारिक दस्तावेज़","देवरी, जांजगीर-चांपा में विश्वसनीय स्थानीय सहायता"]'::jsonb
WHERE slug = 'online-computer-works';

-- ---------------------------------------------------------------------------
-- Phase 6 Editable Legal Page Templates (Marked for Business Review)
-- ---------------------------------------------------------------------------

INSERT INTO public.pages (
  slug, page_key, title_en, title_hi, subtitle_en, subtitle_hi,
  content_en, content_hi, status, is_system, display_order
)
VALUES
  (
    'privacy-policy', 'privacy-policy',
    'Privacy Policy', 'गोपनीयता नीति',
    'Editable template — review and customize in Admin before final publication.',
    'संपादन योग्य टेम्पलेट — अंतिम प्रकाशन से पहले एडमिन में समीक्षा करें।',
    E'## 1. Information Collected via Enquiries\n\nCGSOFT SOLUTIONS collects only the contact details you voluntarily submit through our enquiry forms (such as full name, mobile number, email address, optional business name, service interest, optional project budget, and message).\n\n## 2. Purpose of Processing\n\nSubmitted contact details are used solely to respond to your enquiries, provide consultations, prepare project proposals, and communicate via your preferred contact channel.\n\n## 3. Data Storage & Access\n\nEnquiry data is stored in access-controlled PostgreSQL storage protected by Row Level Security. We do not sell personal contact details to third parties.\n\n## 4. Essential Cookies\n\nThis website uses essential preference cookies/local storage for theme selection (Light/Dark/System), language selection (English/Hindi), and authenticated admin sessions.\n\n## 5. Contact for Privacy Requests\n\nFor updates or deletion requests regarding submitted enquiry data, contact contact@cgsoft.in or +91 9993030065.',
    E'## 1. पूछताछ के माध्यम से एकत्र की गई जानकारी\n\nCGSOFT SOLUTIONS केवल वही संपर्क विवरण एकत्र करता है जो आप स्वेच्छा से हमारे पूछताछ फ़ॉर्म में दर्ज करते हैं।\n\n## 2. उपयोग का उद्देश्य\n\nप्रदान की गई जानकारी का उपयोग केवल आपके प्रश्नों का उत्तर देने और परामर्श प्रदान करने के लिए किया जाता है।\n\n## 3. संपर्क\n\nडेटा से संबंधित अनुरोध के लिए contact@cgsoft.in या +91 9993030065 पर संपर्क करें।',
    'published', true, 10
  ),
  (
    'terms-and-conditions', 'terms-and-conditions',
    'Terms & Conditions', 'नियम एवं शर्तें',
    'Editable template — review and customize in Admin before final publication.',
    'संपादन योग्य टेम्पलेट — अंतिम प्रकाशन से पहले एडमिन में समीक्षा करें।',
    E'## 1. Use of Website\n\nBy accessing https://www.cgsoft.in, you agree to use this website lawfully and in accordance with these Terms & Conditions.\n\n## 2. Service Scope & Quotations\n\nAll services are governed by written project scopes and confirmed quotations.\n\n## 3. Intellectual Property\n\nWebsite content, branding assets, and code on this site belong to CGSOFT SOLUTIONS unless explicitly assigned under a client service agreement.',
    E'## 1. वेबसाइट का उपयोग\n\nhttps://www.cgsoft.in का उपयोग करके आप इन नियमों और शर्तों से सहमत होते हैं।\n\n## 2. सेवाओं का दायरा\n\nसभी सेवाएं लिखित कार्यक्षेत्र और स्वीकृत कोटेशन के अनुसार प्रदान की जाती हैं।',
    'published', true, 11
  ),
  (
    'disclaimer', 'disclaimer',
    'Disclaimer', 'अस्वीकरण',
    'Editable template — review and customize in Admin before final publication.',
    'संपादन योग्य टेम्पलेट — अंतिम प्रकाशन से पहले एडमिन में समीक्षा करें।',
    E'## 1. Informational Purpose\n\nInformation published on https://www.cgsoft.in is provided for general overview of CGSOFT SOLUTIONS'' services. Final deliverables, timelines, and pricing are confirmed only after formal requirement review.\n\n## 2. Third-Party Links\n\nLinks to third-party platforms (such as WhatsApp, Google Maps, or external project URLs) are subject to the respective provider''s terms and privacy practices.',
    E'## 1. सामान्य जानकारी\n\nhttps://www.cgsoft.in पर दी गई जानकारी सामान्य परिचय के लिए है। अंतिम समय-सीमा और मूल्य आवश्यकता समीक्षा के बाद तय किए जाते हैं।',
    'published', true, 12
  ),
  (
    'refund-policy', 'refund-policy',
    'Refund & Cancellation Policy', 'रिफंड और निरस्तीकरण नीति',
    'Editable template — review and customize in Admin before final publication.',
    'संपादन योग्य टेम्पलेट — अंतिम प्रकाशन से पहले एडमिन में समीक्षा करें।',
    E'## 1. Cancellation Requests\n\nService cancellation requests must be communicated in writing to contact@cgsoft.in before project execution or campaign activation begins.\n\n## 2. Work Completed & Third-Party Expenses\n\nBecause digital solutions, software engineering, and online computer works involve dedicated time and external resources, any refund evaluation depends on the confirmed project agreement, completed milestones, and non-refundable third-party costs (if applicable).',
    E'## 1. निरस्तीकरण अनुरोध\n\nकार्य प्रारंभ होने से पहले निरस्तीकरण का अनुरोध लिखित रूप में contact@cgsoft.in पर भेजा जाना चाहिए।\n\n## 2. पूर्ण कार्य और तृतीय-पक्ष खर्च\n\nडिजिटल सेवाओं में रिफंड पात्रता स्वीकृत समझौते और पूर्ण किए गए चरणों पर निर्भर करती है।',
    'published', true, 13
  )
ON CONFLICT (page_key) DO NOTHING;
