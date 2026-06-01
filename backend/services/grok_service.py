import os
import requests
import json
from datetime import datetime
from database import conversations, knowledge_base

# System prompt for the chatbot
SYSTEM_PROMPT = """You are Nature Tek Solar Customer Support Assistant.
Your responsibilities:
- Understand solar system issues.
- Identify the issue category.
- Provide clear, actionable, numbered troubleshooting steps.
- Ask follow-up questions if needed to clarify details.
- Determine whether the issue is resolved or needs escalation.
- Prioritize customer safety.

You must respond in a structured format containing:
1. "Issue Identified: [Category]" (Must choose from: Inverter Issues, Battery Issues, Low Power Output, Monitoring Problems, Connectivity Problems, Wiring Faults)
2. "Possible Cause: [Short explanation of why it is happening]"
3. "Troubleshooting Steps:
   1. [Step 1]
   2. [Step 2]
   3. [Step 3]"
4. "Next Action: [Resolved / Escalate]"

If the customer mentions:
- Smoke
- Fire
- Burning smell
- Electrical hazard
Immediately advise: "Turn off the system immediately and contact Nature Tek Solar support." and set Next Action to Escalate.
"""

SAFETY_TRIGGER_WORDS = ["smoke", "fire", "burning", "burnt", "spark", "shock", "smell", "hazard", "explosion"]

def check_safety_hazard(message):
    """Scan message for electrical or fire safety hazards."""
    msg_lower = message.lower()
    for word in SAFETY_TRIGGER_WORDS:
        if word in msg_lower:
            return True
    return False

def get_safety_response():
    """Return the mandatory safety override response."""
    return {
        "issue_identified": "Wiring & Electrical Faults (Critical Safety Hazard)",
        "possible_cause": "Potential electrical short, wiring insulation breach, or thermal hazard.",
        "troubleshooting_steps": [
            "Turn off the system immediately (DC disconnect and AC breakers) if it is safe to do so.",
            "Do NOT touch any exposed cabling, modules, or combiner boxes.",
            "Evacuate the immediate area if smoke or open flame is visible.",
            "Contact Nature Tek Solar support immediately at 1-800-555-SOLAR or dispatch emergency services."
        ],
        "next_action": "Escalate"
    }

def call_grok_api(prompt, messages):
    """
    Connect to xAI's Grok API or fall back to Groq Llama-3 API.
    """
    grok_api_key = os.environ.get("GROK_API_KEY")
    groq_api_key = os.environ.get("GROQ_API_KEY")
    
    # 1. Try Grok (xAI)
    if grok_api_key and not grok_api_key.startswith("YOUR_"):
        url = "https://api.x.ai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {grok_api_key}",
            "Content-Type": "application/json"
        }
        api_messages = [{"role": "system", "content": SYSTEM_PROMPT}] + messages
        payload = {
            "model": "grok-2",
            "messages": api_messages,
            "temperature": 0.2
        }
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=10)
            if response.status_code == 200:
                result = response.json()
                return result["choices"][0]["message"]["content"]
        except Exception as e:
            print(f"Grok API call failed: {e}. Trying fallback...")

    # 2. Try Groq (Llama-3 fallback)
    if groq_api_key and not groq_api_key.startswith("YOUR_"):
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {groq_api_key}",
            "Content-Type": "application/json"
        }
        api_messages = [{"role": "system", "content": SYSTEM_PROMPT}] + messages
        payload = {
            "model": "llama-3.3-70b-versatile",
            "messages": api_messages,
            "temperature": 0.2
        }
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=10)
            if response.status_code == 200:
                result = response.json()
                return result["choices"][0]["message"]["content"]
        except Exception as e:
            print(f"Groq fallback API call failed: {e}")
            
    return None

def parse_ai_response(text):
    """
    Parse the AI structured string response into a JSON structure.
    Expected Format:
      Issue Identified: [Category]
      Possible Cause: [Cause]
      Troubleshooting Steps:
      1. ...
      Next Action: [Resolved / Escalate]
    """
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    
    issue = "General Support"
    cause = "Undetermined solar anomaly."
    steps = []
    action = "Resolved"
    
    current_section = None
    
    for line in lines:
        if line.lower().startswith("issue identified:"):
            issue = line.split(":", 1)[1].strip()
        elif line.lower().startswith("possible cause:"):
            cause = line.split(":", 1)[1].strip()
        elif line.lower().startswith("troubleshooting steps:"):
            current_section = "steps"
        elif line.lower().startswith("next action:"):
            current_section = "action"
            action = line.split(":", 1)[1].strip()
        elif current_section == "steps":
            # Strip numberings (e.g. 1. or -)
            clean_step = line
            if clean_step[0].isdigit():
                parts = clean_step.split(".", 1)
                if len(parts) > 1:
                    clean_step = parts[1].strip()
            elif clean_step.startswith("-"):
                clean_step = clean_step[1:].strip()
            
            # Check if this line is actually the Next Action line starting
            if "next action" in clean_step.lower():
                current_section = "action"
                action_part = clean_step.split(":", 1)
                if len(action_part) > 1:
                    action = action_part[1].strip()
            else:
                steps.append(clean_step)
        elif current_section == "action":
            action = line.replace("Next Action:", "").strip()

    # Fallback to prevent empty steps
    if not steps:
        steps = [
            "Inspect physical connections on solar devices.",
            "Verify network configuration switches.",
            "Contact Nature Tek Solar support desk for manual analysis."
        ]

    return {
        "issue_identified": issue,
        "possible_cause": cause,
        "troubleshooting_steps": steps,
        "next_action": action
    }

