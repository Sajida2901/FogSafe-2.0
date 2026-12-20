"""Rule-based Fogi voice assistant backend endpoint (extensible for future AI)."""

from flask import Blueprint, jsonify, request
from utils.validators import validate_language

assistant_bp = Blueprint("assistant_api", __name__, url_prefix="/api/assistant")

RESPONSES = {
    "en": {
        "help": "I am Fogi, your rule-based FogSafe assistant. You can ask me to plan a journey, explain your route conditions, read your alert aloud, switch language between English, Telugu, and Hindi, or open vehicle display mode.",
        "plan": "Opening the route planner. Enter your starting location and destination, then select Find Route to check checkpoints and weather.",
        "explain": "I check weather conditions such as visibility, humidity, dew point spread, and weather codes at sampled points along your route. Remember that local fog patches may exist between checkpoints.",
        "read_alert": "Reading your latest route assessment aloud. Always check official road and weather advisories before driving.",
        "language": "You can switch between English, Telugu, and Hindi anytime using the language selector in the navigation bar.",
        "vehicle": "Opening vehicle display mode with larger text and simplified controls for cars, buses, and trucks.",
        "stop": "Stopped speaking. Let me know whenever you need help.",
        "fallback": "I am a rule-based assistant for FogSafe 2.0. Try saying: Help me, Plan my journey, Explain the route, Read my alert, Change language, Open vehicle mode, or Stop speaking.",
    },
    "te": {
        "help": "నేను ఫోగీ, మీ FogSafe సహాయకుడిని. ప్రయాణం ప్లాన్ చేయడం, మార్గ పరిస్థితులను వివరించడం, హెచ్చరికను చదవడం, భాష మార్చడం లేదా వాహన మోడ్ తెరవడం వంటి ఆదేశాలు చెప్పవచ్చు.",
        "plan": "రూట్ ప్లానర్‌ను తెరుస్తున్నాను. మీ ప్రారంభ స్థలం మరియు గమ్యం నమోదు చేసి, Find Route నొక్కండి.",
        "explain": "నేను మార్గంలోని చెక్‌పాయింట్ల వద్ద దృశ్యమానత, తేమ, డ్యూ పాయింట్ మరియు వాతావరణ కోడ్‌లను పరిశీలిస్తాను.",
        "read_alert": "మీ తాజా మార్గ హెచ్చరికను చదువుతున్నాను. ప్రయాణానికి ముందు అధికారిక వాతావరణ సూచనలను చూడండి.",
        "language": "మీరు పైనున్న భాషా ఎంపికతో ఇంగ్లీష్, తెలుగు లేదా హిందీ ఎప్పుడైనా మార్చుకోవచ్చు.",
        "vehicle": "కారు, బస్సు మరియు ట్రక్కుల కోసం పెద్ద బటన్లతో వాహన డిస్‌ప్లే మోడ్ తెరుస్తున్నాను.",
        "stop": "మాట్లాడటం ఆపాను. అవసరమైనప్పుడు నన్ను మళ్లీ పిలవండి.",
        "fallback": "నేను నియమాల ఆధారిత FogSafe సహాయకుడిని. సహాయం, ప్రయాణం ప్లాన్, మార్గం వివరించు, హెచ్చరిక చదువు, భాష మార్చు లేదా వాహన మోడ్ అని చెప్పండి.",
    },
    "hi": {
        "help": "मैं फोगी हूं, आपका FogSafe सहायक। आप मुझसे यात्रा की योजना बनाने, मार्ग की स्थिति समझाने, अलर्ट पढ़कर सुनाने, भाषा बदलने या वाहन डिस्प्ले मोड खोलने के लिए कह सकते हैं।",
        "plan": "रूट प्लानर खोल रहा हूं। अपना शुरुआती स्थान और गंतव्य दर्ज करें, फिर Find Route दबाएं।",
        "explain": "मैं मार्ग के नमूना चेकपॉइंट पर दृश्यता, नमी, ड्यू पॉइंट और मौसम कोड की जांच करता हूं। चेकपॉइंट के बीच स्थानीय कोहरा हो सकता है।",
        "read_alert": "आपका ताजा मार्ग अलर्ट पढ़कर सुना रहा हूं। यात्रा से पहले आधिकारिक मौसम सलाह जरूर देखें।",
        "language": "आप नेविगेशन बार के भाषा चयनकर्ता से कभी भी अंग्रेजी, तेलुगु या हिंदी चुन सकते हैं।",
        "vehicle": "कार, बस और ट्रक के लिए बड़े अक्षरों और सरल बटन वाला वाहन डिस्प्ले मोड खोल रहा हूं।",
        "stop": "बोलना बंद कर दिया गया है। सहायता चाहिए तो फिर बताएं।",
        "fallback": "मैं FogSafe 2.0 का नियम-आधारित सहायक हूं। आप कह सकते हैं: मेरी मदद करो, यात्रा प्लान करो, मार्ग समझाओ, अलर्ट पढ़ो, भाषा बदलो, वाहन मोड खोलो या चुप हो जाओ।",
    },
}


