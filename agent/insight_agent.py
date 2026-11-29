#!/usr/bin/env python3
"""
agent/insight_agent.py — Insight Agent for Group 1 (Role 2: KoKo)
Reads auto-checked store statistics, events, RS/PESTEL evidence, and theory cards,
invokes Gemini API to generate strategic insights comparing Q Burger and My Warm Day,
and enforces Python programmatic quality checks before outputting to data/staging/insights.json.
"""

import os
import sys
import json
import re
import urllib.request
import urllib.error
from datetime import date
import pandas as pd

# ---------------------------------------------------------------------------
# File Contracts & Configuration
# ---------------------------------------------------------------------------
EVENTS_PATH = "data/staging/events.json"
QB_STORES_PATH = "data/staging/stores_taipei_qburger.csv"
MWD_STORES_PATH = "data/staging/stores_taipei_mwd.csv"
NANMEN_PATH = "data/staging/nanmen_circle.csv"
THEORY_CARDS_PATH = "knowledge/theory_cards.md"
RS_EVIDENCE_PATH = "data/manual/rs_evidence.csv"
OUTPUT_INSIGHTS_PATH = "data/staging/insights.json"

# Gemini Flash models supported by current API
PRIMARY_MODEL = "gemini-3.8-flash"
FALLBACK_MODEL = "gemini-3.5-flash"

ALLOWED_LEVELS = {"可能回應", "時間接近", "證據不足"}


# ---------------------------------------------------------------------------
# Helper Functions: Data Ingestion & Input ID Assignment
# ---------------------------------------------------------------------------
def load_theory_cards(filepath):
    """Parses theory cards from knowledge/theory_cards.md and returns valid card_ids and text."""
    if not os.path.exists(filepath):
        print(f"[WARN] Theory cards file missing: {filepath}")
        return [], ""
    
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()
    
    # Extract card IDs matching "- card_id: XXX"
    card_ids = re.findall(r"-\s*card_id:\s*([\w\-]+)", content)
    return list(set(card_ids)), content


def prepare_insight_input():
    """
    Reads all staging data sources, filters for auto_checked rows,
    assigns structured input IDs, and builds the input payload for Gemini.
    """
    insight_input = {}
    valid_input_ids = set()

    # 1. Q Burger Store District Counts (S-QB-[district])
    if os.path.exists(QB_STORES_PATH):
        df_qb = pd.read_csv(QB_STORES_PATH)
        if "publish_state" in df_qb.columns:
            df_qb = df_qb[df_qb["publish_state"] == "auto_checked"]
        qb_counts = df_qb["district"].value_counts().to_dict() if "district" in df_qb.columns else {}
        for dist, cnt in qb_counts.items():
            if pd.isna(dist):
                continue
            input_id = f"S-QB-{dist}"
            insight_input[input_id] = f"Q Burger stores in {dist}: {cnt}"
            valid_input_ids.add(input_id)

    # 2. My Warm Day Store District Counts (S-MWD-[district])
    if os.path.exists(MWD_STORES_PATH):
        df_mwd = pd.read_csv(MWD_STORES_PATH)
        if "publish_state" in df_mwd.columns:
            df_mwd = df_mwd[df_mwd["publish_state"] == "auto_checked"]
        mwd_counts = df_mwd["district"].value_counts().to_dict() if "district" in df_mwd.columns else {}
        for dist, cnt in mwd_counts.items():
            if pd.isna(dist):
                continue
            input_id = f"S-MWD-{dist}"
            insight_input[input_id] = f"My Warm Day stores in {dist}: {cnt}"
            valid_input_ids.add(input_id)

    # 3. Nanmen Circle Category Counts (S-NM-[category])
    if os.path.exists(NANMEN_PATH):
        df_nm = pd.read_csv(NANMEN_PATH)
        if "publish_state" in df_nm.columns:
            df_nm = df_nm[df_nm["publish_state"] == "auto_checked"]
        nm_counts = df_nm["category"].value_counts().to_dict() if "category" in df_nm.columns else {}
        for cat, cnt in nm_counts.items():
            if pd.isna(cat):
                continue
            input_id = f"S-NM-{cat}"
            insight_input[input_id] = f"Nanmen 500m circle shops [{cat}]: {cnt}"
            valid_input_ids.add(input_id)

    # 4. Strategic Events (event_id from events.json)
    if os.path.exists(EVENTS_PATH):
        try:
            with open(EVENTS_PATH, "r", encoding="utf-8") as f:
                events_data = json.load(f)
                events_list = events_data.get("events", [])
                for ev in events_list:
                    if ev.get("publish_state") == "auto_checked":
                        e_id = ev.get("event_id")
                        if e_id:
                            insight_input[e_id] = {
                                "brand": ev.get("brand"),
                                "summary": ev.get("summary"),
                                "quote": ev.get("original_quote"),
                                "topic_tags": ev.get("topic_tags")
                            }
                            valid_input_ids.add(e_id)
        except Exception as e:
            print(f"[WARN] Could not parse events.json: {e}")

    # 5. RS Evidence (data/manual/rs_evidence.csv)
    if os.path.exists(RS_EVIDENCE_PATH):
        try:
            df_rs = pd.read_csv(RS_EVIDENCE_PATH)
            for _, row in df_rs.iterrows():
                e_id = row.get("evidence_id")
                if e_id and not pd.isna(e_id):
                    insight_input[e_id] = {
                        "brand": row.get("brand"),
                        "dimension": row.get("dimension"),
                        "finding": row.get("finding"),
                        "quote": row.get("original_quote")
                    }
                    valid_input_ids.add(e_id)
        except Exception as e:
            print(f"[WARN] Could not parse rs_evidence.csv: {e}")

    return insight_input, valid_input_ids


