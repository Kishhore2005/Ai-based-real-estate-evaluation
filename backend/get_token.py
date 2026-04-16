import os
import requests
from dotenv import load_dotenv
load_dotenv()

TENANT_ID = os.getenv("TENANT_ID")
CLIENT_ID = os.getenv("CLIENT_ID")
CLIENT_SECRET = os.getenv("CLIENT_SECRET")

AUTHORITY_URL = f"https://login.microsoftonline.com/{TENANT_ID}/oauth2/v2.0/token"
RESOURCE = "https://analysis.windows.net/powerbi/api"
SCOPE = f"{RESOURCE}/.default"

def get_access_token():
    data = {
        'grant_type': 'client_credentials',
        'client_id': CLIENT_ID,
        'client_secret': CLIENT_SECRET,
        'scope': SCOPE
    }

    response = requests.post(AUTHORITY_URL, data=data)

    if response.status_code == 200:
        access_token = response.json().get('access_token')
        print("\n✅ Access Token generated successfully!\n")
        print(access_token)
        return access_token
    else:
        print("\n❌ Failed to get access token!")
        print("Status Code:", response.status_code)
        print("Response:", response.text)
        return None

if __name__ == "__main__":
    get_access_token()
