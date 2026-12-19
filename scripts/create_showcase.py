"""Create one fictional Member through the running local API, without touching existing accounts."""

import json
import secrets
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


def create_demo(base_url='http://127.0.0.1:8013'):
    credentials = {
        'email': f'demo-{secrets.token_hex(4)}@example.org',
        'password': secrets.token_urlsafe(15) + 'Aa4!',
    }
    headers = {'Content-Type': 'application/json'}

    def send(path, body=None, method='POST'):
        payload = json.dumps(body).encode() if body is not None else None
        request = Request(base_url + '/api/' + path, data=payload, headers=headers, method=method)
        with urlopen(request, timeout=15) as response:
            return json.loads(response.read() or b'null')

    send('auth/register', credentials)
    print('New local demo Member (save these details for this run)')
    print('Email:', credentials['email'])
    print('Password:', credentials['password'])
    headers['Authorization'] = 'Bearer ' + send('auth/login', credentials)['token']
    try:
        send('profile', {
            'age_years': 22, 'sex_for_equation': 'male', 'activity_level': 'moderately_active',
        }, 'PUT')
        # These are consecutive samples, not a backdated history.
        for weight in (70.8, 70.6, 70.7, 70.3, 70.1, 70.2, 70):
            send('measurements', {'weight_kg': weight, 'height_cm': 175})
        plan = send('workout-plans', {'goal': 'maintenance'})
        send(f"workout-sessions/{plan['sessions'][0]['id']}/complete")
        meals = send('meal-plans', {'budget_vnd': 200000, 'preference': 'vegetarian'})
        if meals['status'] == 'no_match':
            raise SystemExit('Member created without meals. ' + meals['detail'])
        send(f"meal-plan-items/{meals['items'][0]['id']}/complete")
        print('Ready. Sign in and open Today to see the next workout and remaining meals.')
    finally:
        send('auth/logout')
    return credentials


if __name__ == '__main__':
    try:
        create_demo()
    except HTTPError as exc:
        raise SystemExit(f'Local API returned {exc.code} at {exc.url}. Check the running version and seed data.') from exc
    except URLError as exc:
        raise SystemExit('Start the local app on port 8013 before running this script.') from exc
