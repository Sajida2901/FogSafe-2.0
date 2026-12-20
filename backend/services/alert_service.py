"""Localized alert and practical recommendation generator for FogSafe 2.0."""

ALERT_COPY = {
    "en": {
        "HIGH": {
            "title": "High Visibility Concern",
            "short_explanation": "Conditions in the available data indicate a potentially significant visibility concern. Consider delaying travel and checking official advisories before proceeding.",
            "recommendations": [
                "Consider postponing non-essential travel until visibility improves.",
                "Check official weather and highway traffic advisories before departing.",
                "If travel is unavoidable, reduce speed smoothly and use low-beam headlights or fog lamps.",
                "Increase following distance and avoid overtaking or sudden braking.",
                "Never rely on this app instead of your direct view of the road.",
            ],
        },
        "MODERATE": {
            "title": "Moderate Visibility Caution",
            "short_explanation": "Some indicators suggest reduced visibility may be possible. Travel cautiously and check current road and weather updates.",
            "recommendations": [
                "Check live local weather and road advisories before setting out.",
                "Watch for sudden fog patches near rivers, valleys, bridges, and open fields.",
                "Use low-beam headlights rather than high beams if mist appears.",
                "Leave extra stopping distance and keep windows defogged.",
            ],
        },
        "LOW": {
            "title": "Low Fog Indicators",
            "short_explanation": "No strong fog indicators were found in the available sampled data. Continue monitoring conditions and remain alert.",
            "recommendations": [
                "Continue monitoring road conditions as weather can shift quickly.",
                "Local fog patches may exist between sampled checkpoints.",
                "Check official weather updates before long or early-morning journeys.",
            ],
        },
        "UNAVAILABLE": {
            "title": "Data Unavailable — Cannot Assess",
            "short_explanation": "Weather data could not be retrieved for this route. Missing data is never treated as low risk.",
            "recommendations": [
                "Verify your internet connection and retry the route check.",
                "Consult official weather forecasts and local road authorities before travelling.",
            ],
        },
    },
    "te": {
        "HIGH": {
            "title": "అధిక పొగమంచు హెచ్చరిక",
            "short_explanation": "లభ్యమైన డేటా ప్రకారం దృశ్యమానత తీవ్రంగా తగ్గే అవకాశం ఉంది. ప్రయాణాన్ని వాయిదా వేసి అధికారిక సూచనలను తనిఖీ చేయండి.",
            "recommendations": [
                "అత్యవసరం కాని ప్రయాణాన్ని దృశ్యమానత మెరుగుపడే వరకు వాయిదా వేయండి.",
                "బయలుదేరే ముందు అధికారిక వాతావరణ మరియు రహదారి సూచనలను పరిశీలించండి.",
                "ప్రయాణం తప్పనిసరి అయితే వేగం తగ్గించి లో-బీమ్ హెడ్‌లైట్లు లేదా ఫాగ్ ల్యాంప్స్ వాడండి.",
                "ముందు వాహనం నుండి ఎక్కువ దూరం పాటించండి, ఓవర్‌టేక్ చేయవద్దు.",
            ],
        },
        "MODERATE": {
            "title": "మధ్యస్థ దృశ్యమానత జాగ్రత్త",
            "short_explanation": "కొన్ని సూచికల ప్రకారం దృశ్యమానత తగ్గే అవకాశం ఉంది. జాగ్రత్తగా ప్రయాణించి తాజా వాతావరణ సమాచారం చూడండి.",
            "recommendations": [
                "ప్రయాణానికి ముందు తాజా స్థానిక వాతావరణ అప్‌డేట్‌లను తనిఖీ చేయండి.",
                "నదులు, లోయలు, వంతెనల వద్ద అకస్మాత్తుగా పొగమంచు రావచ్చు.",
                "మంచు కనిపిస్తే హై-బీమ్ కాకుండా లో-బీమ్ లైట్లను వాడండి.",
                "అదనపు బ్రేకింగ్ దూరాన్ని పాటించండి.",
            ],
        },
        "LOW": {
            "title": "తక్కువ పొగమంచు సూచనలు",
            "short_explanation": "లభ్యమైన నమూనా డేటాలో బలమైన పొగమంచు సూచనలు కనిపించలేదు. పరిస్థితులను గమనిస్తూ అప్రమత్తంగా ఉండండి.",
            "recommendations": [
                "వాతావరణం త్వరగా మారవచ్చు కాబట్టి అప్రమత్తంగా ఉండండి.",
                "నమూనా చెక్‌పాయింట్ల మధ్య స్థానిక పొగమంచు ఉండవచ్చు.",
                "దూర ప్రయాణాలకు ముందు అధికారిక వాతావరణ సమాచారాన్ని చూడండి.",
            ],
        },
        "UNAVAILABLE": {
            "title": "డేటా అందుబాటులో లేదు",
            "short_explanation": "ఈ మార్గానికి వాతావరణ డేటా లభించలేదు. డేటా లేని స్థితిని ఎప్పుడూ తక్కువ ప్రమాదంగా పరిగణించము.",
            "recommendations": [
                "మీ ఇంటర్నెట్ కనెక్షన్‌ను తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.",
                "ప్రయాణానికి ముందు అధికారిక వాతావరణ మరియు రహదారి సూచనలను చూడండి.",
            ],
        },
    },
    "hi": {
        "HIGH": {
            "title": "उच्च कोहरा एवं कम दृश्यता चिंता",
            "short_explanation": "उपलब्ध डेटा के अनुसार दृश्यता में गंभीर कमी की संभावना है। यात्रा टालने और आधिकारिक सलाह जांचने पर विचार करें।",
            "recommendations": [
                "दृश्यता सुधरने तक गैर-जरूरी यात्रा टालने पर विचार करें।",
                "निकलने से पहले आधिकारिक मौसम और सड़क सलाह की जांच करें।",
                "यदि यात्रा आवश्यक है, तो गति कम रखें और लो-बीम या फॉग लैंप का उपयोग करें।",
                "अन्य वाहनों से अतिरिक्त दूरी बनाए रखें और ओवरटेक करने से बचें।",
            ],
        },
        "MODERATE": {
            "title": "मध्यम दृश्यता सावधानी",
            "short_explanation": "कुछ संकेत बताते हैं कि दृश्यता कम हो सकती है। सावधानी से यात्रा करें और ताजा मौसम अपडेट देखते रहें।",
            "recommendations": [
                "प्रस्थान से पहले स्थानीय मौसम और सड़क स्थिति की जांच करें।",
                "नदियों, घाटियों, पुलों और खुले क्षेत्रों के पास कोहरे के प्रति सतर्क रहें।",
                "धुंध दिखने पर हाई-बीम के बजाय लो-बीम हेडलाइट का प्रयोग करें।",
                "रुकने के लिए अतिरिक्त दूरी रखें।",
            ],
        },
        "LOW": {
            "title": "कम कोहरा संकेत",
            "short_explanation": "उपलब्ध नमूना डेटा में कोहरे के मजबूत संकेत नहीं मिले हैं। फिर भी मौसम पर नजर रखें और सतर्क रहें।",
            "recommendations": [
                "मौसम तेजी से बदल सकता है, इसलिए सड़क की स्थिति पर नजर रखें।",
                "नमूना चेकपॉइंट के बीच स्थानीय कोहरा हो सकता है।",
                "लंबी या सुबह की यात्रा से पहले आधिकारिक अपडेट जरूर देखें।",
            ],
        },
        "UNAVAILABLE": {
            "title": "डेटा उपलब्ध नहीं है",
            "short_explanation": "इस मार्ग के लिए मौसम डेटा प्राप्त नहीं हो सका। अधूरे डेटा को सुरक्षित या कम जोखिम नहीं माना जाता।",
            "recommendations": [
                "इंटरनेट कनेक्शन जांचें और मार्ग जांच पुनः प्रयास करें।",
                "यात्रा से पहले आधिकारिक मौसम और सड़क विभाग की सूचना देखें।",
            ],
        },
    },
}


def build_alert_payload(risk_level, risk_score, reasons, language="en"):
    """Build structured alert object in the requested language."""
    lang_pack = ALERT_COPY.get(language, ALERT_COPY["en"])
    level_key = risk_level if risk_level in lang_pack else "UNAVAILABLE"
    copy = lang_pack[level_key]
    return {
        "level": level_key,
        "score": risk_score,
        "title": copy["title"],
        "short_explanation": copy["short_explanation"],
        "reasons": reasons,
        "recommendations": copy["recommendations"],
    }