def detect_intent(message):
    """Lightweight multilingual keyword intent classifier."""
    text = (message or "").lower().strip()
    if any(k in text for k in ["stop", "quiet", "silence", "mute", "ఆపు", "रुको", "चुप", "बंद"]):
        return "stop"
    if any(k in text for k in ["vehicle", "car", "bus", "truck", "lorry", "వాహన", "కారు", "बस", "ट्रक", "वाहन"]):
        return "vehicle"
    if any(k in text for k in ["language", "telugu", "hindi", "english", "భాష", "తెలుగు", "हिन्दी", "हिंदी", "भाषा"]):
        return "language"
    if any(k in text for k in ["read", "alert", "listen", "speak assessment", "హెచ్చరిక", "చదువు", "अलर्ट", "पढ़ो", "सुनाओ"]):
        return "read_alert"
    if any(k in text for k in ["explain", "why", "visibility", "fog", "వివరించు", "పొగమంచు", "समझाओ", "कोहरा", "दृश्यता"]):
        return "explain"
    if any(k in text for k in ["plan", "route", "journey", "navigate", "trip", "మార్గం", "ప్రయాణం", "यात्रा", "रूट"]):
        return "plan"
    if any(k in text for k in ["help", "how", "guide", "tutorial", "సహాయం", "మదతు", "मदद", "सहायता"]):
        return "help"
    return "fallback"


@assistant_bp.route("/respond", methods=["POST"])
def assistant_respond():
    """Return a rule-based intent and localized reply from Fogi."""
    data = request.get_json(silent=True) or {}
    message = str(data.get("message") or "").strip()[:300]
    if not message:
        return jsonify({"error": "Please provide a message or voice command."}), 400

    language = validate_language(data.get("language"))
    context = data.get("context") if isinstance(data.get("context"), dict) else {}
    intent = detect_intent(message)
    lang_pack = RESPONSES.get(language, RESPONSES["en"])
    reply = lang_pack[intent]

    action_map = {
        "help": "START_TOUR",
        "plan": "NAVIGATE_PLANNER",
        "explain": "EXPLAIN_ROUTE",
        "read_alert": "READ_ALERT",
        "language": "OPEN_LANGUAGE",
        "vehicle": "NAVIGATE_VEHICLE",
        "stop": "STOP_SPEAKING",
        "fallback": None,
    }

    if intent == "explain" and context.get("risk_level"):
        level = context.get("risk_level")
        reply = f"{reply} Current route assessment: {level}."

    return (
        jsonify(
            {
                "intent": intent,
                "action": action_map[intent],
                "reply": reply,
                "language": language,
                "architecture": "rule-based (AI-ready)",
            }
        ),
        200,
    )
