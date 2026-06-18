import urllib.request
import json
import ssl

KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xbnlraGh1Ynd5dmNrZXRkaGlmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MTc2MDkyOCwiZXhwIjoyMDk3MzM2OTI4fQ.oEEz0IUTSphwOs6r63OrMc0lTrMf_yJGal9Hk2A1Ysc"
BASE = "https://nqnykhhubwyvcketdhif.supabase.co/rest/v1"

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

def post(table, data):
    url = f"{BASE}/{table}"
    req = urllib.request.Request(url, data=json.dumps(data).encode(), method='POST')
    req.add_header('apikey', KEY)
    req.add_header('Authorization', f"Bearer {KEY}")
    req.add_header('Content-Type', 'application/json')
    req.add_header('Prefer', 'return=representation')
    try:
        with urllib.request.urlopen(req, context=ctx) as r:
            return json.loads(r.read())
    except Exception as e:
        return str(e)

signals = [
    {"ticker":"NVDA","signal_type":"buy","conviction":4,"thesis":"Dominancia en AI compute. CUDA moat estructurado. Capex hyperscalers fuerte.","expires_at":"2026-06-19T12:00:00Z"},
    {"ticker":"MU","signal_type":"watch","conviction":3,"thesis":"HBM demand alto pero memory cycle volatile. Entrada atractiva en dips.","expires_at":"2026-06-19T12:00:00Z"},
    {"ticker":"MELI","signal_type":"hold","conviction":3,"thesis":"Mexico expansion prometedora, Brazil macro riesgo. Valuation premium.","expires_at":"2026-06-19T12:00:00Z"},
    {"ticker":"SPY","signal_type":"buy","conviction":4,"thesis":"ETF mercado amplio. Participacion en tendencia macro.","expires_at":"2026-06-19T12:00:00Z"},
    {"ticker":"GOOGL","signal_type":"hold","conviction":3,"thesis":"AI competition con OpenAI/Microsoft. Search moat sigue pero monetizacion IA tarda.","expires_at":"2026-06-19T12:00:00Z"},
    {"ticker":"MSFT","signal_type":"buy","conviction":4,"thesis":"Azure growth sostenido. Copilot integration en todo el stack. Cloud leader.","expires_at":"2026-06-19T12:00:00Z"},
]

for s in signals:
    r = post('signals', s)
    print(f"{s['ticker']}: {r.get('ticker', r)[:60]}")