# ---------------------------------------------------------------------------
# Gemini API Call via REST Endpoint
# ---------------------------------------------------------------------------
import time

def execute_gemini_request(model_name, api_key, cards_text, insight_input, max_retries=3):
    """Executes Gemini API request with automatic 503 retry loop and extended 60s timeout."""
    prompt = f"""你是策略分析助理。只能使用下面提供的「理論卡」和「資料」，不可以使用其他知識。

任務：依照每張理論卡的「分析步驟」和「判斷規則」，比較 Q Burger 和麥味登，寫出洞察。

每則洞察必須：
- 只引用一張卡的 card_id
- 用 evidence_ids 列出支持的資料 ID，用 counter_evidence_ids 列出反證的 ID（沒有就給空陣列）
- level 只能選：可能回應、時間接近、證據不足。依卡片的判斷規則決定，不確定就選「證據不足」
- missing_evidence：還缺什麼資料才能下更強的結論
- limitations：這個判斷的限制
- 不可以寫出資料裡沒有的數字、日期或事件
- 只回傳 ID，不要回傳網址

輸出格式（只回傳 JSON）：
{{"insights":[{{"insight_id":"I-01","card_id":"","claim":"","level":"",
"evidence_ids":[],"counter_evidence_ids":[],"missing_evidence":"","limitations":""}}]}}

理論卡：
{cards_text}

資料：
{json.dumps(insight_input, ensure_ascii=False, indent=2)}
"""

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"
    headers = {"Content-Type": "application/json"}
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "temperature": 0.2
        }
    }

    for attempt in range(1, max_retries + 1):
        try:
            req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers=headers)
            with urllib.request.urlopen(req, timeout=60) as resp:
                res_data = json.loads(resp.read().decode("utf-8"))
                # Safely extract text from candidates[0] and parts[0] lists
                text_content = res_data["candidates"][0]["content"]["parts"][0]["text"].strip()
                text_content = re.sub(r"^```json\s*", "", text_content)
                text_content = re.sub(r"\s*```$", "", text_content)
                return json.loads(text_content)
        except urllib.error.HTTPError as e:
            error_body = e.read().decode("utf-8")
            if e.code == 503 and attempt < max_retries:
                print(f"[WARN] 503 High Demand for {model_name} (Attempt {attempt}/{max_retries}). Retrying in 5s...")
                time.sleep(5)
                continue
            print(f"[ERROR] Gemini API HTTP Error {e.code} for model {model_name}: {error_body}")
            return None
        except Exception as e:
            print(f"[ERROR] Request failed for model {model_name}: {e}")
            return None

    return None

def call_gemini_api(cards_text, insight_input):
    """Wrapper to handle API key retrieval and model fallbacks."""
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        print("[ERROR] GEMINI_API_KEY environment variable is missing or empty!")
        sys.exit(1)

    # Attempt 1: Primary Model (gemini-3.8-flash)
    print(f"[INFO] Invoking Gemini API using model: {PRIMARY_MODEL}...")
    res = execute_gemini_request(PRIMARY_MODEL, api_key, cards_text, insight_input)
    if res:
        return res

    # Attempt 2: Fallback Model (gemini-3.5-flash)
    print(f"[WARN] Retrying with fallback model: {FALLBACK_MODEL}...")
    res = execute_gemini_request(FALLBACK_MODEL, api_key, cards_text, insight_input)
    return res


