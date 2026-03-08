# API Integration Patterns

This reference covers common patterns for integrating with APIs in skills.

## REST API Calls

### Basic GET Request
```python
import requests

def fetch_data(endpoint, api_key):
    response = requests.get(
        f"https://api.example.com/{endpoint}",
        headers={"Authorization": f"Bearer {api_key}"}
    )
    response.raise_for_status()
    return response.json()
```

### POST with JSON Body
```python
def create_item(endpoint, api_key, data):
    response = requests.post(
        f"https://api.example.com/{endpoint}",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        },
        json=data
    )
    response.raise_for_status()
    return response.json()
```

## Rate Limiting Handling

### Exponential Backoff
```python
import time

def retry_with_backoff(func, max_retries=3):
    for attempt in range(max_retries):
        try:
            return func()
        except requests.exceptions.HTTPError as e:
            if e.response.status_code == 429:
                wait_time = 2 ** attempt
                print(f"Rate limited. Waiting {wait_time}s...")
                time.sleep(wait_time)
            else:
                raise
    raise Exception("Max retries exceeded")
```

### Check Rate Limit Headers
```python
def check_rate_limit(response):
    remaining = response.headers.get('X-RateLimit-Remaining')
    reset_time = response.headers.get('X-RateLimit-Reset')
    
    if remaining and int(remaining) < 5:
        print(f"Warning: Only {remaining} requests remaining")
    
    return {
        'remaining': remaining,
        'reset': reset_time
    }
```

## Pagination

### Offset-Based Pagination
```python
def fetch_all_pages(endpoint, api_key, limit=100):
    all_results = []
    offset = 0
    
    while True:
        response = requests.get(
            f"https://api.example.com/{endpoint}",
            params={"limit": limit, "offset": offset},
            headers={"Authorization": f"Bearer {api_key}"}
        )
        data = response.json()
        
        all_results.extend(data.get('results', []))
        
        if len(data.get('results', [])) < limit:
            break
            
        offset += limit
    
    return all_results
```

### Cursor-Based Pagination
```python
def fetch_with_cursor(endpoint, api_key):
    results = []
    cursor = None
    
    while True:
        params = {"limit": 100}
        if cursor:
            params["cursor"] = cursor
            
        response = requests.get(
            f"https://api.example.com/{endpoint}",
            params=params,
            headers={"Authorization": f"Bearer {api_key}"}
        )
        data = response.json()
        
        results.extend(data.get('items', []))
        cursor = data.get('next_cursor')
        
        if not cursor:
            break
    
    return results
```

## Authentication

### Bearer Token
```python
headers = {"Authorization": f"Bearer {api_key}"}
```

### API Key in Header
```python
headers = {"X-API-Key": api_key}
```

### OAuth 2.0
```python
def get_access_token(client_id, client_secret, token_url):
    response = requests.post(
        token_url,
        data={
            "grant_type": "client_credentials",
            "client_id": client_id,
            "client_secret": client_secret
        }
    )
    return response.json()["access_token"]
```

## Error Handling

### Common HTTP Errors
```python
def handle_http_error(e):
    status = e.response.status_code
    
    errors = {
        400: "Bad request - check parameters",
        401: "Unauthorized - check API key",
        403: "Forbidden - insufficient permissions",
        404: "Not found - check endpoint",
        429: "Rate limited - slow down",
        500: "Server error - try again later"
    }
    
    return errors.get(status, f"HTTP error: {status}")
```

### Retry Logic
```python
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

session = requests.Session()
retries = Retry(
    total=3,
    backoff_factor=1,
    status_forcelist=[429, 500, 502, 503, 504]
)
session.mount("https://", HTTPAdapter(max_retries=retries))
```

## File Uploads

### Multipart Form Data
```python
def upload_file(endpoint, api_key, file_path):
    with open(file_path, 'rb') as f:
        response = requests.post(
            f"https://api.example.com/{endpoint}",
            headers={"Authorization": f"Bearer {api_key}"},
            files={"file": f}
        )
    return response.json()
```

### Upload with Metadata
```python
def upload_with_metadata(endpoint, api_key, file_path, metadata):
    with open(file_path, 'rb') as f:
        response = requests.post(
            f"https://api.example.com/{endpoint}",
            headers={"Authorization": f"Bearer {api_key}"},
            data=metadata,
            files={"file": (filename, f, mime_type)}
        )
    return response.json()
```

## Webhooks

### Verify Webhook Signature
```python
import hmac
import hashlib

def verify_signature(payload, signature, secret):
    expected = hmac.new(
        secret.encode(),
        payload.encode(),
        hashlib.sha256
    ).hexdigest()
    
    return hmac.compare_digest(signature, expected)
```

### Parse Webhook Payload
```python
def parse_webhook(event_type, payload):
    handlers = {
        "payment.succeeded": handle_payment,
        "order.created": handle_order,
        "customer.updated": handle_customer
    }
    
    handler = handlers.get(event_type)
    if handler:
        return handler(payload)
    
    return {"status": "ignored", "event": event_type}
```

## Environment Variables

### Reading API Keys
```python
import os

# Python
api_key = os.environ.get("API_KEY")

# Or with default
api_key = os.environ.get("API_KEY", "default_key")
```

```bash
# Bash
export API_KEY="your-key-here"
```

### Required Keys Check
```python
def require_keys(*keys):
    missing = [k for k in keys if not os.environ.get(k)]
    if missing:
        raise ValueError(f"Missing required keys: {', '.join(missing)}")
```

## Best Practices

1. **Never hardcode API keys** - Use environment variables
2. **Handle rate limits** - Implement backoff
3. **Log errors** - Include request/response for debugging
4. **Use timeouts** - Don't wait forever
5. **Validate responses** - Check required fields
6. **Cache when possible** - Reduce API calls
7. **Test error cases** - Mock failures

## Common API Patterns by Service

### Google APIs
- Uses OAuth 2.0
- Requires refresh tokens
- Rate limit: ~100 QPS

### OpenAI-compatible APIs
- Bearer token auth
- JSON request/response
- Stream support available

### Webhook-based APIs
- Signature verification required
- Async processing common
- Retry logic important
