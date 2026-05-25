import urllib.request
import json
import os
import re

# Project configuration
PROJECT_ID = '7998636131336370524'
API_KEY = 'REMOVED_FOR_SECURITY'
STITCH_URL = 'https://stitch.googleapis.com/mcp'

SCREENS = [
    {
        'name': 'Hero',
        'id': 'c94a3530ca654fb089e8bdce3de61e21'
    },
    {
        'name': 'Portfolio',
        'id': 'f9d967a1f4154be183e8322557f29020'
    },
    {
        'name': 'Services',
        'id': '7605b9b16b3c437da2a8a869077215a1'
    },
    {
        'name': 'Why',
        'id': '28fd7be4825443488e59be74dc24c7b8'
    },
    {
        'name': 'Footer',
        'id': '3339b9183f1b4d308d60d9e6d72b48f8'
    }
]

# Ensure assets directory exists
os.makedirs('assets', exist_ok=True)

def slugify(text):
    text = text.lower()
    text = re.sub(r'[^a-z0-9]+', '_', text)
    return text.strip('_')

def fetch_screen(screen_id, screen_name):
    print(f"\nFetching screen: {screen_name} (ID: {screen_id})...")
    payload = {
        'jsonrpc': '2.0',
        'id': 1,
        'method': 'tools/call',
        'params': {
            'name': 'get_screen',
            'arguments': {
                'projectId': PROJECT_ID,
                'screenId': screen_id
            }
        }
    }
    
    req = urllib.request.Request(
        STITCH_URL,
        headers={
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': API_KEY
        },
        data=json.dumps(payload).encode()
    )
    
    try:
        with urllib.request.urlopen(req) as res:
            res_data = json.loads(res.read().decode())
            if 'error' in res_data:
                print(f"Error from server: {res_data['error']}")
                return
            
            item_text = res_data['result']['content'][0]['text']
            screen_obj = json.loads(item_text)
            
            title = screen_obj.get('title', screen_name)
            slug = slugify(title)
            
            # 1. Download HTML Code
            html_code = screen_obj.get('htmlCode')
            if html_code and html_code.get('downloadUrl'):
                download_url = html_code.get('downloadUrl')
                print(f"Downloading code from: {download_url[:100]}...")
                
                # Fetch the code content
                code_req = urllib.request.Request(download_url)
                with urllib.request.urlopen(code_req) as code_res:
                    code_content = code_res.read().decode('utf-8')
                    
                code_path = f"assets/{slug}.html"
                with open(code_path, 'w', encoding='utf-8') as f:
                    f.write(code_content)
                print(f"Saved code to {code_path} (length: {len(code_content)} chars)")
            else:
                print("No code available for this screen.")
                
            # 2. Download Screenshot
            screenshot = screen_obj.get('screenshot')
            if screenshot and screenshot.get('downloadUrl'):
                download_url = screenshot.get('downloadUrl')
                print(f"Downloading screenshot from: {download_url[:100]}...")
                
                image_req = urllib.request.Request(download_url)
                with urllib.request.urlopen(image_req) as image_res:
                    image_content = image_res.read()
                    
                image_path = f"assets/{slug}.png"
                with open(image_path, 'wb') as f:
                    f.write(image_content)
                print(f"Saved screenshot to {image_path} (size: {len(image_content)} bytes)")
            else:
                print("No screenshot available for this screen.")
                
    except Exception as e:
        print(f"Failed to fetch screen {screen_name}: {e}")

if __name__ == '__main__':
    for screen in SCREENS:
        fetch_screen(screen['id'], screen['name'])
    print("\nAll screen details downloaded successfully.")