# ---------------------------------------------------------------------------
# Python Programmatic Validation Checks
# ---------------------------------------------------------------------------
def validate_insights(insights_raw, valid_card_ids, valid_input_ids):
    """
    Validates Gemini output against 5 strict quality rules:
    a. card_id exists in theory_cards.md
    b. evidence_ids and counter_evidence_ids exist in input IDs
    c. level is in {'可能回應', '時間接近', '證據不足'}
    d. if len(evidence_ids) < 2 -> force level = '證據不足'
    e. missing_evidence and limitations are not empty
    """
    processed_insights = []
    
    if not isinstance(insights_raw, dict) or "insights" not in insights_raw:
        print("[ERROR] Gemini response does not contain 'insights' root array.")
        return []

    for idx, item in enumerate(insights_raw.get("insights", []), start=1):
        failed_checks = []
        
        insight_id = item.get("insight_id", f"I-{idx:02d}")
        card_id = item.get("card_id", "")
        level = item.get("level", "")
        evidence_ids = item.get("evidence_ids", [])
        counter_ids = item.get("counter_evidence_ids", [])
        missing_ev = item.get("missing_evidence", "")
        limitations = item.get("limitations", "")

        # Check a: card_id exists
        if card_id not in valid_card_ids:
            failed_checks.append(f"invalid_card_id ({card_id})")

        # Check b: evidence_ids and counter_evidence_ids exist
        invalid_ev = [e for e in evidence_ids if e not in valid_input_ids]
        if invalid_ev:
            failed_checks.append(f"invalid_evidence_ids ({invalid_ev})")
            
        invalid_counter = [c for c in counter_ids if c not in valid_input_ids]
        if invalid_counter:
            failed_checks.append(f"invalid_counter_evidence_ids ({invalid_counter})")

        # Check c: level enum validity
        if level not in ALLOWED_LEVELS:
            failed_checks.append(f"invalid_level ({level})")

        # Check d: Evidence Quantity Rule (< 2 distinct valid evidence IDs forces '證據不足')
        valid_ev_count = len([e for e in evidence_ids if e in valid_input_ids])
        if valid_ev_count < 2 and level != "證據不足":
            level = "證據不足"
            failed_checks.append("forced_level_to_證據不足_due_to_less_than_2_evidences")

        # Check e: Non-empty fields
        if not missing_ev or str(missing_ev).strip() == "":
            failed_checks.append("empty_missing_evidence")
        if not limitations or str(limitations).strip() == "":
            failed_checks.append("empty_limitations")

        # Set publish_state and check_result
        if not failed_checks:
            publish_state = "auto_checked"
            check_result = "pass"
        else:
            publish_state = "pending"
            check_result = "failed: " + "; ".join(failed_checks)

        processed_insights.append({
            "insight_id": insight_id,
            "card_id": card_id,
            "claim": item.get("claim", ""),
            "level": level,
            "evidence_ids": evidence_ids,
            "counter_evidence_ids": counter_ids,
            "missing_evidence": missing_ev,
            "limitations": limitations,
            "check_result": check_result,
            "publish_state": publish_state
        })

    return processed_insights


# ---------------------------------------------------------------------------
# Main Execution Flow
# ---------------------------------------------------------------------------
def main():
    print("=== Insight Agent (Role 2) Execution Started ===")

    # Check for SKIP_GEMINI flag
    if os.getenv("SKIP_GEMINI") == "1":
        print("[INFO] SKIP_GEMINI=1 is set. Retaining existing insights.json and exiting gracefully.")
        sys.exit(0)

    # 1. Load Theory Cards
    valid_card_ids, cards_text = load_theory_cards(THEORY_CARDS_PATH)
    print(f"[INFO] Loaded {len(valid_card_ids)} card IDs from {THEORY_CARDS_PATH}: {valid_card_ids}")

    # 2. Prepare Input Data & Citable IDs
    insight_input, valid_input_ids = prepare_insight_input()
    print(f"[INFO] Prepared {len(valid_input_ids)} valid citable input IDs.")

    # 3. Call Gemini API
    raw_insights = call_gemini_api(cards_text, insight_input)
    if not raw_insights:
        print("[ERROR] Gemini API failed after retries. Preserving existing insights.json if present.")
        sys.exit(1)

    # 4. Programmatic Validation
    validated_insights = validate_insights(raw_insights, valid_card_ids, valid_input_ids)
    
    auto_passed_count = sum(1 for i in validated_insights if i["publish_state"] == "auto_checked")
    pending_count = len(validated_insights) - auto_passed_count
    print(f"[INFO] Validation completed: {auto_passed_count} auto_checked, {pending_count} pending.")

    # 5. Export JSON Output
    output_payload = {
        "run_id": f"INSIGHT-{date.today().strftime('%Y%m%d')}",
        "run_date": date.today().isoformat(),
        "model": PRIMARY_MODEL,
        "insights": validated_insights
    }

    os.makedirs(os.path.dirname(OUTPUT_INSIGHTS_PATH), exist_ok=True)
    with open(OUTPUT_INSIGHTS_PATH, "w", encoding="utf-8") as f:
        json.dump(output_payload, f, ensure_ascii=False, indent=2)

    print(f"[SUCCESS] Wrote {len(validated_insights)} insights to {OUTPUT_INSIGHTS_PATH}")


if __name__ == "__main__":
    main()