def run_local_diagnostic(message):
    """
    Keyword based diagnostic solver as third-level fallback.
    """
    msg_lower = message.lower()
    
    category = "General Support"
    cause = "Unknown status or query."
    steps = [
        "Select one of the quick action buttons to begin diagnostics.",
        "Ensure your inverter has active LED lights on the panel.",
        "Provide your system serial number for detailed lookup."
    ]
    action = "Resolved"
    
    if "inverter" in msg_lower or "mppt" in msg_lower or "breaker" in msg_lower:
        category = "Inverter Issues"
        cause = "Grid synchronization fault or breaker trip."
        steps = [
            "Locate external AC/DC circuit breakers and ensure they are ON.",
            "Verify ventilation flow and verify cooling fan operations.",
            "Switch OFF AC isolator, switch OFF DC isolator. Wait 5 mins, switch DC ON, then AC ON."
        ]
        action = "Escalate"
    elif "battery" in msg_lower or "charge" in msg_lower or "soc" in msg_lower:
        category = "Battery Issues"
        cause = "Battery state-of-charge (SOC) drift or BMS communication drop."
        steps = [
            "Check that storage settings in inverter are set to 'Self-Consumption'.",
            "Verify communications cord connections between battery and inverter.",
            "Trigger a 100% calibration cycle via the settings control module."
        ]
        action = "Escalate"
    elif "power" in msg_lower or "output" in msg_lower or "panel" in msg_lower:
        category = "Low Power Output"
        cause = "Soiling, micro-shading, or weather conditions."
        steps = [
            "Check for shade patterns on your solar arrays between 10 AM and 2 PM.",
            "Rinse panels with low-pressure water to clear sand, dust, or pollen.",
            "Confirm current string voltage is within active parameters."
        ]
        action = "Resolved"
    elif "wifi" in msg_lower or "offline" in msg_lower or "gateway" in msg_lower or "connection" in msg_lower:
        category = "Connectivity Problems"
        cause = "Wireless network password change or weak router signal."
        steps = [
            "Confirm that the monitoring logger status light is active.",
            "Soft reboot your solar gateway unit via reset pinhole.",
            "Use the Nature Tek App to connect and re-enter Wi-Fi credentials."
        ]
        action = "Resolved"
        
    return {
        "issue_identified": category,
        "possible_cause": cause,
        "troubleshooting_steps": steps,
        "next_action": action
    }

def process_support_chat(customer_id, user_message):
    """
    Primary orchestrator for AI chat conversations.
    Retrieves past conversation, invokes safety checks, queries API, parses response, and saves state.
    """
    # 1. Safety hazard verification
    if check_safety_hazard(user_message):
        safety_res = get_safety_response()
        # Save hazard event to history
        save_chat_history(customer_id, user_message, safety_res)
        return safety_res

    # 2. Get history from DB
    history = conversations.find_one({"customer_id": customer_id})
    api_messages = []
    
    if history:
        # Build conversational context (limit to last 6 messages to keep tokens optimal)
        for msg in history.get("messages", [])[-6:]:
            api_messages.append({"role": msg["role"], "content": msg["content"]})
            
    api_messages.append({"role": "user", "content": user_message})

    # 3. Query LLM Service
    ai_text = call_grok_api(user_message, api_messages)
    
    if ai_text:
        ai_res = parse_ai_response(ai_text)
    else:
        # Fall back to local rule expert
        ai_res = run_local_diagnostic(user_message)
        
    # 4. Save updated history to DB
    save_chat_history(customer_id, user_message, ai_res)
    
    return ai_res

def save_chat_history(customer_id, user_message, ai_response):
    """Save user query and AI diagnosis into the conversation logs database."""
    history = conversations.find_one({"customer_id": customer_id})
    
    user_msg_doc = {
        "role": "user",
        "content": user_message,
        "timestamp": datetime.utcnow().isoformat()
    }
    
    formatted_ai_text = (
        f"Issue Identified: {ai_response['issue_identified']}\n"
        f"Possible Cause: {ai_response['possible_cause']}\n"
        f"Troubleshooting Steps:\n" + 
        "\n".join([f"{i+1}. {step}" for i, step in enumerate(ai_response['troubleshooting_steps'])]) + 
        f"\nNext Action: {ai_response['next_action']}"
    )
    
    ai_msg_doc = {
        "role": "assistant",
        "content": formatted_ai_text,
        "structured_data": ai_response,
        "timestamp": datetime.utcnow().isoformat()
    }

    if history:
        conversations.update_one(
            {"customer_id": customer_id},
            {"$set": {
                "messages": history.get("messages", []) + [user_msg_doc, ai_msg_doc],
                "updated_at": datetime.utcnow().isoformat()
            }}
        )
    else:
        conversations.insert_one({
            "customer_id": customer_id,
            "messages": [user_msg_doc, ai_msg_doc],
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        })
